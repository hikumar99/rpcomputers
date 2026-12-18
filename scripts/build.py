#!/usr/bin/env python3
"""Sync shared header and footer partials across static HTML pages.

Usage:
  python3 scripts/build.py          # Update HTML files in place from partials/
  python3 scripts/build.py --check  # Verify all HTML files match partials/ (no writes)
"""

import argparse
from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parent.parent
HEADER_TPL = (ROOT / "partials" / "header.html").read_text(encoding="utf-8")
FOOTER_TPL = (ROOT / "partials" / "footer.html").read_text(encoding="utf-8")

PAGES = {
    "index.html": {
        "BRAND_HREF": "#top",
        "HOW_HREF": "#how",
        "ABOUT_HREF": "#about",
        "CONTACT_HREF": "#contact",
        "ACTIVE": set(),
    },
    "services.html": {"ACTIVE": {"CUR_SERVICES"}},
    "repairs.html": {"ACTIVE": {"CUR_REPAIRS"}},
    "networking.html": {"ACTIVE": {"CUR_NETWORKING"}},
    "business-it.html": {"ACTIVE": {"CUR_BUSINESS_MENU", "CUR_BUSINESS_TOP"}},
    "rentals.html": {"ACTIVE": {"CUR_RENTALS"}},
    "sales-care.html": {"ACTIVE": {"CUR_SALES"}},
    "guides.html": {"ACTIVE": {"CUR_GUIDES"}},
    "data-recovery.html": {"ACTIVE": {"CUR_REPAIRS"}},
    "training-rentals.html": {"ACTIVE": {"CUR_RENTALS"}},
    "hp-laptop-repair.html": {"ACTIVE": {"CUR_REPAIRS"}},
    "dell-laptop-repair.html": {"ACTIVE": {"CUR_REPAIRS"}},
    "lenovo-laptop-repair.html": {"ACTIVE": {"CUR_REPAIRS"}},
    "laptop-repair-ameerpet.html": {"ACTIVE": {"CUR_REPAIRS"}},
    "laptop-repair-kukatpally.html": {"ACTIVE": {"CUR_REPAIRS"}},
    "laptop-repair-madhapur-gachibowli.html": {"ACTIVE": {"CUR_REPAIRS"}},
}

TOKEN_KEYS = [
    "CUR_SERVICES",
    "CUR_REPAIRS",
    "CUR_NETWORKING",
    "CUR_BUSINESS_MENU",
    "CUR_BUSINESS_TOP",
    "CUR_RENTALS",
    "CUR_SALES",
    "CUR_GUIDES",
]


def render_partial(template: str, page_cfg: dict) -> str:
    out = template
    defaults = {
        "BRAND_HREF": "/",
        "HOW_HREF": "/#how",
        "ABOUT_HREF": "/#about",
        "CONTACT_HREF": "/#contact",
    }
    for k, v in defaults.items():
        out = out.replace("{{" + k + "}}", page_cfg.get(k, v))
    active = page_cfg.get("ACTIVE", set())
    for k in TOKEN_KEYS:
        out = out.replace("{{" + k + "}}", ' aria-current="page"' if k in active else "")
    return out.strip()


def sync_page(filename: str, cfg: dict, check_only: bool) -> bool:
    path = ROOT / filename
    content = path.read_text(encoding="utf-8")

    header = render_partial(HEADER_TPL, cfg)
    footer = render_partial(FOOTER_TPL, cfg)

    header_pat = re.compile(r"<!-- @partial:header -->.*?<!-- /@partial:header -->", re.S)
    footer_pat = re.compile(r"<!-- @partial:footer -->.*?<!-- /@partial:footer -->", re.S)

    if not header_pat.search(content) or not footer_pat.search(content):
        raise ValueError(f"Missing @partial markers in {filename}")

    updated = header_pat.sub(
        f"<!-- @partial:header -->\n{header}\n<!-- /@partial:header -->", content
    )
    updated = footer_pat.sub(
        f"<!-- @partial:footer -->\n{footer}\n<!-- /@partial:footer -->", updated
    )

    if updated != content:
        if check_only:
            print(f"OUT OF SYNC: {filename}")
            return False
        path.write_text(updated, encoding="utf-8")
        print(f"Updated {filename}")
    else:
        print(f"OK {filename}")
    return True


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Exit non-zero if files differ")
    args = parser.parse_args()

    all_ok = True
    for fn, cfg in PAGES.items():
        if not sync_page(fn, cfg, args.check):
            all_ok = False
    return 0 if all_ok else 1


if __name__ == "__main__":
    sys.exit(main())
