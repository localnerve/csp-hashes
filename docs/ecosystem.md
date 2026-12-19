# CSP library ecosystem

Related Content Security Policy libraries from [LocalNerve](https://localnerve.com).

## Trusted Types Rules

[`@localnerve/trusted-types-rules`](https://github.com/localnerve/trusted-types-rules) — build-time audit. Computes the CSP `trusted-types` allowlist from built JavaScript (AST analysis), including web components, and reports warnings if any new code escapes the rules. Derives the `trusted-types <policyName>` directive and audits injection sinks.

## Trusted Types Bootstrap

[`@localnerve/trusted-types-bootstrap`](https://github.com/localnerve/trusted-types-bootstrap) — app/page-level bootstrap. Detects CSP enforcement and registers an application's trusted types for a page: boilerplate bootstrap script factored into a tree-shakable library. Small basic utilities included, with opt-in to heavier tools like DOMPurify. One call per app.

## Table of CSP libraries

| Package | Scope | Role |
| --- | --- | --- |
| [`@localnerve/csp-hashes`](https://github.com/localnerve/csp-hashes) | build-time hashing | Generates script/style inline element and attribute hashes for CSP headers or meta tags. |
| [`@localnerve/trusted-types-rules`](https://github.com/localnerve/trusted-types-rules) | build-time audit | Computes the CSP `trusted-types` allowlist from built JS (AST). |
| [`@localnerve/trusted-types-bootstrap`](https://github.com/localnerve/trusted-types-bootstrap) | app/page-level bootstrap | Registers the app's `default` + named policies, shim, violation logging. One call per app. |