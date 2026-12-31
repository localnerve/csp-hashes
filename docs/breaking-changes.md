# Breaking changes

Version history of breaking changes for `@localnerve/csp-hashes`. Check here before upgrading.

## Version 9+

- HTML parsing now uses [node-html-parser](https://github.com/taoqf/node-html-parser) instead of [cheerio](https://github.com/cheeriojs/cheerio). The public API is unchanged and generated hashes are byte-identical (verified against the previous implementation on all fixtures plus serialization edge cases: entities, `<`/`>` in inline scripts, comments/CDATA, uppercase tags, malformed markup). No action needed unless you depended on cheerio being present transitively.

## Version 8+

- No API breaking changes in the 8.x line. The package continues to require Node >= 22.16 (see version 7 below).
- Note: npm `overrides` declared in this package's own `package.json` only affect installs made from this repository; they do **not** propagate to consumer projects. Consumers who need a different transitive dependency version must declare the override in their own root `package.json`.

## Version 7+

- Requires Node 22+.

## Version 6+

- Requires Node 20+ (superseded by version 7's Node 22+ requirement).

## Version 2+

- This is an ES Module (`"type": "module"`); it cannot be loaded with `require`. See [usage.md — Non-ESM usage](usage.md#non-esm-usage) for the dynamic import pattern.