---
description: Build and deploy this project to Vercel
argument-hint: [--prod]
allowed-tools: Bash(npm run build), Bash(npx vercel*), Bash(vercel*), Read, Edit, Write
---

Deploy this Vite + React project to Vercel. Pass `--prod` as `$ARGUMENTS` to deploy to production; otherwise deploy a preview.

Steps:

1. **Verify the build works locally** — run `npm run build` and confirm `build/` is produced without errors. If the build fails, stop and surface the error to me; do not deploy a broken build.

2. **Ensure Vercel config exists.** If `vercel.json` is missing at the repo root, create it with:
   ```json
   {
     "buildCommand": "npm run build",
     "outputDirectory": "build",
     "framework": "vite",
     "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
   }
   ```
   The `build` output directory matches `npm run build` in this project (not Vite's default `dist`). The SPA rewrite ensures client-side routes resolve to `index.html`.

3. **Deploy via the Vercel CLI** using `npx vercel` (no global install required):
   - Preview (default): `npx vercel --yes`
   - Production (when `$ARGUMENTS` contains `--prod`): `npx vercel --prod --yes`

   `--yes` accepts the default project linking prompts non-interactively. If the project has never been linked, the CLI will create/link it on first run; if authentication is required, stop and tell me to run `npx vercel login` first — do not attempt to log in on my behalf.

4. **Report the deployment URL** that the CLI prints, and note whether it was a preview or production deploy.

Do not commit or push anything as part of this command.
