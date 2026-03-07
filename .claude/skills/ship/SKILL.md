---
name: ship
description: Commit and push changes to Git using conventional commits
---

# /ship - Commit and push changes

Commit all changes and push to GitHub using conventional commits.

## Steps

1. Run `git status` and `git diff --staged` and `git diff` to see all changes.
2. Run `git log --oneline -5` to see recent commit style.
3. Stage all relevant changes (avoid secrets like .env files).
4. Analyze the changes and generate a conventional commit message:
   - Use conventional commit prefixes: `feat:`, `fix:`, `refactor:`, `chore:`, `docs:`, `test:`, `ci:`, `style:`, `perf:`, `build:`
   - Use a scope in parentheses when appropriate, e.g. `feat(auth):`, `fix(api):`
   - Keep the subject line under 72 characters
   - Add a body with more detail if the change is non-trivial

5. Create the commit.
6. Push to the current branch on origin.
7. Show the final `git status` and confirm success.
