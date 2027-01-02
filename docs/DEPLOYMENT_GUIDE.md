# Deployment guide

This guide explains how to run the portfolio demo at `https://accustandard.delegateops.business`. Cloudflare Workers serves the website. The API and the database run in two containers on macOS OrbStack, behind an existing Cloudflare Tunnel.

OrbStack registers itself as the default Docker context on macOS, so plain `docker` and `docker compose` commands work directly without `--context` flags. The stack uses synthetic seed data, keeps the database password in a local secret file outside Git, publishes no host ports, and runs a single unified Go binary with no Nginx, Caddy, or extra web server container.

## URLs at a glance

Use the right address for the environment you are testing from:

| Where you are | URL to use | Why |
| :--- | :--- | :--- |
| Public internet (browser or `curl`) | `https://accustandard.delegateops.business` | The Worker answers, except for `/api/*` and `/health*`, which go through your existing tunnel |
| Your Mac browser (local OrbStack) | `https://accustandard-portfolio-app.orb.local` or `https://app.accustandard-portfolio.orb.local` | OrbStack's built-in local HTTPS domain (configured via `dev.orbstack.http-port=8080` and `dev.orbstack.domains`) |
| Cloudflare Zero Trust Tunnel config | `http://accustandard-portfolio-app:8080` | Docker-internal hostname on `cloudflared-network`; only containers on that network can resolve it, and port `80` is not open |

## Architecture and network flow

```text
Internet
   │
   ▼ HTTPS
Cloudflare Edge (accustandard.delegateops.business)
   ├── /*                  Worker "portfolio-accustandard" (static files, built from GitHub)
   │
   ▼ /api/* and /health*   Cloudflare Tunnel
Existing cloudflared container (cloudflared-network)
   │
   ▼ HTTP :8080 (alias: accustandard-portfolio-app)
accustandard-portfolio_app (Go API on alpine:latest, with a fallback copy of the site)
   │  [Networks: cloudflared-network + accustandard-internal]
   │
   ▼ PostgreSQL :5432 (Network: accustandard-internal)
accustandard-portfolio_db (postgres:19-alpine)
   │  [Network: accustandard-internal (internal: true)]
   ▼
Named volume: accustandard-portfolio_postgres_19 (/var/lib/postgresql)
```

### Runtime boundaries

The stack has two containers. `accustandard-portfolio_app` keeps a copy of the exported site at `/` for local use and rollback, the API at `/api/v1/*`, and the health check at `/healthz`, all on port `8080`. No Nginx, Caddy, Apache, or Node server sits in front of it.

Every stage uses an Alpine image. `deploy/demo/Dockerfile` builds the frontend on `node:lts-alpine`, compiles the Go binary on `golang:alpine`, and runs it on `alpine:latest`. The database runs on `postgres:19-alpine`.

Only `app` joins `cloudflared-network`, where its alias is `accustandard-portfolio-app`. The database stays on `accustandard-internal`, which has no route outside. Neither container publishes a host port.

The app image exists only on your machine and is never pushed to a registry. Because `app` sets `pull_policy: never`, `docker compose pull` skips it and still updates PostgreSQL.

There is no `.env` file. PostgreSQL and the Go entrypoint both read the password from `/run/secrets/postgres_password`, mounted from `./secrets/postgres_password.txt` next to `compose.yaml`. Give the directory mode `700` and the file mode `600`.

## Compose configuration reference

File location in the repository: [`deploy/demo/compose.yaml`](../deploy/demo/compose.yaml).

