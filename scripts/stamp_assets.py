#!/usr/bin/env python3
"""Stamp static asset URLs with the Git commit ID for reliable GitHub Pages updates."""
import re
import sys
from pathlib import Path

def main():
    if len(sys.argv) != 3:
        raise SystemExit("Usage: stamp_assets.py <index.html> <git-commit-sha>")
    path = Path(sys.argv[1])
    version = sys.argv[2]
    if not re.fullmatch(r"[0-9a-fA-F]{7,64}", version):
        raise SystemExit("ERROR: invalid Git commit SHA")
    html = path.read_text(encoding="utf-8")
    pattern = r"(\./assets/(?:style\.css|app\.js))(?:\?v=[^\"']*)?"
    stamped, count = re.subn(pattern, lambda match: f"{match.group(1)}?v={version[:12]}", html)
    if count != 2:
        raise SystemExit(f"ERROR: expected 2 application assets, found {count}")
    path.write_text(stamped, encoding="utf-8")
    print(f"Versioned {count} assets for deployment {version[:12]}")

if __name__ == "__main__":
    main()
