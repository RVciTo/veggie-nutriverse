---
name: nutriverse-deploys-by-cli
description: veggie-nutriverse has no Vercel Git link, so a merge never deploys; production goes by Vercel CLI
metadata:
  type: project
---

A merge to `master` does not deploy veggie-nutriverse: the Vercel project has no Git link (read 2026-12-02, content-factory issue 22). The README line "Push to master" is wrong.

**Why:** PR 72 sat merged and not live (`/llms.txt` 404) until a deploy story, https://github.com/RVciTo/veggie-nutriverse/issues/74.

**How to apply:** after a merge, deploy with `npx vercel@latest` from a clean checkout of `origin/master` in a scratch folder (`link --project veggie-nutriverse --yes`; linking edits `.gitignore` there). Before production, check that any new audience text in the diff has its validation: on 2026-12-02 PR 72's had none found, so the run stopped at a preview.
