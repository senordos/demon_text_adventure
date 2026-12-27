#!/usr/bin/env python3
"""Generate a Demon candidate from local style and character references."""
import argparse
import hashlib
import json
import re
import shutil
import time
import uuid
from pathlib import Path
from generate import ROOT, request

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("name")
parser.add_argument("--style", type=Path, required=True)
parser.add_argument("--person", type=Path, required=True)
parser.add_argument("--reference", type=Path, help="Optional third reference image (Qwen 2.1)")
parser.add_argument("--prompt", required=True)
parser.add_argument("--seed", type=int, default=42)
parser.add_argument("--width", type=int, default=960)
parser.add_argument("--height", type=int, default=600)
parser.add_argument("--no-lightning", action="store_true", help="Use the base model without the Lightning adapter")
parser.add_argument("--qwen21", action="store_true", help="Use Qwen Image 2.1 with the source image's dimensions")
parser.add_argument("--steps", type=int, default=None)
args = parser.parse_args()
if not re.fullmatch(r"[A-Za-z0-9_-]+", args.name) or args.width <= 0 or args.height <= 0 or args.width % 8 or args.height % 8:
    parser.error("Use a simple name and dimensions divisible by 8")
workflow = "workflows/qwen_edit_21.json" if args.qwen21 else "workflows/qwen_edit_2509.json"
graph = json.loads((ROOT / workflow).read_text())
if args.no_lightning and not args.qwen21:
    graph["14"]["inputs"]["model"] = ["1", 0]
    graph.pop("4")
    graph["11"]["inputs"].update(steps=20, cfg=3.0)
references = []
(ROOT / "input").mkdir(exist_ok=True)
sources = [("6", args.style), ("7", args.person)]
if args.reference:
    if not args.qwen21:
        parser.error("--reference requires --qwen21")
    graph["15"] = {"class_type": "LoadImage", "inputs": {"image": ""}}
    graph["8"]["inputs"]["images.image_3"] = ["15", 0]
    sources.append(("15", args.reference))
for node, source in sources:
    source = source.resolve(strict=True)
    digest = hashlib.sha256(source.read_bytes()).hexdigest()
    dest = ROOT / "input" / ("reference_" + digest[:20] + source.suffix.lower())
    if not dest.exists():
        shutil.copyfile(source, dest)
    graph[node]["inputs"]["image"] = dest.name
    references.append({"path": str(source), "sha256": digest})
graph["8"]["inputs"]["prompt"] = args.prompt
if not args.qwen21:
    graph["10"]["inputs"].update(width=args.width, height=args.height)
if args.steps is not None:
    graph["11"]["inputs"]["steps"] = args.steps
graph["11"]["inputs"]["seed"] = args.seed
graph["13"]["inputs"]["filename_prefix"] = args.name + "_" + uuid.uuid4().hex[:12]
prompt_id = request("/prompt", {"prompt": graph, "client_id": str(uuid.uuid4())})["prompt_id"]
print("Queued", prompt_id, flush=True)
deadline = time.monotonic() + 1800
while time.monotonic() < deadline:
    history = request("/history/" + prompt_id)
    if prompt_id in history:
        result = history[prompt_id]
        if result.get("status", {}).get("status_str") == "error":
            errors = [entry[1].get("exception_message", "Unknown error") for entry in result["status"].get("messages", []) if entry[0] == "execution_error"]
            raise RuntimeError("; ".join(errors) or "ComfyUI execution failed")
        images = [image for output in result.get("outputs", {}).values() for image in output.get("images", [])]
        if not images:
            raise RuntimeError("Workflow finished without images")
        paths = [str(Path(image.get("subfolder", "")) / image["filename"]) for image in images]
        if not all((ROOT / "output" / path).is_file() for path in paths):
            raise RuntimeError("ComfyUI output is not in the expected local output directory")
        record = {"asset": args.name, "prompt": args.prompt, "seed": args.seed, "references": references, "workflow": workflow, "prompt_id": prompt_id, "outputs": paths, "graph": graph}
        with (ROOT / "manifest.jsonl").open("a") as file:
            file.write(json.dumps(record) + "\n")
        print("Generated:", *paths)
        break
    time.sleep(3)
else:
    raise TimeoutError(f"Timed out; {prompt_id} may still be running")
