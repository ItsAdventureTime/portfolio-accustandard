# Contributing

This guide covers how to change, check, commit, and publish the AccuStandard demo. Start with [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md), which describes what the server does, and [`SECURITY.md`](SECURITY.md), which explains what the demo only simulates.

## Before you change anything

- Read [`docs/STYLE_GUIDE.md`](docs/STYLE_GUIDE.md) and the guide for the part you will touch.
- Check the current official documentation of the framework or tool involved. Next.js 16 differs from earlier versions, and its own guides ship in `node_modules/next/dist/docs/`. If that research changes a runtime, security, accessibility, deployment, or dependency rule, note the source in the affected guide.
- Keep API contracts, role limits, COSO controls, and the line between demo and production as they are, unless the task is to change them.

## Development standards

- Write US English in the active voice, with sentence case for labels, buttons, and headings.
- Edit the fictional records only in `src/lib/demoData.ts`, then run `npm run seed:sql`. It writes both SQL seed files.
- Use fictional data only, set in the Philippines: Filipino names, peso amounts, DOH hospital levels, and no document dated on a Sunday or national holiday. Search the web for each new company or hospital name, and drop it if a real one uses it. `Philippines` is the only place name. Leave out cities, provinces, streets, ZIP codes, real names, contacts, document numbers, and amounts.
- Keep business records in the Go API. Browser `localStorage` holds only the time of the last demo reset.
- Preserve the approval order, the ban on approving your own document, client acceptance for quotations, and the quantity checks in receiving.
- Define design tokens in `src/app/globals.css` with Tailwind CSS v4. Do not add a v3 config file.
- Use `DialogFrame` and `StepForm` for dialogs, `ConfirmDialog` for decisions that cannot be undone, and `RecordTable` for lists.
- Controls are at least 36px high with a mouse and 44px on touch devices.
- Fonts stay in the repository. The app must not request Google Fonts.

## Checks

Run these before you commit:

```bash
npm run lint && npx tsc --noEmit && npm run seed:check && npm run build
cd backend && go vet ./... && go test -p 1 ./...
bash scripts/check-demo-deployment-contract.sh
```

Two database tests need PostgreSQL 19. They are skipped unless `ACCUSTANDARD_TEST_DATABASE_URL` points to an empty test database. They share it, so `-p 1` runs the packages one after the other. The last script needs Docker Compose.

`npm run build` uses Webpack because that is the export path we have tested. Keep the flag until a build proves that the default works too.

Keep a record of the exact checks and their results. If a check could not run, say so. For a change to documents only, say that no build ran.

## Documents

Update each affected guide in the same change. The [README](README.md#documentation) lists them all. Move retired files to `nope-2027/`, which Git, Docker, TypeScript, and ESLint ignore.

## Commits

Use [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/) with `feat`, `fix`, `docs`, `style`, `refactor`, `test`, or `chore`. Say what changed for the reader in the first line. Use the body for the reason or for anything the diff does not show. Put one logical change in each commit, and sign it.

Write the message like a person explaining the change to a colleague. Check it with the `sloptrim` skill before you commit. It should score 20 or lower, and every number, name, and identifier must stay exact. Keep the first line under 72 characters, in the imperative, and without a period at the end. Leave out buzzwords, filler, and lines that credit a tool.

Before you commit, check the branch, the staged files, and the diff for secrets or real data:

```bash
git status --short
git diff --check
git ls-files -ci --exclude-standard
```

The last command lists tracked files that `.gitignore` should keep out. It must print nothing. If it lists a file, run `git rm --cached <file>`, which keeps your local copy. A secret that has reached GitHub counts as leaked, so [revoke or replace it first](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository). Deleting the file later is not enough.

## Publish to GitHub

Work on local `main` and publish to `main` on GitHub. All access to GitHub goes through the GitHub CLI over HTTPS. Do not use SSH remotes, passkeys, or a direct `git push`. An SSH key may sign commits, but it is never used to connect.

Check the account and the remote first:

```bash
gh auth status --active --hostname github.com
gh config set git_protocol https --host github.com
git remote get-url origin
```

The remote must be `https://github.com/ItsAdventureTime/portfolio-accustandard.git`. If you are signed out, run `gh auth login --git-protocol https --skip-ssh-key`.

GitHub CLI has no push command, so publishing uses the [Git database API](https://docs.github.com/en/rest/git) through `gh api`:

1. Read the current commit of `main`. Your local commits must build on it.
2. For each commit, oldest first, upload the changed files as blobs and create a tree from them.
3. Create the commit with the same message, author, dates, parent, and signature. GitHub must return the same commit ID as your local one.
4. Move `refs/heads/main` to the last commit with `force=false`.

Read the ref again afterward and compare it with your local `main`:

```bash
gh api repos/ItsAdventureTime/portfolio-accustandard/git/ref/heads/main --jq '.object.sha'
git rev-parse main
```

A forced update or any other rewrite of published history needs the owner's explicit approval. A push to `main` that touches the website also deploys it through Workers Builds. The API and database containers are always updated by hand. [`docs/DEPLOYMENT_GUIDE.md`](docs/DEPLOYMENT_GUIDE.md) covers both.
