# API reference

Full API for `@localnerve/csp-hashes`. The package is ESM only; see [usage.md](usage.md) for import patterns including non-ESM usage.

## Exports

```javascript
import hashstream, { cspHashes, createCspHash, removeCspMeta } from '@localnerve/csp-hashes';
```

| Export | Kind | Purpose |
|---|---|---|
| `hashstream` (also the default export) | function returning a Transform stream | Process a stream of HTML files and collect CSP hashes via callback. |
| `cspHashes` | function returning an object | Get all CSP hashes for one HTML string/Buffer without streams. |
| `createCspHash` | function returning a string | Hash one arbitrary string into CSP hash format. |
| `removeCspMeta` | function returning a Transform stream | Strip the content of `Content-Security-Policy` meta tags (dev builds). |

## hashstream (also the default export)

Takes options and returns a transform stream in object mode. The stream operates on [Vinyl](https://github.com/gulpjs/vinyl) objects or any compatible file-like object with `path` and `contents` properties.

```javascript
hashstream({
  callback,        // required
  replace = false, // optional
  algo = 'sha256'  // optional
})
```

Throws immediately if `algo` is not one of `sha256`, `sha384`, `sha512`, or if `callback` is not a function.

### Options

| Option | Type | Default | Description |
|---|---|---|---|
| `callback` | Function | *(required)* | Processes the hashes collected for each file. See [Callback function](#callback-function). |
| `replace` | Boolean | `false` | Set to `true` when your callback returns new file contents to replace the original (e.g. updating CSP meta tags in place). |
| `algo` | String | `'sha256'` | Hash algorithm: one of `'sha256'`, `'sha384'`, `'sha512'`. |

### Callback function

```javascript
callback(path, hashes[, contents])
```

| Parameter | Type | Description |
|---|---|---|
| `path` | String | Local filesystem path to the original file. Use it to build your own rules and/or a web resource path for header rules. |
| `hashes` | Object | Script and style inline element/attribute hashes for the current file. See [Hashes object](#hashes-object). |
| `contents` | String | Original file contents. **Only passed when `replace: true`**, in which case the callback **must return** the new file contents (a string). |

When `replace` is false, the callback's return value is ignored and the original file passes through unchanged.

### Hashes object

The hashes object has the same shape whether it comes from `hashstream` or `cspHashes`:

```javascript
{
  script: {
    elements: [],   // hashes for inline <script> element contents
    attributes: [], // hashes for event handler attributes (onclick, ...) and javascript: URLs
    get all () { return this.elements.concat(this.attributes); }
  },
  style: {
    elements: [],   // hashes for inline <style> element contents
    attributes: [], // hashes for style="..." attribute values
    get all () { return this.elements.concat(this.attributes); }
  }
}
```

Notes for consumers:

- The structure is always the same; arrays are empty (never null) when a file has no matching content.
- Use `elements` and `attributes` separately to target `script-src` / `script-src-attr` (and `style-src` / `style-src-attr`) directives, or use the `all` getter for a combined list.
- Event handler attributes are any attribute whose name starts with `on` (case-insensitive). For `javascript:` URLs, only the code after the `javascript:` prefix is hashed.

## cspHashes

Convenience function for processing content you already have in memory, without streams or I/O.

```javascript
cspHashes(content, algo = 'sha256')
```

| Parameter | Type | Description |
|---|---|---|
| `content` | Buffer \| String | **Required.** The HTML content to extract hashes from. |
| `algo` | String | Optional. Defaults to `'sha256'`; one of `'sha256'`, `'sha384'`, `'sha512'`. Throws otherwise. |

Returns a [hashes object](#hashes-object).

```javascript
import { cspHashes } from '@localnerve/csp-hashes';

const hashes = cspHashes('<script>alert(1)</script>');
console.log(hashes.script.elements); // ["'sha256-MIxXMZ072z8gDAge+3E3PkRWNYgdROQyQBkHag23x8Y='"]
```

## createCspHash

Helper used internally to make CSP-formatted hashes. Useful when you have a piece of code to hash outside the scope of a rendered page (e.g. inline handlers generated at runtime).

```javascript
createCspHash(inputString, algo = 'sha256')
```

| Parameter | Type | Description |
|---|---|---|
| `inputString` | String | **Required.** The content to hash. |
| `algo` | String | Optional. Defaults to `'sha256'`; one of `'sha256'`, `'sha384'`, `'sha512'`. |

Returns a ready-to-use CSP hash string, quoted:

```javascript
import { createCspHash } from '@localnerve/csp-hashes';

createCspHash('alert(1)'); // "'sha256-MIxXMZ072z8gDAge+3E3PkRWNYgdROQyQBkHag23x8Y='"
```

## removeCspMeta

Returns a transform stream (object mode, same file-object contract as `hashstream`) that removes the content of any `Content-Security-Policy` meta tag. Useful for development builds that want to ignore CSP enforcement while keeping the tag structure.

```javascript
import { removeCspMeta } from '@localnerve/csp-hashes';

gulp.src(`${dist}/**/*.html`)
  .pipe(removeCspMeta())
  .pipe(gulp.dest(dist));
```

Takes no options. If a file object has no `contents`, the stream errors with an `EBADINPUT` error code.