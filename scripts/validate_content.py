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
    "modules": {
        "vocabulary_ids": "vocabulary",
        "example_ids": "examples",
        "related_knowledge_ids": "knowledge",
        "lab_ids": "labs",
    },
    "stages": {
        "recommended_prerequisites": "stages",
        "related_knowledge_ids": "knowledge",
        "related_lab_ids": "labs",
    },
}
MODULE_KINDS = ("initial", "reinforcement", "world", "review")
BLOCK_TYPES = {
    "heading", "paragraph", "callout", "common_mistake", "formula", "table", "matrix",
    "sentence", "example", "knowledge", "lab", "lab_link", "vocab", "kana-grid",
    "kana-pairs", "quiz", "questions", "list",
}
QUIZ_MODES = {
    "kana-romaji", "romaji-kana", "listen-kana", "hira-kata", "kata-hira",
    "word-meaning", "meaning-word", "listen-word", "kana-voice", "mora-count",
}
STAGE_COUNT = 60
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
    _validate_journey(index, ids, errors)
    return errors


def _is_text(value):
    return isinstance(value, str) and value.strip() != ""


def _validate_journey(index, ids, errors):
    """Check the fixed 60-stage skeleton and the expandable stage modules."""
    journeys = index.get("journeys")
    stages = index.get("stages")
    modules = index.get("modules")
    if not isinstance(journeys, list) or not isinstance(stages, list) or not isinstance(modules, list):
        return
    for i, journey in enumerate(journeys):
        if not isinstance(journey, dict):
            continue
        covered = []
        for j, part in enumerate(journey.get("parts") or []):
            first, last = (part.get("first"), part.get("last")) if isinstance(part, dict) else (None, None)
            if not isinstance(first, int) or not isinstance(last, int) or first > last:
                errors.append(f"journeys[{i}].parts[{j}]: needs integer first <= last")
                continue
            covered.extend(range(first, last + 1))
        if journey.get("id") == "journey-01" and covered != list(range(1, STAGE_COUNT + 1)):
            errors.append(f"journeys[{i}].parts: must cover stages 1-{STAGE_COUNT} in order")
    levels = {}
    for journey in journeys:
        for part in (journey.get("parts") or []) if isinstance(journey, dict) else []:
            if isinstance(part, dict) and isinstance(part.get("first"), int) and isinstance(part.get("last"), int):
                for number in range(part["first"], part["last"] + 1):
                    levels[(journey.get("id"), number)] = part.get("level")
    numbers = {}
    for i, stage in enumerate(stages):
        if not isinstance(stage, dict):
            continue
        where = f"stages[{i}]"
        number = stage.get("number")
        journey_id = stage.get("journey_id")
        if journey_id not in ids["journeys"]:
            errors.append(f"{where}.journey_id: missing journey {journey_id!r}")
        if not isinstance(number, int) or isinstance(number, bool) or not 1 <= number <= STAGE_COUNT:
            errors.append(f"{where}.number: expected 1-{STAGE_COUNT}")
            continue
        key = (journey_id, number)
        if key in numbers:
            errors.append(f"{where}.number: duplicate stage {number} (also {numbers[key]})")
        numbers[key] = where
        if journey_id == "journey-01" and stage.get("id") != f"j01-s{number:03d}":
            errors.append(f"{where}.id: expected 'j01-s{number:03d}' for stage {number}")
        if levels.get(key) != stage.get("level"):
            errors.append(f"{where}.level: expected {levels.get(key)!r}")
        title = stage.get("title")
        if not isinstance(title, dict) or not _is_text(title.get("en")) or not _is_text(title.get("zh")):
            errors.append(f"{where}.title: needs en and zh")
        objectives = stage.get("objectives")
        if not isinstance(objectives, list) or not objectives or not all(_is_text(o) for o in objectives):
            errors.append(f"{where}.objectives: needs at least one objective")
    count = sum(1 for (journey_id, _number) in numbers if journey_id == "journey-01")
    if count != STAGE_COUNT:
        errors.append(f"stages: journey-01 has {count} stages, expected {STAGE_COUNT}")

    for i, module in enumerate(modules):
        if not isinstance(module, dict):
            continue
        where = f"modules[{i}]"
        stage_id, kind = module.get("stage_id"), module.get("kind")
        if stage_id not in ids["stages"]:
            errors.append(f"{where}.stage_id: missing stage {stage_id!r}")
        if kind not in MODULE_KINDS:
            errors.append(f"{where}.kind: expected one of {', '.join(MODULE_KINDS)}")
            continue
        slug = kind
        core = True
        if kind == "world":
            world, sequence = module.get("world"), module.get("sequence")
            if world not in (1, 2, 3) or not isinstance(sequence, int) or isinstance(sequence, bool) or sequence < 1:
                errors.append(f"{where}: world modules need world 1-3 and sequence >= 1")
                continue
            slug = f"w{world}-{sequence:02d}"
            core = sequence == 1
            if module.get("display_code") != f"W{world}.{sequence}":
                errors.append(f"{where}.display_code: expected 'W{world}.{sequence}'")
        if module.get("id") != f"{stage_id}-{slug}":
            errors.append(f"{where}.id: expected '{stage_id}-{slug}'")
        if module.get("core") is not core:
            errors.append(f"{where}.core: expected {str(core).lower()} (core = Initial, Reinforcement, W1.1, W2.1, W3.1, Review)")
        title = module.get("title")
        if not isinstance(title, dict) or not _is_text(title.get("en")):
            errors.append(f"{where}.title: needs en")
        for field in ("created_at", "updated_at"):
            if field not in module:
                errors.append(f"{where}.{field}: required date")
        blocks = module.get("blocks")
        if not isinstance(blocks, list) or not blocks:
            errors.append(f"{where}.blocks: a module needs real learning material")
            continue
        for j, block in enumerate(blocks):
            _check_block(block, f"{where}.blocks[{j}]", ids, errors)


