"""Convert numbered PDFs in a folder to ONE central JSON file using load_events(pdf_file).

Adds two fields to every row:
  - "Quelle":                same value for all PDFs in the folder (--quelle)
  - "Art der Veranstaltung": depends on the PDF index (--art)

All rows from all PDFs are merged into one list of dicts. Every row gets every
key that appears in any row (missing ones are null).

Examples:
  python main.py "2026 Q3" --quelle "Bundeswehr Q3 2026" \
      --art 0-4=Demonstration --art 5=Kundgebung --art 6-14=Sonstiges \
      --exclude 2 7-8

  python main.py "2026 Q3" --quelle "Q3" --art 0-14=Demo -o out/events.json
"""
import argparse
import json
import sys
from itertools import chain
from pathlib import Path
from tqdm import tqdm

import pandas as pd
import pdfplumber


def load_events(filename: str):
    coords = pd.read_csv("plz_geocoord.csv")

    pages = []
    header_raw = []

    with pdfplumber.open(filename) as pdf:
        for i, page in tqdm(list(enumerate(pdf.pages))):
            for t in page.extract_tables():
                header_raw = t[0:3]
                pages.append(t[3:])
        table_raw = list(chain.from_iterable(pages))

    headers = []

    for i in range(len(header_raw[1])):
        header = ""
        if header_raw[1][i]:
            header += header_raw[1][i]
        else:
            header += header_raw[1][i-1]
        if header_raw[2][i]:
            header += " " + header_raw[2][i]

        headers.append(header.replace("-\n", "").replace("\n", " "))

    events = pd.DataFrame(table_raw, columns=headers)
    events = events.replace({"k.A.": pd.NA, "X": True, "-": False})

    if "PLZ" in events.keys():
        coords["plz"] = coords["plz"].astype(str).str.zfill(5)
        events["PLZ"] = events["PLZ"].astype(str).str.strip().str.zfill(5)

        events = events.merge(
            coords[["plz", "lat", "lng"]].drop_duplicates("plz"),
            left_on="PLZ",
            right_on="plz",
            how="left",
        ).drop(columns="plz")

    return events


def parse_indices(spec: str) -> set[int]:
    """'3' -> {3}, '3-5' -> {3,4,5}, '1,3-4' -> {1,3,4}"""
    result = set()
    for part in spec.split(","):
        part = part.strip()
        if not part:
            continue
        if "-" in part:
            lo, hi = part.split("-", 1)
            result.update(range(int(lo), int(hi) + 1))
        else:
            result.add(int(part))
    return result


def parse_art_mapping(entries: list[str]) -> dict[int, str]:
    """['0-3=Demo', '4=Kundgebung'] -> {0:'Demo', 1:'Demo', ..., 4:'Kundgebung'}"""
    mapping = {}
    for entry in entries:
        if "=" not in entry:
            raise argparse.ArgumentTypeError(
                f"--art expects INDEX=TEXT (e.g. 0-3=Demo), got: {entry!r}"
            )
        spec, text = entry.split("=", 1)
        for idx in parse_indices(spec):
            mapping[idx] = text
    return mapping


def df_to_records(df: pd.DataFrame) -> list[dict]:
    """DataFrame -> list of dicts, with NaN/pd.NA turned into None (-> null)."""
    df = df.astype(object).where(df.notna(), None)
    return df.to_dict(orient="records")


def build_parser() -> argparse.ArgumentParser:
    p = argparse.ArgumentParser(
        description="Convert numbered PDFs to one central JSON via load_events().",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog=__doc__,
    )
    p.add_argument("folder", type=Path, help="Folder containing 0.pdf, 1.pdf, ...")
    p.add_argument("--quelle", required=True,
                   help='Value for the "Quelle" field (same for the whole folder)')
    p.add_argument("--art", action="append", default=[], metavar="INDEX=TEXT",
                   help='Value for "Art der Veranstaltung" by PDF index. '
                        "Supports ranges/lists, repeatable: --art 0-3=Demo --art 4=Kundgebung")
    p.add_argument("--default-art", default="",
                   help='Fallback "Art der Veranstaltung" for indices without --art')
    p.add_argument("--exclude", nargs="+", default=[], metavar="INDEX",
                   help="PDF indices to skip, e.g. --exclude 2 5-7")
    p.add_argument("-o", "--output", type=Path, default=None,
                   help="Output JSON file (default: <folder>/events.json)")
    return p


def main() -> int:
    args = build_parser().parse_args()

    if not args.folder.is_dir():
        print(f"Error: {args.folder} is not a folder", file=sys.stderr)
        return 1

    try:
        art_map = parse_art_mapping(args.art)
        excluded = set().union(*(parse_indices(e) for e in args.exclude)) if args.exclude else set()
    except (argparse.ArgumentTypeError, ValueError) as e:
        print(f"Error: {e}", file=sys.stderr)
        return 1

    out_file = args.output or args.folder / "events.json"
    out_file.parent.mkdir(parents=True, exist_ok=True)

    # Collect PDFs with numeric names, sorted numerically (2 before 10)
    pdfs = sorted(
        (int(f.stem), f) for f in args.folder.glob("*.pdf") if f.stem.isdigit()
    )
    if not pdfs:
        print(f"No numbered PDFs found in {args.folder}", file=sys.stderr)
        return 1

    all_records: list[dict] = []
    done, skipped, failed = 0, 0, 0
    for idx, pdf in pdfs:
        if idx in excluded:
            print(f"Skipping  {pdf} (excluded)")
            skipped += 1
            continue

        art = art_map.get(idx, args.default_art)
        if idx not in art_map and not args.default_art:
            print(f"Warning: no --art given for index {idx}, leaving it empty",
                  file=sys.stderr)

        try:
            df = load_events(str(pdf))
        except Exception as e:
            print(f"Failed    {pdf}: {e}", file=sys.stderr)
            failed += 1
            continue

        df["Quelle"] = args.quelle
        df["Art der Veranstaltung"] = art

        all_records += df_to_records(df)
        print(f"Loaded    {pdf} ({len(df)} rows)")
        done += 1

    with open(out_file, "w", encoding="utf-8") as f:
        json.dump(all_records, f, ensure_ascii=False, indent=2, default=str)

    print(f"\nWrote {len(all_records)} rows to {out_file}")
    print(f"Done: {done} converted, {skipped} skipped, {failed} failed")
    return 0 if failed == 0 else 2


if __name__ == "__main__":
    sys.exit(main())
