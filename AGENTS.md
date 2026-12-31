# AGENTS.md

Guidance for AI agents (and humans) working with or on `@localnerve/csp-hashes`.

## Using this library from a consumer project

If you are an agent working in a project that depends on `@localnerve/csp-hashes`, the full documentation ships inside the package. Read these files first:

- `node_modules/@localnerve/csp-hashes/docs/index.md` — docs index and quick orientation
- `node_modules/@localnerve/csp-hashes/docs/api.md` — API reference (`hashstream`, `cspHashes`, `createCspHash`, `removeCspMeta`)
- `node_modules/@localnerve/csp-hashes/docs/usage.md` — working examples (Gulp, native streams, non-ESM)
- `node_modules/@localnerve/csp-hashes/docs/breaking-changes.md` — upgrade notes

Key facts:

- ESM only (`"type": "module"`), Node >= 22.16. From CommonJS use dynamic `import()`.
- Default export `hashstream(options)` returns an object-mode Transform stream over Vinyl or plain `{ path, contents }` file objects; `callback` is required, `replace: true` makes the callback's return value replace file contents.
- `cspHashes(content[, algo])` is the no-stream convenience API for a single HTML string/Buffer.
- Hash algorithms are limited to `sha256`, `sha384`, `sha512`; anything else throws.

## Developing this library (this repository)

### Mandatory gates before committing

**Do not commit code changes until both of these pass:**

```bash
npm run lint
npm test
```

- `npm run lint` runs ESLint (flat config in `eslint.config.js`): single quotes, 2-space indent, node plugin rules. Fix all errors; do not weaken or bypass the config.
- `npm test` runs the built-in Node test runner (`node --test`) with coverage thresholds enforced at 95% lines (`--test-coverage-lines=95`). If your change adds behavior without tests, coverage will fail — add focused tests under `test/`.

### Repository layout

| Path | Purpose |
|---|---|
| `index.js` | Public entry point; re-exports from `lib/index.js`. Keep the public surface stable. |
| `lib/index.js` | Core: `hashstream`, `cspHashes`, `createCspHash`, node-html-parser-based hash collection. |
| `lib/removeCspMeta.js` | `removeCspMeta` stream helper. |
| `test/` | Node test runner tests + HTML fixtures (`test/fixtures/*.html` with expected `.sha256/.sha384/.sha512` outputs). |
| `docs/` | Markdown documentation (ships in the npm package; see below). |
| `tmp/` | Scratch space; gitignored, never commit. |

### Conventions

- ESM only, Node >= 22.16 (`engines` field and `.nvmrc`).
- Keep JSDoc header comments on source files consistent with existing style.
- Public API changes must update `docs/api.md` (and `readme.md` summary if the export list changes).
- New behavior needs tests in `test/`; fixture-based hash tests follow the existing pattern (`*.html` + expected `.sha*` files).

### Publishing / distribution

The npm package ships: `index.js`, `lib/`, `docs/*.md`, `readme.md`, `license.md`, and this file. The `files` allowlist in `package.json` controls this — if you add a new top-level doc directory that should ship, update `files`. Do **not** ship `docs/images/` (repo-only assets referenced from GitHub).

Verify the tarball contents before publishing:

```bash
npm pack --dry-run
```