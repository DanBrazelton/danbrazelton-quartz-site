# Publishing

The Obsidian vault is the source for site content. Quartz Syncer is retired.

1. In the vault, a note under `Websites/danbrazelton/` publishes when its
   frontmatter says `publish: true`. Recipes are generated into
   `kitchen/recipes/` by `Cooking/_publish-recipes.py`; run that first if
   recipes changed.
2. Copy the vault's `Websites/danbrazelton/` folder somewhere this repo can
   read it, then run
   `python3 tools/publish_from_vault.py <that folder>` (`--dry-run` to preview).
3. `npx quartz build` to check, commit, push to `main`. Cloudflare Pages deploys.

What lives only in this repo and is never touched by publishing: design and
plugins, `quartz.config.yaml`, `functions/`, `quartz/static/photos/`, and
`content/sea-log/`. `tools/publish-manifest.json` records which files came
from the vault, so only those are removed when a note is unpublished.
