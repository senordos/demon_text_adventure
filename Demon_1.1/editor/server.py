#!/usr/bin/env python3
"""Local authoring server; edits are restricted to editor/workspaces."""
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import tempfile
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parent.parent
EDITOR = ROOT / "editor"
WORKSPACES = EDITOR / "workspaces"
ID = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")


def workspace(name):
    if not ID.fullmatch(name):
        raise ValueError("Invalid workspace name; use lowercase letters, digits and hyphens.")
    return WORKSPACES / name


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def load(name):
    directory = workspace(name)
    result = {}
    for key in ("manifest", "game", "map", "layout"):
        path = directory / (key + ".json")
        result[key] = json.loads(path.read_text()) if path.exists() else {}
    result["versions"] = {key: digest(directory / (key + ".json")) for key in ("manifest", "game", "map", "layout") if (directory / (key + ".json")).exists()}
    return result


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def respond(self, status, value):
        data = json.dumps(value, ensure_ascii=False).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self):
        try:
            path = urlsplit(self.path).path
            if path == "/editor/api/list":
                names = sorted(p.name for p in WORKSPACES.iterdir() if p.is_dir()) if WORKSPACES.exists() else []
                return self.respond(200, {"workspaces": names, "templates": ["demon", "wayfinder"]})
            if path.startswith("/editor/api/load/"):
                return self.respond(200, load(unquote(path.rsplit("/", 1)[1])))
            return super().do_GET()
        except (ValueError, OSError, json.JSONDecodeError) as error:
            self.respond(400, {"error": str(error)})

    def do_POST(self):
        try:
            origin = self.headers.get("Origin")
            if origin not in ("http://127.0.0.1:8112", "http://localhost:8112"):
                raise ValueError("Requests must originate from the local editor")
            if self.headers.get("Content-Type") != "application/json":
                raise ValueError("Expected JSON request")
            size = int(self.headers.get("Content-Length", "0"))
            if size > 10_000_000:
                raise ValueError("Request too large")
            data = json.loads(self.rfile.read(size))
            name = data["name"]
            dest = workspace(name)
            if self.path == "/editor/api/create":
                source = data["template"]
                if source not in ("demon", "wayfinder"):
                    raise ValueError("Unknown template")
                if dest.exists():
                    raise ValueError("Workspace already exists")
                WORKSPACES.mkdir(exist_ok=True)
                shutil.copytree(ROOT / "games" / source, dest, ignore=shutil.ignore_patterns("reference_assets", "comfy", "AGENTS.md"))
                manifest = json.loads((dest / "manifest.json").read_text())
                manifest["id"] = name
                manifest["save"]["key"] = "editor-preview-" + name
                (dest / "manifest.json").write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + "\n")
                if data.get("blank"):
                    game = json.loads((dest / "game.json").read_text())
                    game["pages"] = {}
                    (dest / "game.json").write_text(json.dumps(game, indent=2, ensure_ascii=False) + "\n")
                    (dest / "map.json").write_text('{"locations": {}}\n')
                return self.respond(200, load(name))
            if self.path == "/editor/api/save":
                current = load(name)
                if current["versions"] != data["versions"]:
                    raise ValueError("Files changed outside the editor. Reload or copy your edits before saving.")
                # Stage every file before replacement; roll back if a replacement fails.
                keys = ("manifest", "game", "map", "layout")
                with tempfile.TemporaryDirectory(dir=dest) as temp:
                    staging = Path(temp)
                    backups = {}
                    for key in keys:
                        target = dest / (key + ".json")
                        backups[key] = target.read_bytes() if target.exists() else None
                        (staging / (key + ".json")).write_text(json.dumps(data[key], indent=2, ensure_ascii=False) + "\n")
                    replaced = []
                    try:
                        for key in keys:
                            os.replace(staging / (key + ".json"), dest / (key + ".json"))
                            replaced.append(key)
                    except OSError:
                        for key in reversed(replaced):
                            target = dest / (key + ".json")
                            if backups[key] is None:
                                target.unlink(missing_ok=True)
                            else:
                                target.write_bytes(backups[key])
                        raise
                return self.respond(200, load(name))
            self.respond(404, {"error": "Unknown operation"})
        except (KeyError, ValueError, OSError, json.JSONDecodeError) as error:
            self.respond(400, {"error": str(error)})


if __name__ == "__main__":
    ThreadingHTTPServer(("127.0.0.1", 8112), Handler).serve_forever()
