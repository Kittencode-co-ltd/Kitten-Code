#!/usr/bin/env python3
"""Compatibility entry point for the Next.js route-aware sitemap generator."""
import subprocess
from pathlib import Path

root = Path(__file__).resolve().parent.parent
subprocess.run(["node", "scripts/generate-sitemap.mjs"], cwd=root, check=True)