| Container | Variable | Value | Purpose |
| :--- | :--- | :--- | :--- |
| `db` | `POSTGRES_DB` | `accustandard_demo` | Database name |
| `db` | `POSTGRES_USER` | `accustandard_demo` | Database user |
| `db` | `POSTGRES_PASSWORD_FILE` | `/run/secrets/postgres_password` | Reads password from the mounted secret |
| `app` | `APP_ENV` | `demo` | Enables `X-Demo-Role` evaluation |
| `app` | `DEMO_RESET_AFTER` | `1h` | Time without changes before the sample data resets itself. `0` turns this off. Without the variable, the server uses `1h` |
| `app` | `ACCUSTANDARD_BASE_PATH` | `""` | Serves the app at `/` |
| `app` | `STATIC_DIR` | `/app/public` | Path to exported Next.js files |
| `app` | `CORS_ALLOWED_ORIGINS` | `https://accustandard.delegateops.business` | Allowed browser origin |
| `app` | `DATABASE_HOST` | `db` | Database hostname on `accustandard-internal` |
| `app` | `DATABASE_NAME` | `accustandard_demo` | Target database |
| `app` | `DATABASE_USER` | `accustandard_demo` | Database user |
| `app` | `DATABASE_PASSWORD_FILE` | `/run/secrets/postgres_password` | Entrypoint builds `DATABASE_URL` from this file |

Two optional variables on `app` decide when the Board Chairman must approve. `BOARD_PO_THRESHOLD` covers purchase orders and `BOARD_RFP_THRESHOLD` covers payment requests. Each takes an amount in pesos, and amounts at or above it go to the Board. `compose.yaml` sets neither, so in this stack the General Manager gives the last approval.

The volume mounts at `/var/lib/postgresql`, which matches the data layout of the official image since PostgreSQL 18 (`/var/lib/postgresql/19/docker`). Its name, `accustandard-portfolio_postgres_19`, contains the major version on purpose. The image refuses to start on a volume that holds data from another major version, so a move to PostgreSQL 20 needs a new volume name and a restore from a backup.

## Option A: Manual step-by-step launch

Run these steps in order from the repository root.

### 1. Ensure the external tunnel network exists

```bash
docker network inspect cloudflared-network >/dev/null 2>&1 || docker network create cloudflared-network
```

### 2. Create the PostgreSQL secret file (first run only)

Skip this step if `deploy/demo/secrets/postgres_password.txt` already exists and matches your existing `postgres_data` volume.

```bash
mkdir -p deploy/demo/secrets
chmod 700 deploy/demo/secrets
openssl rand -hex 32 | tr -d '\n' > deploy/demo/secrets/postgres_password.txt
chmod 600 deploy/demo/secrets/postgres_password.txt
```

### 3. Build the local app image (first run and after any code change)

```bash
docker build --pull --provenance=false \
  -t accustandard-portfolio-app:latest \
  -f deploy/demo/Dockerfile .
```

### 4. Start or recreate the stack

```bash
cd deploy/demo
docker compose pull && docker compose up -d --force-recreate
```

`docker compose pull` skips `accustandard-portfolio-app:latest` (`pull_policy: never`) and pulls `docker.io/library/postgres:19-alpine`. Both containers start with healthchecks and no published host ports.

## Option B: One-shot launcher script

From the repository root:

```bash
scripts/launch-orbstack-demo.sh
```

The script starts OrbStack if stopped, creates `cloudflared-network` if missing, removes retired containers if present, creates or keeps `~/docker/portfolio/accustandard/secrets/postgres_password.txt` (`700`/`600`), copies `deploy/demo/compose.yaml` to `~/docker/portfolio/accustandard/compose.yaml`, pulls PostgreSQL 19, builds `accustandard-portfolio-app:latest`, runs `docker compose up -d --wait --wait-timeout 90 --pull never --remove-orphans`, and checks `/healthz` and `/api/v1/readiness`.

Optional flags:

```bash
# Erase and recreate the disposable demo database volume before starting
scripts/launch-orbstack-demo.sh --reset-db

# Load a pre-built Docker image archive instead of building from source
scripts/launch-orbstack-demo.sh --from-tar /path/to/accustandard-portfolio-app.tar
```

Use `--reset-db` only when you intend to wipe the demo database volume.

