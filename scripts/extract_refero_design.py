#!/usr/bin/env python3
"""Extract the copyable DESIGN.md block from a Refero Styles page."""

from __future__ import annotations

import argparse
import html
import re
import sys
import urllib.error
import urllib.request
from pathlib import Path


CORE_SECTIONS = [
    "Tokens — Colors",
    "Tokens — Typography",
    "Tokens — Spacing & Shapes",
    "Components",
    "Do's and Don'ts",
    "Surfaces",
    "Imagery",
    "Layout",
    "Agent Prompt Guide",
]


def fetch(url: str) -> str:
    request = urllib.request.Request(
        url,
        headers={
            "User-Agent": "Codex Refero Design Extractor/1.0",
            "Accept": "text/html,application/xhtml+xml",
        },
    )
    with urllib.request.urlopen(request, timeout=30) as response:
        charset = response.headers.get_content_charset() or "utf-8"
        return response.read().decode(charset, errors="replace")


def extract_design_markdown(page_html: str) -> str:
    patterns = [
        r'<code[^>]*>\s*(# [^<\n]+(?:—|-)\s*Style Reference.*?)</code>',
        r'<code[^>]*>\s*(# [^<\n]+Style Reference.*?)</code>',
    ]

    for pattern in patterns:
        matches = re.findall(pattern, page_html, flags=re.DOTALL)
        if matches:
            candidates = [html.unescape(match).strip() for match in matches]
            return max(candidates, key=len)

    raise ValueError("Could not find the DESIGN.md code block in this Refero page.")


def validate(markdown: str) -> list[str]:
    return [section for section in CORE_SECTIONS if section not in markdown]


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("url", help="Refero style URL, e.g. https://styles.refero.design/style/<id>")
    parser.add_argument("--output", "-o", help="Markdown file to write, usually design.md")
    parser.add_argument("--stdout", action="store_true", help="Print extracted Markdown to stdout")
    parser.add_argument("--force", action="store_true", help="Overwrite an existing output file")
    args = parser.parse_args()

    if "styles.refero.design/style/" not in args.url:
        print("Warning: URL does not look like a Refero style page.", file=sys.stderr)

    try:
        page_html = fetch(args.url)
        markdown = extract_design_markdown(page_html)
    except (urllib.error.URLError, TimeoutError, ValueError) as exc:
        print(f"Error: {exc}", file=sys.stderr)
        return 1

    missing = validate(markdown)
    if missing:
        print("Warning: extracted Markdown is missing expected sections: " + ", ".join(missing), file=sys.stderr)

    if args.stdout or not args.output:
        print(markdown)

    if args.output:
        output_path = Path(args.output)
        if output_path.exists() and not args.force:
            print(f"Error: {output_path} already exists. Use --force to overwrite.", file=sys.stderr)
            return 2
        output_path.write_text(markdown + "\n", encoding="utf-8")
        print(f"Wrote {output_path}")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
