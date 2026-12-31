# csp-hashes

> Flexible build library to generate script and style hashes for CSP headers or meta tags

[![npm version](https://badge.fury.io/js/@localnerve%2Fcsp-hashes.svg)](https://badge.fury.io/js/@localnerve%2Fcsp-hashes)
![Verify](https://github.com/localnerve/csp-hashes/workflows/Verify/badge.svg)
[![Coverage Status](https://coveralls.io/repos/github/localnerve/csp-hashes/badge.svg?branch=main)](https://coveralls.io/github/localnerve/csp-hashes?branch=main)

<img src="https://github.com/localnerve/csp-hashes/blob/main/docs/images/csp-hashes.webp?raw=true" alt="jam build reference project">

## Overview

This Node.js library generates script and style inline element and attribute hashes. It is for use in the generation of HTTP content security policy (CSP) headers or to replace/update Meta tags as a website build step. Works with [Gulp](https://github.com/gulpjs/gulp) via Vinyl objects, or directly with native Node.js streams using plain file-like objects.

ES Module only, Node >= 22.16. Single runtime dependency: [node-html-parser](https://github.com/taoqf/node-html-parser).

## Quick start

```javascript
import gulp from 'gulp';
import hashstream from '@localnerve/csp-hashes';

export function cspHeaders (settings) {
  return gulp.src(`${settings.dist}/**/*.html`)
    .pipe(hashstream({
      callback: (path, hashes) => {
        // hashes.script.elements / .attributes, hashes.style.elements / .attributes
        // hashes.script.all and hashes.style.all combine element + attribute hashes
      }
    }));
}
```

Or without streams, for content you already have in memory:

```javascript
import { cspHashes } from '@localnerve/csp-hashes';

const hashes = cspHashes(htmlContent); // { script: {...}, style: {...} }
```

## Documentation

| Document | Contents |
|---|---|
| [docs/index.md](docs/index.md) | Docs index and quick orientation. Start here. |
| [docs/api.md](docs/api.md) | API reference: `hashstream` (default export), `cspHashes`, `createCspHash`, `removeCspMeta`, options, hashes object format. |
| [docs/usage.md](docs/usage.md) | Examples: CSP header build steps, CSP meta tag updates, removing meta content, native Node.js streams, non-ESM usage. |
| [docs/breaking-changes.md](docs/breaking-changes.md) | Breaking changes by major version (ESM-only since v2, Node requirements). |
| [docs/ecosystem.md](docs/ecosystem.md) | Related LocalNerve CSP libraries (`trusted-types-rules`, `trusted-types-bootstrap`). |

These docs ship inside the npm package under `docs/`, so AI agents working in consumer projects can read them from `node_modules/@localnerve/csp-hashes/docs/`.

## For AI agents

See [AGENTS.md](AGENTS.md) — it covers both using this library from a consumer project and developing this repository (mandatory `npm run lint` + `npm test` gates before committing). The docs also ship in the published package for agent consumption.

## LICENSE

* [MIT, Alex Grant, LocalNerve, LLC](license.md)

## Author

* Alex Grant, alex@localnerve.com, https://localnerve.com