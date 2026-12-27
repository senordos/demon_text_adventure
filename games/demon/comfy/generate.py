#!/usr/bin/env python3
"""Generate a review candidate using the exported Demon ComfyUI workflow."""
import argparse
import copy
import json
import re
import secrets
import time
import urllib.request
import uuid
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SERVER = "http://127.0.0.1:8188"
STYLE = "A richly detailed 1990s adventure game background, eye-level street view with realistic architectural proportions and deep perspective. Fine crisp pixel-scale texture, intricate individually visible cobblestones and masonry, strong dark outlines, vivid electric blue shadows, bright warm amber windows, saturated magenta and orange sunset sky, high contrast, EGA-inspired colours. Picture-like detailed rendering, 320x200 game artwork. No isometric view, no large cartoon pixels, no smooth gradients, no text. "


def request(path, data=None):
    body = None if data is None else json.dumps(data).encode()
    req = urllib.request.Request(SERVER + path, data=body, headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=30) as response:
        return json.load(response)


def build_prompt(workflow, args, node_info, prefix):
    graph = copy.deepcopy(workflow)
    if not graph or not all(isinstance(node, dict) and "class_type" in node and "inputs" in node for node in graph.values()):
        raise ValueError("Workflow must be exported in ComfyUI API format")
    for node_id, kind in (("57:27", "CLIPTextEncode"), ("57:13", "EmptySD3LatentImage"), ("57:3", "KSampler"), ("9", "SaveImage")):
        if graph.get(node_id, {}).get("class_type") != kind or kind not in node_info:
            raise ValueError(f"Expected {kind} at node {node_id}")
    graph["57:27"]["inputs"]["text"] = STYLE + args.prompt
    graph["57:13"]["inputs"].update(width=args.width, height=args.height)
    graph["57:3"]["inputs"]["seed"] = args.seed
    graph["9"]["inputs"]["filename_prefix"] = prefix
    return graph


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("name", help="asset identifier (letters, numbers, underscores, hyphens)")
    parser.add_argument("--prompt", required=True)
    parser.add_argument("--width", type=int, default=960)
    parser.add_argument("--height", type=int, default=600)
    parser.add_argument("--seed", type=int, default=None)
    parser.add_argument("--timeout", type=int, default=1200)
    args = parser.parse_args()
    if not re.fullmatch(r"[A-Za-z0-9_-]+", args.name) or args.width <= 0 or args.height <= 0 or args.width % 8 or args.height % 8:
        parser.error("Use a simple asset name and positive dimensions divisible by 8")
    args.seed = args.seed if args.seed is not None else secrets.randbits(32)
    for directory in (ROOT / "input", ROOT / "output"):
        directory.mkdir(parents=True, exist_ok=True)
    workflow = json.loads((ROOT / "workflows/comfy_demon_images.json").read_text())
    prefix = f"{args.name}_{uuid.uuid4().hex[:12]}"
    graph = build_prompt(workflow, args, request("/object_info"), prefix)
    queued = request("/prompt", {"prompt": graph, "client_id": str(uuid.uuid4())})
    prompt_id = queued["prompt_id"]
    print(f"Queued {prompt_id}", flush=True)
    deadline = time.monotonic() + args.timeout
    while time.monotonic() < deadline:
        history = request("/history/" + prompt_id)
        if prompt_id in history:
            result = history[prompt_id]
            if result.get("status", {}).get("status_str") == "error":
                raise RuntimeError(json.dumps(result["status"]))
            images = [image for output in result.get("outputs", {}).values() for image in output.get("images", [])]
            if not images:
                raise RuntimeError("Workflow finished without images")
            # ComfyUI is configured to write directly to this output directory.
            paths = [str(Path(image.get("subfolder", "")) / image["filename"]) for image in images]
            for path in paths:
                if not (ROOT / "output" / path).is_file():
                    raise RuntimeError(f"Expected output missing: {path}")
            manifest = ROOT / "manifest.jsonl"
            record = {"asset": args.name, "prompt": args.prompt, "full_prompt": STYLE + args.prompt, "width": args.width, "height": args.height, "seed": args.seed, "workflow": "workflows/comfy_demon_images.json", "prompt_id": prompt_id, "outputs": paths, "graph": graph}
            with manifest.open("a") as file:
                file.write(json.dumps(record) + "\n")
            print("Generated:", *paths)
            return
        time.sleep(2)
    raise TimeoutError(f"Timed out waiting for {prompt_id}; it may still be running in ComfyUI")


if __name__ == "__main__":
    main()
