# GitHub HTTPS Workflow

This is the canonical guide for syncing this repository with GitHub. Other guides should link here instead of repeating the protocol.

## Required transport

- Authenticate with the official GitHub CLI (`gh`) on `github.com`.
- Use the HTTPS Git remote:
  `https://github.com/ItsAdventureTime/portfolio-accustandard.git`.
- Never use `git@github.com:...`, `ssh://...`, SSH keys, `gh ssh-key`, or
  passkeys for repository synchronization.
- Demo deployment is a separate macOS OrbStack workflow. Follow
  [`DEPLOYMENT_GUIDE.md`](DEPLOYMENT_GUIDE.md) for that procedure.

## Required branch

Use local `main` for project commits and publish only to remote
`refs/heads/main`. Check `git branch --show-current` before staging. Do not
switch to or create another branch for this workflow. Preserve any existing
other branch refs; this rule selects the target for new work and publication.

`gh` does not provide a `gh push` command. Local staging and commits use local
Git because `gh` has no local commit command. All GitHub-side inspection and
remote publication must use the authenticated `gh` CLI over HTTPS. The
standard publication path uses the Git Database REST endpoints through
`gh api`; do not invoke `git push`.

## One-time or recovery setup

```bash
gh auth status --active --hostname github.com
gh config set git_protocol https --host github.com
gh auth setup-git --hostname github.com
git remote set-url origin https://github.com/ItsAdventureTime/portfolio-accustandard.git
git remote get-url origin
```

If authentication is missing, run
`gh auth login --git-protocol https --skip-ssh-key` and finish the browser or
device flow. Do not generate or register an SSH key.

## Commit locally and publish through `gh api`

```bash
test "$(git branch --show-current)" = main
git status --short
git add <changed-files>
git -c commit.gpgSign=false commit -m "<conventional commit message>"
gh auth status --active --hostname github.com
```

After the local commit, publish the tree through `gh api` in this order:

1. Read the current remote `main` ref and its tree.
2. Upload changed files as Git blobs.
3. Create a tree based on the remote tree, replacing changed paths with the uploaded blob SHAs.
4. Create one commit with the current remote `main` commit as its parent.
5. Patch only `refs/heads/main` to the new commit SHA with `force=false`.

The full command contract and verification checklist live in
[`PROJECT_UPDATE_STANDARD.md`](PROJECT_UPDATE_STANDARD.md). `gh pr create` is
for a separate pull-request review workflow, not the direct publication path.
`gh repo sync` copies a fork from upstream and is not part of this workflow.

## Verification

```bash
gh auth status --active --hostname github.com
gh repo view ItsAdventureTime/portfolio-accustandard \
  --json nameWithOwner,url,defaultBranchRef
gh api repos/ItsAdventureTime/portfolio-accustandard/git/ref/heads/main \
  --jq '.object.sha'
git status --short
```

`gh repo view` must report the expected HTTPS repository, and `gh auth status`
must report the active `github.com` account before any remote operation. Demo
deployment stays separate from GitHub synchronization and is documented in
[`DEPLOYMENT_GUIDE.md`](DEPLOYMENT_GUIDE.md).

## Official references

- [`gh auth setup-git`](https://cli.github.com/manual/gh_auth_setup-git)
- [`gh auth login`](https://cli.github.com/manual/gh_auth_login)
- [`gh auth status`](https://cli.github.com/manual/gh_auth_status)
- [GitHub Git database REST API](https://docs.github.com/en/rest/git)
- [GitHub remote repositories](https://docs.github.com/en/get-started/git-basics/about-remote-repositories)
