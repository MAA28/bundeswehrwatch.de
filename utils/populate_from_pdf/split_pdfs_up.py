#!/usr/bin/env python3
"""Split a PDF into numbered parts (0.pdf, 1.pdf, ...) at pages matching a pattern.

A new part starts on every page where the pattern is found exactly once and the
matched text differs from the previous match (e.g. "Anlage 1", "Anlage 2", ...).

Examples:
  python split_pdf.py "pdfs/2026 Q3.pdf" --start-page 9

  python split_pdf.py "pdfs/2026 Q3.pdf" --start-page 9 --include-last \
      -o "pdfs/2026 Q3" --pattern "Anlage \\d+"
"""
import argparse
import sys
from pathlib import Path
from pprint import pprint

import pdfplumber
from pypdf import PdfReader, PdfWriter
from tqdm import tqdm


def find_start_pages(filename: Path, pattern: str, start_page: int) -> list[int]:
    """Return 0-based page indices where a new section starts."""
    start_numbers = []
    previous = ""
    with pdfplumber.open(filename) as pdf:
        for i, page in tqdm(enumerate(pdf.pages), total=len(pdf.pages),
                            desc="Collecting page numbers"):
            if i < start_page - 1:
                continue
            res = page.search(pattern)
            if len(res) == 1 and previous != res[0]["text"]:
                previous = res[0]["text"]
                start_numbers.append(i)
    return start_numbers


def build_parser() -> argparse.ArgumentParser:
    p = argparse.ArgumentParser(
        description="Split a PDF into numbered parts at pages matching a pattern.",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog=__doc__,
    )
    p.add_argument("pdf", type=Path, help="Input PDF")
    p.add_argument("-o", "--output", type=Path, default=None,
                   help="Output folder (default: <pdf folder>/<pdf name without .pdf>)")
    p.add_argument("--start-page", type=int, default=1,
                   help="First page (1-based) to search for the pattern (default: 1)")
    p.add_argument("--pattern", default=r"Anlage \d+",
                   help=r'Regex marking the start of a section (default: "Anlage \d+")')
    p.add_argument("--include-last", action="store_true",
                   help="Also write the last section (from the last match to the end "
                        "of the PDF). Without this flag it is skipped.")
    return p


def main() -> int:
    args = build_parser().parse_args()

    if not args.pdf.is_file():
        print(f"Error: {args.pdf} not found", file=sys.stderr)
        return 1

    out_dir = args.output or args.pdf.with_suffix("")
    out_dir.mkdir(parents=True, exist_ok=True)

    start_numbers = find_start_pages(args.pdf, args.pattern, args.start_page)
    if not start_numbers:
        print("No matches found for the pattern.", file=sys.stderr)
        return 1
    pprint(start_numbers)

    reader = PdfReader(args.pdf)
    bounds = list(start_numbers)
    if args.include_last:
        bounds.append(len(reader.pages))

    for i, (a, b) in enumerate(zip(bounds[:-1], bounds[1:])):
        writer = PdfWriter()
        for page in reader.pages[a:b]:
            writer.add_page(page)
        out = out_dir / f"{i}.pdf"
        print(f"Writing {out} (pages {a + 1}-{b})")
        with open(out, "wb") as f:
            writer.write(f)

    return 0


if __name__ == "__main__":
    sys.exit(main())
