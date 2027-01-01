# Geist / Geist Mono variable font provenance

- Families: Geist (UI grotesk) and Geist Mono (reference mono), normal style, weight axis `400 600`, latin subset.
- Vendored files: `Geist-Variable.woff2`, `GeistMono-Variable.woff2`.
- Upstream project: <https://github.com/vercel/geist-font>.
- License: SIL Open Font License 1.1; see `Geist-OFL.txt` in this directory.
- Source files: copied from the locally installed `next` package (`node_modules/next/dist/next-devtools/server/font/geist-latin.woff2` and `geist-mono-latin.woff2`) so the redesign adds no external runtime or build-time font requests.
- Retrieved: 2026-12-31 from the project's installed dependency tree.
- `Geist-Variable.woff2` SHA-256: `1b5ebfb3a01a97343ac96873e6d59a8cb285c66012b6a1ac509cb2765e995ba8`.
- `GeistMono-Variable.woff2` SHA-256: `b7ac144b394cbd81052d6397ec0c33397977b1d7e9bc095e744e652a378c6fb3`.

The WOFF2 files are consumed through `next/font/local`, so frontend builds and the exported site do not request CSS or font data from any external host. npm registry, container-image, and other application/module downloads remain deployment-network prerequisites.
