#!/usr/bin/env python3
"""Build the content index from the repository's JSON source files."""

import argparse
import json
import math
import sys
from pathlib import Path


ROOT = Path(__file__).resolve().parent.parent
CONTENT_KEYS = ("knowledge", "vocabulary", "examples", "journal", "errors", "modules")
DATA_KEYS = ("taxonomy", "worlds", "labs", "journeys", "stages")
INDEX_KEYS = CONTENT_KEYS + DATA_KEYS


def _object(pairs):
    result = {}
    for key, value in pairs:
        if key in result:
            raise ValueError(f"duplicate object key {key!r}")
        result[key] = value
    return result


def _invalid_constant(value):
    raise ValueError(f"invalid JSON number {value}")


def _float(value):
    number = float(value)
    if not math.isfinite(number):
        raise ValueError(f"invalid JSON number {value}")
    return number


def _check_unicode(value):
    if isinstance(value, str):
        value.encode("utf-8")
    elif isinstance(value, list):
        for item in value:
            _check_unicode(item)
    elif isinstance(value, dict):
        for key, item in value.items():
            _check_unicode(key)
            _check_unicode(item)


def read_json(path):
    """Read strict UTF-8 JSON, rejecting duplicate keys and non-finite numbers."""
    value = json.loads(
        path.read_text(encoding="utf-8"),
        object_pairs_hook=_object,
        parse_constant=_invalid_constant,
        parse_float=_float,
    )
    _check_unicode(value)
    return value


def _sort_key(record):
    identifier = record.get("id")
    # Invalid IDs are reported by the validator; keep their ordering stable too.
    return (not isinstance(identifier, str), str(identifier), json.dumps(
        record, ensure_ascii=True, sort_keys=True, separators=(",", ":")
    ))


def load_sources(root=ROOT):
    """Return (index, errors), collecting source file errors without writing."""
    root = Path(root)
    index = {key: [] for key in INDEX_KEYS}
    errors = []

    def load(path, key, array):
        try:
            value = read_json(path)
        except (OSError, UnicodeError, ValueError, RecursionError) as exc:
            errors.append(f"{path}: {exc}")
            return
        if array:
            if not isinstance(value, list):
                errors.append(f"{path}: expected an array")
                return
            records = value
        else:
            records = [value]
        for number, record in enumerate(records):
            if not isinstance(record, dict):
                location = f"{path}[{number}]" if array else str(path)
                errors.append(f"{location}: expected an object")
            else:
                index[key].append(record)

    for key in CONTENT_KEYS:
        directory = root / "content" / key
        legacy = root / "content" / f"{key}.json"
        try:
            found = False
            if directory.is_dir():
                found = True
                # Nested folders are allowed, e.g. content/modules/stage-01/w1-01.json
                for path in sorted(directory.rglob("*.json")):
                    load(path, key, False)
            if legacy.is_file():
                found = True
                load(legacy, key, True)
            if not found:
                errors.append(f"{directory}: missing directory (or {legacy})")
        except OSError as exc:
            errors.append(f"{directory}: {exc}")
    for key in DATA_KEYS:
        load(root / "data" / f"{key}.json", key, True)
    for records in index.values():
        records.sort(key=_sort_key)
    return index, errors


def build_index(root=ROOT):
    """Return the deterministic index, or raise ValueError on source errors."""
    index, errors = load_sources(root)
    if errors:
        raise ValueError("\n".join(errors))
    return index


def write_index(root=ROOT):
    """Build and write data/index.json; return the generated index."""
    root = Path(root)
    index = build_index(root)
    (root / "data" / "index.json").write_text(
        json.dumps(index, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    return index


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", type=Path, default=ROOT, help="repository root")
    args = parser.parse_args(argv)
    try:
        write_index(args.root)
    except (OSError, UnicodeError, ValueError, RecursionError) as exc:
        print(f"Cannot build index: {exc}", file=sys.stderr)
        return 1
    print(f"Wrote {args.root / 'data' / 'index.json'}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