## Website on Cloudflare Workers

The Worker serves static files only and has no code. `cloudflare.config.ts` holds its name, page rules, and route. `public/_headers` holds the security, cache, and search headers, and `public/robots.txt` holds the crawler rules. Workers Builds watches `main` on GitHub, builds the site, and deploys it, so **a push to `main` that touches the website changes the live site**.

### Routes

Create the two routes without a Worker first. Without them, the Worker answers API calls with an error and the site falls back to its offline records.

| Route | Worker | Created in |
| :--- | :--- | :--- |
| `accustandard.delegateops.business/api/*` | None | Cloudflare dashboard, domain `delegateops.business`, **Workers Routes** |
| `accustandard.delegateops.business/health*` | None | Same place |
| `accustandard.delegateops.business/*` | `portfolio-accustandard` | `cloudflare.config.ts`, on each deployment |

Keep the API on `/api`. A name such as `api.accustandard.delegateops.business` is two levels below the domain, which [Cloudflare's free certificate does not cover](https://developers.cloudflare.com/ssl/edge-certificates/universal-ssl/limitations/), and it would also need cross-origin rules.

### Workers Builds settings

In **Workers & Pages**, choose **Create application**, then **GitHub**, and select this repository.

| Setting | Value |
| :--- | :--- |
| Project or Worker name | `portfolio-accustandard` (it must match `cloudflare.config.ts`) |
| Production branch | `main` |
| Build command | `npm run build:demo` |
| Deploy command | `npx cf deploy ./out` |
| Root directory | Empty, or `/` |
| Preview builds | Off |
| Build watch paths, include | `src/*`, `public/*`, `package.json`, `package-lock.json`, `next.config.ts`, `postcss.config.mjs`, `tsconfig.json`, `cloudflare.config.ts` |

Test the configuration without signing in or uploading anything:

```bash
npm run build:demo && npx cf deploy ./out --dry-run
```

### Release order and rollback

If a change touches both the API and the website, update the containers before you push. To undo a website release, open the Worker's **Deployments** and roll back to the earlier version. To take the Worker out completely, turn off or disconnect Workers Builds, then delete the `accustandard.delegateops.business/*` route. The tunnel then serves the copy of the site inside the app image.

### Keep search engines and AI bots out

Three layers keep crawlers away:

| Layer | What it does |
| :--- | :--- |
| `X-Robots-Tag` header and `robots` meta tag | Tell search engines not to list the site. A search engine has to open the page to read this |
| `public/robots.txt` | Asks AI crawlers and assistants to stay away. Cloudflare can add its own rules above ours |
| Cloudflare custom rule | Blocks the crawlers that ignore both. Create it once in the dashboard |

`robots.txt` does not shut out search engines on purpose. [Google cannot see `noindex` on a page that `robots.txt` blocks](https://developers.google.com/search/docs/crawling-indexing/block-indexing), and could still list the address.

Create the rule in the domain `delegateops.business` under **Security**, **Security rules**, **Create rule**, **Custom rules**. Choose **Edit expression** and paste:

```text
(http.host eq "accustandard.delegateops.business" and http.request.uri.path ne "/robots.txt" and (cf.verified_bot_category in {"Search Engine Crawler" "Search Engine Optimization" "AI Crawler" "AI Search" "AI Assistant" "Archiver"} or lower(http.user_agent) contains "gptbot" or lower(http.user_agent) contains "chatgpt-user" or lower(http.user_agent) contains "oai-searchbot" or lower(http.user_agent) contains "claude" or lower(http.user_agent) contains "perplexity" or lower(http.user_agent) contains "bytespider" or lower(http.user_agent) contains "ccbot" or lower(http.user_agent) contains "google-agent"))
```

Set the action to **Block** and deploy it. The rule covers only this hostname. The AI settings under **Security**, **Settings** cover every site on the domain, so leave those alone if another site there should stay in search results. Link previews in chat apps still work. An AI agent that uses a normal browser and does not identify itself can still get in.

### Web Analytics

Cloudflare adds its analytics script to the pages, and nothing in this repository blocks it. If the browser console shows `ERR_BLOCKED_BY_CLIENT` for `static.cloudflareinsights.com`, an ad blocker or a filtering DNS service on that device or network blocks it. Allow `cloudflareinsights.com` there. A Content Security Policy added later must allow `https://static.cloudflareinsights.com` in `script-src`, and `'self'` in `connect-src`.

## Cloudflare Tunnel setup

In Cloudflare Zero Trust, open **Networks > Tunnels**, choose your tunnel, and add this public hostname:

| Field | Value |
| :--- | :--- |
| Public hostname | `accustandard.delegateops.business` |
| Service type | `HTTP` |
| URL | `accustandard-portfolio-app:8080` |

For a local tunnel configuration file:

```yaml
ingress:
  - hostname: accustandard.delegateops.business
    service: http://accustandard-portfolio-app:8080
  - service: http_status:404
```

Confirm your `cloudflared` container is attached to `cloudflared-network`, and confirm DNS for `accustandard.delegateops.business` has a proxied CNAME pointing to `<tunnel-uuid>.cfargotunnel.com`.

The Go server sets `Cache-Control: no-store` on `/api/*`, `public, max-age=31536000, immutable` on `/_next/static/*`, and `no-cache` on HTML documents. If your Cloudflare zone uses a "Cache Everything" rule, add a bypass for `/api/*`:

| Field | Value |
| :--- | :--- |
| Rule name | `Bypass Cache for AccuStandard API` |
| Expression | `(http.host eq "accustandard.delegateops.business" and starts_with(http.request.uri.path, "/api/"))` |
| Cache eligibility | `Bypass cache` |

## Verification

### Deployment contract check

Run from the repository root:

```bash
bash scripts/check-demo-deployment-contract.sh
```

Expected output: `Demo deployment contract: pass`. The script validates the exact service set `{"db", "app"}`, container names, images, `/var/lib/postgresql` mount path, `accustandard-internal` and `cloudflared-network` membership, the sole `accustandard-portfolio-app` alias, and the file-based `postgres_password` secret while rejecting `ports`, `build`, and `env_file`.

### Local container and OrbStack probes

Open either URL in your Mac browser:

- `https://accustandard-portfolio-app.orb.local`
- `https://app.accustandard-portfolio.orb.local`

Or probe the running container directly:

```bash
docker compose -f deploy/demo/compose.yaml ps
docker exec accustandard-portfolio_app wget -q -O - http://127.0.0.1:8080/healthz
# Expected: ok

docker exec accustandard-portfolio_app wget -q -O - http://127.0.0.1:8080/api/v1/readiness
# Expected: {"db":"connected","status":"ready"}
```

### Public HTTPS probes

```bash
curl --fail --silent --show-error https://accustandard.delegateops.business/healthz
# Expected: ok

curl --fail --silent --show-error https://accustandard.delegateops.business/api/v1/readiness
# Expected: {"db":"connected","status":"ready"}
```

## Routine operations

### Stop the stack

```bash
cd deploy/demo
docker compose down
```

Do not add `-v` unless you want to erase the `postgres_data` volume and reseed from scratch.

### Update after code changes

1. From the repository root, rebuild the local app image:
   ```bash
   docker build --pull --provenance=false -t accustandard-portfolio-app:latest -f deploy/demo/Dockerfile .
   ```
2. Recreate the containers from `deploy/demo/`:
   ```bash
   cd deploy/demo && docker compose up -d --force-recreate
   ```
3. Startup runs the cleanup, column reconciliation, and schema scripts, GORM `AutoMigrate`, and idempotent seed scripts in order.

### Reset demo data

The sample data resets by itself an hour after the last change. Any role can reset it sooner with **Reset sample data** in the app, or by calling `POST /api/v1/demo/reset` with a valid `X-Demo-Role`. The handler truncates all runtime tables and reloads the canonical seed scripts in one transaction. The seed scripts are part of the app image, so load the new image first when the sample data has changed. Starting a new image does not replace existing records.

### Update PostgreSQL

Install minor updates, such as 19.0 to 19.1, soon after they come out. They fix bugs and security problems and [keep the data as it is](https://www.postgresql.org/support/versioning/). Run `docker compose pull db` in the folder with your Compose file, then start the stack again. A new major version, such as 20, needs its own volume or a data migration.

## Troubleshooting

| Symptom | Cause | Fix |
| :--- | :--- | :--- |
| `pull access denied for accustandard-portfolio-app` during `docker compose pull` | The app image is local-only and was not built yet, or an older `compose.yaml` lacked `pull_policy: never` | Ensure `pull_policy: never` is under `services.app`, build the image with `docker build -t accustandard-portfolio-app:latest -f deploy/demo/Dockerfile .` from the repo root, then rerun `docker compose pull && docker compose up -d --force-recreate` |
| `docker build` fails with `failed to connect to the docker API` and names a socket outside `~/.orbstack` | Docker still uses the builder of another app, which is stopped or removed | Check that `docker context show` prints `orbstack`, run `docker buildx use orbstack`, then build again |
| Mac browser cannot open `http://accustandard-portfolio-app:8080` or `:80` | `accustandard-portfolio-app` is a Docker-internal hostname on `cloudflared-network`, and port `80` is unused | Open `https://accustandard-portfolio-app.orb.local` or `https://app.accustandard-portfolio.orb.local` on macOS |
| `https://accustandard.delegateops.business` returns `502 Bad Gateway` | Containers are stopped, `cloudflared` is not on `cloudflared-network`, or Cloudflare Zero Trust points to the wrong hostname/port | Confirm `docker compose ps` shows both containers `(healthy)`, confirm `cloudflared` shares `cloudflared-network`, and set the Zero Trust service URL to `HTTP` `accustandard-portfolio-app:8080` |
| `no such file or directory` for `./secrets/postgres_password.txt` | Secret file has not been created in the same folder as `compose.yaml` | Run Step 2 under Option A to create `secrets/postgres_password.txt` with mode `700`/`600` |
| `network cloudflared-network declared as external, but could not be found` | External Docker network does not exist yet | Run `docker network create cloudflared-network` |
| PostgreSQL password authentication fails after recreating secrets | `postgres_password.txt` changed while reusing an older `postgres_data` volume | Restore the original password file, or reset the disposable volume with `docker compose down -v && docker compose up -d` |

## Official references

- [docker buildx use](https://docs.docker.com/reference/cli/docker/buildx/use/)
- [Docker Compose pull_policy](https://docs.docker.com/reference/compose-file/services/#pull_policy)
- [Docker Compose Secrets](https://docs.docker.com/compose/how-tos/use-secrets/)
- [Docker Compose Networking](https://docs.docker.com/compose/how-tos/networking/)
- [OrbStack Custom Domains and Local HTTPS](https://docs.orbstack.dev/docker/domains)
- [Cloudflare Tunnel Routing](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/routing-to-tunnel/)
- [PostgreSQL Official Docker Image](https://hub.docker.com/_/postgres)
- [Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/)
- [Custom rules](https://developers.cloudflare.com/waf/custom-rules/) and [verified bot categories](https://developers.cloudflare.com/bots/concepts/bot/verified-bots/#legacy-categories)
- [Web Analytics questions](https://developers.cloudflare.com/web-analytics/faq/)
- [Workers Routes](https://developers.cloudflare.com/workers/configuration/routing/routes/)
- [Headers for static files on Workers](https://developers.cloudflare.com/workers/static-assets/headers/)
- [Next.js Static Exports](https://nextjs.org/docs/app/guides/static-exports)
