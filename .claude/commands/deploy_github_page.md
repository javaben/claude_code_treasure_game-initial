---
description: Build and deploy this project to GitHub Pages
allowed-tools: Bash(git*), Bash(gh*), Bash(npm*), Bash(npx*), Bash(node*), Read, Edit, Write
---

End-to-end deploy of this Vite + React project to GitHub Pages. Walk the user through every prerequisite — GitHub CLI install, login, repo creation, first commit/push — and then publish the built site to the `gh-pages` branch. The app has no client-side routing, so the base URL only affects asset paths.

After this command finishes, the user should be able to:
- See the source code at `https://github.com/<user>/<repo>`
- Visit the live site at `https://<user>.github.io/<repo>/`

## Phase 1 — Prerequisites (fix anything missing)

1. **Verify the GitHub CLI is installed.** Run `gh --version`. If it errors, stop and tell the user to install it, then re-run this command:
   - Windows: `winget install --id GitHub.cli`
   - macOS: `brew install gh`
   - Linux: see https://github.com/cli/cli/blob/trunk/docs/install_linux.md

2. **Verify GitHub login.** Run `gh auth status`. If it reports "not logged in" (or any other auth failure), stop and tell the user to run `gh auth login` themselves — the flow is interactive (opens a browser or asks for a token paste) and cannot be driven from this command. Once they finish, they should re-run this command.

3. **Verify (or initialize) git.** Run `git rev-parse --is-inside-work-tree`. If it errors:
   - `git init`
   - `git branch -M main`
   - If `.gitignore` is missing, create one with at minimum: `node_modules/`, `build/`, `.env*`, `.vercel/`, `.DS_Store`.

4. **Verify (or create) the GitHub remote.** Run `git remote get-url origin`. If it errors (no remote yet):
   - Ask the user (in chat) for two things:
     a) **Repo name** — suggest the current directory's basename as default.
     b) **Visibility** — `public` (required for free-tier GitHub Pages) or `private` (Pages only works for private repos on paid plans; warn and confirm).
   - Wait for both answers before continuing.
   - If `git rev-parse HEAD` errors (no commits yet): run `git status` and inspect what would be committed. If anything sensitive shows up (`.env`, credential files, large binaries unrelated to the project), stop and ask the user to remove or `.gitignore` them. Otherwise: `git add .` then `git commit -m "Initial commit"`.
   - Run `gh repo create <name> --<visibility> --source=. --remote=origin --push`. This creates the repo, links it as `origin`, and pushes `main` in one shot.

5. **Sync any pending work.** Run `git status` and `git log --oneline origin/main..HEAD` (suppressing errors if `origin/main` doesn't exist yet). If there are uncommitted changes or unpushed commits, ask the user whether to commit and push them now before deploying — otherwise the published Pages build won't match what's on GitHub. Default to yes; commit message can be `"Pre-deploy snapshot"` if the user doesn't suggest one.

## Phase 2 — Deploy to GitHub Pages

6. **Detect repo identity.** Parse `git remote get-url origin` to extract `<user>` and `<repo>`. Handle both forms and strip any trailing `.git`:
   - `https://github.com/<user>/<repo>(.git)`
   - `git@github.com:<user>/<repo>(.git)`

7. **Ensure `gh-pages` is installed.** If the package is not in `devDependencies` (check `package.json`), run `npm install --save-dev gh-pages`. Don't touch other dependencies.

8. **Build with the correct base path.** Run `npx vite build --base=/<repo>/`. We pass `--base` on the CLI rather than editing `vite.config.ts` so `npm run dev` keeps serving at `/`. If the build fails, stop and surface the error — do not deploy a broken build.

9. **Add a `.nojekyll` marker** so GitHub Pages doesn't run Jekyll on the build output: create an empty file at `build/.nojekyll`.

10. **Publish to the `gh-pages` branch.** Run `npx gh-pages -d build -t` (`-t` includes dotfiles so `.nojekyll` is uploaded). The package creates `gh-pages` on `origin` if it doesn't exist. If the push fails due to authentication, stop and tell the user to verify `gh auth status` / set up a credential helper — do not retry blindly.

11. **Enable Pages via the GitHub API.** Try `gh api -X POST /repos/<user>/<repo>/pages -f source.branch=gh-pages -f source.path=/ --silent`. Treat HTTP 409 ("already enabled") as success. If Pages is enabled but pointing at a different branch, run `gh api -X PUT /repos/<user>/<repo>/pages -f source.branch=gh-pages -f source.path=/ --silent` to redirect it to `gh-pages`.

12. **Report the result.** Print a short summary with both URLs:
    - **Source:** `https://github.com/<user>/<repo>`
    - **Live site:** `https://<user>.github.io/<repo>/`
    - Note: GitHub Pages typically takes 30–60 seconds after the push before the new build is reachable; the very first deploy can take a few minutes.

Do not commit anything to the default branch beyond what step 4 / 5 explicitly does. Only the `gh-pages` branch carries the build output, and the `gh-pages` package handles that internally.
