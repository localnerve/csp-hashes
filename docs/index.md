# csp-hashes documentation

Detailed documentation for [@localnerve/csp-hashes](../readme.md), a Node.js library that generates script and style inline element and attribute hashes for Content Security Policy (CSP) headers or meta tags.

These documents are written for both humans and AI agents. They ship inside the published package, so an agent working in a consumer project can read them directly from `node_modules/@localnerve/csp-hashes/docs/`.

## Documents

| Document | Audience | Contents |
|---|---|---|
| [api.md](api.md) | users + agents | Full API reference: `hashstream` (default export), `cspHashes`, `createCspHash`, `removeCspMeta`, options, and the hashes object format. |
| [usage.md](usage.md) | users + agents | Working examples: Gulp build steps for CSP headers and meta tags, native Node.js streams without Gulp/Vinyl, simple file processing, and non-ESM usage. |
| [breaking-changes.md](breaking-changes.md) | users + agents | Version history of breaking changes (ESM-only, Node version requirements). |
| [ecosystem.md](ecosystem.md) | users | Related CSP libraries from LocalNerve (`trusted-types-rules`, `trusted-types-bootstrap`). |
| [../AGENTS.md](../AGENTS.md) | agents | Agent guide: how to use this library from a consumer project, and the rules for developing this library (lint + test gates before commit). |

## Quick orientation

- **Entry point:** [`index.js`](../index.js) re-exports everything from [`lib/index.js`](../lib/index.js).
- **Package type:** ESM only (`"type": "module"`), Node >= 22.16.
- **Runtime dependency:** [node-html-parser](https://github.com/taoqf/node-html-parser) for HTML parsing; hashing uses `node:crypto`.
- **Stream contract:** streams operate in object mode on Vinyl objects or plain file-like objects with `path` and `contents` properties.

## For agents developing this library

Before committing any code change to this repository, both of these must pass:

```bash
npm run lint
npm test
```

See [AGENTS.md](../AGENTS.md) for the full development guide.