def _check_block(block, where, ids, errors):
    if not isinstance(block, dict) or block.get("type") not in BLOCK_TYPES:
        errors.append(f"{where}.type: unknown block type")
        return
    kind = block["type"]
    refs = []
    if kind == "vocab":
        refs = [("vocabulary", value) for value in block.get("ids") or []]
        if not block.get("ids"):
            errors.append(f"{where}.ids: vocab block needs vocabulary IDs")
    elif kind == "knowledge":
        refs = [("knowledge", block.get("id"))]
    elif kind in ("lab", "lab_link"):
        refs = [("labs", block.get("id") or block.get("lab_id"))]
    elif kind == "example":
        refs = [("examples", block.get("id"))]
    elif kind == "quiz":
        if block.get("mode") not in QUIZ_MODES:
            errors.append(f"{where}.mode: unknown quiz mode {block.get('mode')!r}")
        if block.get("mode", "").endswith("kana") or block.get("mode") == "kana-romaji":
            if block.get("script") not in ("hiragana", "katakana"):
                errors.append(f"{where}.script: expected hiragana or katakana")
        refs = [("vocabulary", value) for value in block.get("ids") or []]
    elif kind == "kana-grid" and block.get("script") not in ("hiragana", "katakana", "both"):
        errors.append(f"{where}.script: expected hiragana, katakana or both")
    elif kind == "questions":
        for k, item in enumerate(block.get("items") or []):
            options = item.get("options") if isinstance(item, dict) else None
            if not isinstance(options, list) or len(options) < 2 or not isinstance(item.get("answer"), int) \
                    or not 0 <= item["answer"] < len(options) or not _is_text(item.get("prompt")):
                errors.append(f"{where}.items[{k}]: needs prompt, 2+ options and a valid answer index")
    for target, value in refs:
        if not isinstance(value, str) or value not in ids[target]:
            errors.append(f"{where}: missing {target} ID {value!r}")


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
