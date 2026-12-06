---
name: changelog
description: Create or update CHANGELOG.md in the project root from git commits, grouped under date headings. Run manually (/changelog) before merging a branch.
disable-model-invocation: true
---

# Changelog

Keep `CHANGELOG.md` in the project root (the directory containing `package.json`) in step with git history. Invoked manually, typically right before merging.

## Format

```markdown
# Changelog

## 2026-04-21

- Add responsive layout and Vitest suite

## 2026-04-20

- Rename Lesson_NN folders to VideoNN_Title
```

- One `# Changelog` title, then `## YYYY-MM-DD` headings, newest first
- One bullet per commit, newest commit first within a date

## Workflow

1. From the project root, run:

   ```powershell
   node .claude/skills/changelog/scripts/changelog.mjs
   ```

   - **No `CHANGELOG.md`:** the script reads every commit that touches this directory and writes the whole file.
   - **`CHANGELOG.md` exists:** it only looks at commits dated on or after the newest heading, and adds ones whose subject isn't already listed. Merge commits are skipped.

2. Check the output. The script only sees commits, so uncommitted work is not included — if the branch has uncommitted changes, tell the user to commit first and rerun.

3. Review the bullets:
   - Remove duplicates if a bullet was hand-reworded earlier and the original subject was re-added on the newest date.
   - Tidy wording only where a subject is unclear; keep one line per bullet and don't invent changes that aren't in the commits.

4. Show the user the resulting diff of `CHANGELOG.md`. Don't commit unless asked.

## Notes

- The script is idempotent: with nothing new it reports that and leaves the file untouched.
- Run it from the project root; history is limited to commits that touch that directory, so sibling folders in the repo don't leak in.
