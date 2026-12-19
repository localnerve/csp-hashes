# Breaking changes

Version history of breaking changes for `@localnerve/csp-hashes`. Check here before upgrading.

## Version 8+

- No API breaking changes in the 8.x line. The package continues to require Node >= 22.16 (see version 7 below).
- Note: npm `overrides` declared in this package's own `package.json` only affect installs made from this repository; they do **not** propagate to consumer projects. Consumers who need a different transitive dependency version must declare the override in their own root `package.json`.

## Version 7+

- Requires Node 22+.

## Version 6+

- Requires Node 20+ (superseded by version 7's Node 22+ requirement).

## Version 2+

- This is an ES Module (`"type": "module"`); it cannot be loaded with `require`. See [usage.md — Non-ESM usage](usage.md#non-esm-usage) for the dynamic import pattern.