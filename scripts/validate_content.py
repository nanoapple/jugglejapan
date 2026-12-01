#!/usr/bin/env python3
"""Validate source content, references, annotations and the generated index."""

import argparse
import json
import math
import re
import sys
from datetime import date, datetime
from pathlib import Path

if __package__:
    from . import build_index
else:
    import build_index


REFERENCES = {
    "knowledge": {
        "related_ids": "knowledge",
        "vocabulary_ids": "vocabulary",
        "example_ids": "examples",
        "lab_ids": "labs",
        "categories": "taxonomy",
        "worlds": "worlds",
    },
    "vocabulary": {"worlds": "worlds"},
    "examples": {"knowledge_ids": "knowledge", "worlds": "worlds"},
    "journal": {"knowledge_ids": "knowledge", "lab_ids": "labs"},
    "errors": {"knowledge_ids": "knowledge"},
}
DATE_PATTERN = re.compile(r"\d{4}-\d{2}-\d{2}\Z")
DATETIME_PATTERN = re.compile(
    r"\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}"
    r"(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})?\Z"
)


def _check_data(value, where, errors):
    """Reject values that cannot be safely represented as standard UTF-8 JSON."""
    if isinstance(value, str):
        try:
            value.encode("utf-8")
        except UnicodeEncodeError:
            errors.append(f"{where}: invalid Unicode string")
    elif isinstance(value, float) and not math.isfinite(value):
        errors.append(f"{where}: non-finite number")
    elif isinstance(value, list):
        for i, item in enumerate(value):
            _check_data(item, f"{where}[{i}]", errors)
    elif isinstance(value, dict):
        for key, item in value.items():
            _check_data(key, f"{where} key", errors)
            _check_data(item, f"{where}.{key}", errors)


def _check_date(value, where, errors, timestamp=False):
    if not isinstance(value, str):
        errors.append(f"{where}: expected a date string")
        return
    try:
        if DATE_PATTERN.fullmatch(value):
            date.fromisoformat(value)
        elif timestamp and DATETIME_PATTERN.fullmatch(value):
            datetime.fromisoformat(value.replace("Z", "+00:00"))
        else:
            raise ValueError
    except ValueError:
        expected = "ISO 8601 date or datetime" if timestamp else "YYYY-MM-DD"
        errors.append(f"{where}: expected a valid {expected}")


def _check_segments(record, where, errors):
    if "segments" not in record:
        return
    segments = record["segments"]
    if not isinstance(segments, list):
        errors.append(f"{where}.segments: expected an array")
        return
    japanese = record.get("japanese")
    if not isinstance(japanese, str):
        errors.append(f"{where}.japanese: required string when segments are present")
    texts = []
    valid_texts = True
    for i, segment in enumerate(segments):
        loc = f"{where}.segments[{i}]"
        if not isinstance(segment, dict):
            errors.append(f"{loc}: expected an object")
            valid_texts = False
            continue
        text = segment.get("text")
        if not isinstance(text, str):
            errors.append(f"{loc}.text: required string")
            valid_texts = False
        else:
            texts.append(text)
        if "ruby" not in segment:
            continue
        ruby = segment["ruby"]
        if not isinstance(ruby, list):
            errors.append(f"{loc}.ruby: expected an array")
            continue
        bases = []
        valid_bases = True
        for j, part in enumerate(ruby):
            part_loc = f"{loc}.ruby[{j}]"
            if not isinstance(part, dict) or not isinstance(part.get("base"), str):
                errors.append(f"{part_loc}.base: required string")
                valid_bases = False
                continue
            bases.append(part["base"])
            if "reading" in part and not isinstance(part["reading"], str):
                errors.append(f"{part_loc}.reading: expected a string")
        if ruby and valid_bases and isinstance(text, str) and "".join(bases) != text:
            errors.append(f"{loc}.ruby: base text does not join to segment text")
    if valid_texts and isinstance(japanese, str) and "".join(texts) != japanese:
        errors.append(f"{where}.segments: text does not join to japanese")


def validate_index(index):
    """Return a list of validation errors for an in-memory source index."""
    errors = []
    if not isinstance(index, dict):
        return ["index: expected an object"]
    ids = {key: set() for key in build_index.INDEX_KEYS}
    seen = {}
    for key in build_index.INDEX_KEYS:
        records = index.get(key)
        if not isinstance(records, list):
            errors.append(f"{key}: required array")
            continue
        for i, record in enumerate(records):
            where = f"{key}[{i}]"
            if not isinstance(record, dict):
                errors.append(f"{where}: expected an object")
                continue
            _check_data(record, where, errors)
            identifier = record.get("id")
            if not isinstance(identifier, str) or not identifier.strip():
                errors.append(f"{where}.id: required non-empty string")
            else:
                if identifier in seen:
                    errors.append(f"{where}.id: duplicate {identifier!r} (also {seen[identifier]})")
                else:
                    seen[identifier] = where
                ids[key].add(identifier)
            if key in ("vocabulary", "examples") and not isinstance(record.get("japanese"), str):
                errors.append(f"{where}.japanese: required string")
            if "japanese" in record and not isinstance(record["japanese"], str):
                if key not in ("vocabulary", "examples"):
                    errors.append(f"{where}.japanese: expected a string")
            if key == "journal" and "date" not in record:
                errors.append(f"{where}.date: required date")
            for field, value in record.items():
                if field == "date" or field.endswith("_date"):
                    _check_date(value, f"{where}.{field}", errors)
                elif field in ("created_at", "updated_at"):
                    _check_date(value, f"{where}.{field}", errors, timestamp=True)
            _check_segments(record, where, errors)

    for key, fields in REFERENCES.items():
        records = index.get(key)
        if not isinstance(records, list):
            continue
        for i, record in enumerate(records):
            if not isinstance(record, dict):
                continue
            for field, target in fields.items():
                if field not in record:
                    continue
                values = record[field]
                where = f"{key}[{i}].{field}"
                if not isinstance(values, list):
                    errors.append(f"{where}: expected an array of IDs")
                    continue
                for j, identifier in enumerate(values):
                    if not isinstance(identifier, str) or not identifier.strip():
                        errors.append(f"{where}[{j}]: expected a non-empty ID string")
                    elif identifier not in ids[target]:
                        errors.append(f"{where}[{j}]: missing {target} ID {identifier!r}")
    return errors


def validate_content(root=build_index.ROOT):
    """Return errors for source files and their generated data/index.json."""
    root = Path(root)
    index, errors = build_index.load_sources(root)
    sources_loaded = not errors
    errors.extend(validate_index(index))
    path = root / "data" / "index.json"
    try:
        generated = build_index.read_json(path)
    except (OSError, UnicodeError, ValueError, RecursionError) as exc:
        errors.append(f"{path}: {exc}")
    else:
        if sources_loaded and json.dumps(generated, sort_keys=True) != json.dumps(index, sort_keys=True):
            errors.append(f"{path}: generated index does not match source content")
    return errors


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", type=Path, default=build_index.ROOT, help="repository root")
    args = parser.parse_args(argv)
    try:
        errors = validate_content(args.root)
    except (OSError, UnicodeError, ValueError, RecursionError) as exc:
        errors = [str(exc)]
    if errors:
        for error in errors:
            print(error, file=sys.stderr)
        return 1
    print("Content and index are valid")
    return 0


if __name__ == "__main__":
    sys.exit(main())
