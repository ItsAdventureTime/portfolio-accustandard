# AccuStandard Project Update Standard

**Status:** Active repository standard
**Updated:** 2027-01-02

Follow this sequence for every code, UI, dependency, build-script, deployment, or documentation change in this repository.

## 1. Research before execution

- Check current official guidance for each framework, tool, or platform in the requested change before editing.
- Prefer primary sources from Next.js, npm, Docker, GitHub CLI, GitHub REST, W3C, Go, and PostgreSQL.
- Record a source in the affected guide when the research changes a runtime, security, accessibility, deployment, or dependency contract.

## 2. Inspect and define scope

- Read `AGENTS.md`, `STYLE_GUIDE.md`, `IMPLEMENTATION_STATUS.md`, and the guide affected by the task before making changes.
- Preserve unrelated user work and local secret files.
- Use local `main` for project commits and publish only to remote `refs/heads/main`. Check `git branch --show-current` before staging. Do not switch to or create another branch for project work.
- Inspect the current branch, remote, and worktree before synchronization.
- Keep API contracts, role boundaries, COSO controls, seeded data semantics, and demo-versus-production boundaries unchanged unless the task explicitly changes them.

## 3. Implement and synchronize documentation

- Make the smallest coherent change that satisfies the request.
- Update every affected active guide in the same change. Review at least `README.md`, `ARCHITECTURE.md`, `DEPLOYMENT_GUIDE.md`, `IMPLEMENTATION_STATUS.md`, `UI_UX_ACCESSIBILITY_GUIDE.md`, `SECURITY.md`, `CONTRIBUTING.md`, `GITHUB_HTTPS_WORKFLOW.md`, `DESIGN.md`, `PRODUCT.md`, and `backend/migrations/README.md` when workflow or runtime boundaries change.
- Use US English, sentence case, specific verbs, and the calm visual and accessibility language in `STYLE_GUIDE.md`. Do not claim acceptance, WCAG conformance, deployment, or tests that did not run.
- Keep demo data synthetic and limited to the Philippines.

## 4. Validate build, tests, and deployment contract

Run frontend, backend, and deployment contract checks (in an isolated container or sandbox when required by your environment):

```bash
npm run lint && npx tsc --noEmit && npm run build
cd backend && go vet ./... && go test ./...
bash scripts/check-demo-deployment-contract.sh
```

Record the exact checks and results in `IMPLEMENTATION_STATUS.md`. For a documentation-only update, say so explicitly and do not imply that a runtime build ran.

The demo runtime is the two-container OrbStack Compose stack (`name: accustandard-portfolio`) on macOS behind the existing Cloudflare Tunnel at `https://accustandard.delegateops.business`. Follow [`DEPLOYMENT_GUIDE.md`](DEPLOYMENT_GUIDE.md) for manual `docker compose` launch steps and `scripts/launch-orbstack-demo.sh`.

## 5. Commit locally, publish remotely through `gh` over HTTPS

GitHub CLI has no local staging or commit command. Use local Git to create the local commit, and use the authenticated `gh` CLI over HTTPS to publish remote objects. Do not use an SSH remote, SSH key, `gh ssh-key`, passkey, or direct `git push`.

Before any remote write, verify the active account and transport:

```bash
gh auth status --active --hostname github.com
gh config set git_protocol https --host github.com
gh auth setup-git --hostname github.com
git remote set-url origin https://github.com/ItsAdventureTime/portfolio-accustandard.git
git remote get-url origin
```

Review and create the local commit:

```bash
test "$(git branch --show-current)" = main
git status --short
git diff --check
git add <changed-files>
git -c commit.gpgSign=false commit -m "<conventional commit message>"
```

Publish the tree through the GitHub Git Database REST endpoints with `gh api`. Upload changed blobs, create a tree from the current remote `main` tree, create one commit whose parent is the current remote `main` commit, then patch only `refs/heads/main` to the new commit SHA. Keep local commits on `main` and verify the remote ref with `gh api`.

```bash
gh api repos/ItsAdventureTime/portfolio-accustandard/git/ref/heads/main
gh api repos/ItsAdventureTime/portfolio-accustandard/git/blobs --method POST \
  -F encoding=utf-8 -F content=@<changed-file>
gh api repos/ItsAdventureTime/portfolio-accustandard/git/trees --method POST \
  -f base_tree=<remote-tree-sha> <tree-entry-fields>
gh api repos/ItsAdventureTime/portfolio-accustandard/git/commits --method POST \
  -f message="<commit message>" -f tree=<new-tree-sha> \
  -f parents[]=<remote-commit-sha>
gh api repos/ItsAdventureTime/portfolio-accustandard/git/refs/heads/main \
  --method PATCH -f sha=<new-commit-sha> -F force=false
```

The tree entries must preserve unchanged paths from the remote base tree and set changed paths to the uploaded blob SHAs. The ref update must be fast-forwardable unless the user explicitly authorizes a force update.

## 6. Verify handoff

```bash
gh auth status --active --hostname github.com
gh repo view ItsAdventureTime/portfolio-accustandard \
  --json nameWithOwner,url,defaultBranchRef
gh api repos/ItsAdventureTime/portfolio-accustandard/git/ref/heads/main \
  --jq '.object.sha'
git status --short
git branch --all --no-color
git remote get-url origin
```

Confirm that the remote URL is HTTPS, only intended branches remain, the remote `main` ref points to the published commit, and unrelated local files are preserved.

## Official references

- [GitHub CLI authentication](https://cli.github.com/manual/gh_auth_login)
- [GitHub CLI Git credential setup](https://cli.github.com/manual/gh_auth_setup-git)
- [GitHub Git database REST API](https://docs.github.com/en/rest/git)
- [Docker Sandboxes](https://docs.docker.com/ai/sandboxes/)
- [Next.js production checklist](https://nextjs.org/docs/app/guides/production-checklist)
- [Next.js static exports](https://nextjs.org/docs/app/guides/static-exports)
- [Go command documentation](https://go.dev/cmd/go/)
- [npm install-script policy](https://docs.npmjs.com/cli/v11/commands/npm-install-scripts/)
- [W3C WCAG 2.2](https://www.w3.org/TR/WCAG22/)
