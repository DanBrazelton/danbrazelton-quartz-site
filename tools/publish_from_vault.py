#!/usr/bin/env python3
"""Publish the vault's site folder into this repo. Replaces Quartz Syncer.

Usage: python3 tools/publish_from_vault.py <copy of vault Websites/danbrazelton> [--dry-run]

The vault is the source. Every .md under the given folder with `publish: true`
is written to content/, with these changes (the same ones Syncer made):
  - the vault prefix "Websites/danbrazelton/" is stripped from links and embeds
  - frontmatter keys with empty values are dropped
  - Hawser change markers ([^hw1] and their footnotes) are removed
  - `created` and `modified` are kept from the repo copy; `modified` moves to
    today only when the note's body changed
Images that a published note embeds are copied beside it. HTML under static/
goes to quartz/static/. BlogArchive/ is never published.

Only files this script wrote before (tools/publish-manifest.json) are removed
when they stop being published, so pages that live only in the repo, such as
content/sea-log/, are left alone. Nothing in the vault is touched.
"""
import datetime, json, re, subprocess, sys

import yaml
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
CONTENT = REPO / "content"
STATIC = REPO / "quartz" / "static"
MANIFEST = REPO / "tools" / "publish-manifest.json"
PREFIX = re.compile(r"Websites/danbrazelton/")
FM = re.compile(r"^---\r?\n(.*?)\r?\n---[ \t]*\r?\n?", re.S)
IMG = (".png", ".jpg", ".jpeg", ".gif", ".webp", ".svg", ".avif")
SKIP_DIRS = {"BlogArchive", ".obsidian", "private", "templates"}


def split(text):
    m = FM.match(text)
    return (m.group(1).replace("\r\n", "\n"), text[m.end():]) if m else (None, text)


def fm_get(fm, key):
    m = re.search(r"^%s:[ \t]*(.*)$" % re.escape(key), fm or "", re.M)
    return m.group(1).strip().strip("\"'") if m else None


def drop_empty(fm):
    lines, out = fm.split("\n"), []
    for i, line in enumerate(lines):
        if re.match(r"^[A-Za-z_][\w -]*:\s*(\"\"|'')?\s*$", line):
            nxt = lines[i + 1] if i + 1 < len(lines) else ""
            if not re.match(r"^(\s+\S|-\s)", nxt):
                continue
        out.append(line)
    return "\n".join(out)


def norm(body):
    return re.sub(r"\s+", " ", body).strip()


def git_date(path):
    try:
        out = subprocess.run(["git", "log", "-1", "--format=%cI", "--", str(path)], cwd=REPO,
                             capture_output=True, text=True).stdout.strip()
        return out or None
    except OSError:
        return None


def render(src_text, old_text, today, dst=None):
    fm, body = split(src_text.replace("\r\n", "\n"))
    body = PREFIX.sub("", body)
    # Hawser's change markers are vault bookkeeping, not for readers
    body = re.sub(r"(?m)^\[\^hw\d+\]:.*\n?", "", body)
    body = re.sub(r"\[\^hw\d+\]", "", body)
    body = re.sub(r"(?m)^\*(Created|Changed) through Hawser\b.*\n?", "", body)
    # a link to a recipe's vault source points at its published page instead
    body = re.sub(r"\[\[Cooking/Recipes/([^\]|#\\]+)",
                  lambda m: "[[kitchen/recipes/" + m.group(1).replace(" ", "-"), body)
    fm = drop_empty(fm)
    ofm, obody = split(old_text) if old_text is not None else (None, "")
    created = fm_get(fm, "created") or fm_get(ofm, "created") or fm_get(fm, "date") or fm_get(fm, "created_date") or today
    if old_text is not None and norm(obody) == norm(body):
        modified = fm_get(ofm, "modified") or fm_get(fm, "modified")
    else:
        modified = fm_get(fm, "modified") or today
    fm = "\n".join(l for l in fm.split("\n") if not re.match(r"^(created|modified):", l))
    fm += "\ncreated: %s" % created + ("\nmodified: %s" % modified if modified else "")
    return "---\n%s\n---\n%s\n" % (fm.strip("\n"), body.rstrip("\n") if body.strip() else "")


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    dry = "--dry-run" in sys.argv
    if len(args) != 1 or not Path(args[0]).is_dir():
        sys.exit(__doc__)
    src = Path(args[0])
    today = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%S.000Z")
    want, skipped = {}, []  # repo-relative path -> bytes

    for p in sorted(src.rglob("*.md")):
        rel = p.relative_to(src)
        if SKIP_DIRS & set(rel.parts):
            continue
        text = p.read_text(encoding="utf-8")
        fm, _ = split(text.replace("\r\n", "\n"))
        if fm is None or not re.search(r"^publish:\s*[\"']?true[\"']?\s*$", fm, re.M | re.I):
            continue
        try:
            if not isinstance(yaml.safe_load(fm), dict):
                raise ValueError("frontmatter is not a set of keys")
        except Exception as e:
            skipped.append(rel.as_posix())
            if (CONTENT / rel).exists():  # keep the copy that is already live
                want[(CONTENT / rel).relative_to(REPO).as_posix()] = (CONTENT / rel).read_bytes()
            print("SKIPPED %s: its frontmatter will not parse (%s)" % (rel, str(e).split("\n")[0]))
            continue
        dst = CONTENT / rel
        old = dst.read_text(encoding="utf-8") if dst.exists() else None
        out = render(text, old, today, dst)
        want[dst.relative_to(REPO).as_posix()] = out.encode("utf-8")
        for target in re.findall(r"!\[\[([^\]|#]+)", out) + re.findall(r"!\[[^\]]*\]\(([^)#?]+)\)", out):
            target = target.strip()
            if not target.lower().endswith(IMG) or re.match(r"^[a-z]+://", target):
                continue
            for cand in (src / target.lstrip("/"), p.parent / target):
                if cand.is_file():
                    want[(CONTENT / cand.relative_to(src)).relative_to(REPO).as_posix()] = cand.read_bytes()
                    break
            else:
                print("WARNING: %s embeds %s, which is not in the site folder" % (rel, target))

    if (src / "static").is_dir():
        for p in sorted((src / "static").rglob("*.html")):
            want[(STATIC / p.relative_to(src / "static")).relative_to(REPO).as_posix()] = p.read_bytes()

    if not any(k.endswith(".md") for k in want):
        sys.exit("No published notes found in %s. Refusing to continue." % src)

    previous = set(json.loads(MANIFEST.read_text())["files"]) if MANIFEST.exists() else set()
    added, changed, removed = [], [], sorted(previous - set(want))
    for rel, data in want.items():
        dst = REPO / rel
        if not dst.exists():
            added.append(rel)
        elif dst.read_bytes() != data:
            changed.append(rel)
        else:
            continue
        if not dry:
            dst.parent.mkdir(parents=True, exist_ok=True)
            dst.write_bytes(data)
    for rel in removed:
        if not dry and (REPO / rel).exists():
            (REPO / rel).unlink()
    if not dry:
        MANIFEST.write_text(json.dumps({"files": sorted(want)}, indent=1, ensure_ascii=False) + "\n")

    for label, items in (("added", added), ("changed", changed), ("removed", removed)):
        print("%s: %d" % (label, len(items)))
        for i in items:
            print("  " + i)
    if skipped:
        print("skipped (fix the frontmatter in the vault): %d" % len(skipped))
    print("%d files published from the vault%s." % (len(want), " (dry run)" if dry else ""))


if __name__ == "__main__":
    main()
