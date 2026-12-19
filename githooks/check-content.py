#!/usr/bin/env python3
"""Check that the terminal, the no-JS fallback and the CV share key facts.

This is a small drift guard, not a full content diff. It runs from the
pre-commit hook and blocks the commit when one of the canonical facts below
disappears from a document where it must stay present.
"""

from __future__ import annotations

import html
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent


def strip_markup(source: str) -> str:
    source = re.sub(r"<(?:script|style)\b[^>]*>.*?</(?:script|style)\s*>", " ", source, flags=re.I | re.S)
    source = re.sub(r"<[^>]+>", " ", source)
    source = html.unescape(source)
    return re.sub(r"\s+", " ", source).strip()


def read(path: str) -> str:
    return (ROOT / path).read_text(encoding="utf-8")


def visible_text(path: str) -> str:
    return strip_markup(read(path))


def noscript_text(path: str) -> str:
    blocks = re.findall(r"<noscript\b[^>]*>(.*?)</noscript\s*>", read(path), flags=re.I | re.S)
    return strip_markup(" ".join(blocks))


def inline_script_text(path: str) -> str:
    blocks = re.findall(r"<script\b(?![^>]*\bsrc=)[^>]*>(.*?)</script\s*>", read(path), flags=re.I | re.S)
    return strip_markup(" ".join(blocks))


def has_token(text: str, token: str) -> bool:
    if token == "Java":
        return re.search(r"\bJava\b", text) is not None
    return token in text


# (label, required tokens, files with visible text, files with boot + noscript)
CHECKS = (
    (
        "role",
        ("Senior Software Engineer",),
        ("index.html", "experience.html", "assets/cv.html", "assets/og.svg", "assets/og-experience.svg"),
        ("index.html", "experience.html"),
    ),
    (
        "years",
        ("since 2019",),
        ("index.html", "assets/cv.html", "assets/og.svg"),
        ("index.html",),
    ),
    (
        "stack",
        ("Java", "Spring", "TypeScript", "Node.js"),
        ("index.html", "assets/cv.html", "assets/og.svg"),
        ("index.html",),
    ),
)


def missing(label: str, tokens: tuple[str, ...], files: tuple[str, ...], pages: tuple[str, ...]) -> list[str]:
    errors: list[str] = []
    for path in files:
        text = visible_text(path)
        absent = [token for token in tokens if not has_token(text, token)]
        if absent:
            errors.append(f"{label}: {path} is missing {', '.join(absent)}")
    for path in pages:
        for kind, text in (("noscript", noscript_text(path)), ("boot lines", inline_script_text(path))):
            absent = [token for token in tokens if not has_token(text, token)]
            if absent:
                errors.append(f"{label}: {path} ({kind}) is missing {', '.join(absent)}")
    return errors


def main() -> int:
    errors: list[str] = []
    for label, tokens, files, pages in CHECKS:
        errors.extend(missing(label, tokens, files, pages))
    if not errors:
        return 0
    print("content sync check failed:", file=sys.stderr)
    for error in errors:
        print(f"  - {error}", file=sys.stderr)
    print("  Update the page, its <noscript> copy, and assets/cv.html together.", file=sys.stderr)
    return 1


if __name__ == "__main__":
    raise SystemExit(main())
