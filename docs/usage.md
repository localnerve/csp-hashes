# Usage examples

Working examples for `@localnerve/csp-hashes`. See [api.md](api.md) for the full API reference.

## Build step to maintain CSP headers

A build step gets the hashes for every HTML file under the `dist` directory, then for each file updates the header rules for the host service being deployed to.

```javascript
import gulp from 'gulp';
import path from 'path';
import hashstream from '@localnerve/csp-hashes';
import { cspHeaderRules } from './host-header-rules';

export function cspHeaders (settings) {
  const { dist } = settings;

  return gulp.src(`${dist}/**/*.html`)
    .pipe(hashstream({
      callback: (p, hashes) => {
        const webPath = p.replace(path.resolve(dist), '');
        cspHeaderRules.updateHashes(webPath, 'script-src', hashes.script.elements.join(' '));
        cspHeaderRules.updateHashes(webPath, 'script-src-attr', hashes.script.attributes.join(' '));
        cspHeaderRules.updateHashes(webPath, 'style-src', hashes.style.elements.join(' '));
        cspHeaderRules.updateHashes(webPath, 'style-src-attr', hashes.style.attributes.join(' '));
      }
    }))
}
```

## Build step to maintain CSP meta tags

A build step gets the hashes for every HTML file under `dist`, then updates each file's meta tags to include the hashes after `'self'`, preserving any other rules before it. This example uses the `all` getter to combine element and attribute hashes. Note `replace: true` — required whenever the callback returns new contents.

```javascript
import gulp from 'gulp';
import hashstream from '@localnerve/csp-hashes';

export function cspMetaTags (settings) {
  const { dist } = settings;

  return gulp.src(`${dist}/**/*.html`)
    .pipe(hashstream({
      replace: true,
      callback: (p /* not used */, hashes, contents) => {
        return contents
          .replace(/script-src (.+) 'self'/, `script-src $1 'self' ${hashes.script.all.join(' ')}`)
          .replace(/style-src (.+) 'self'/, `style-src $1 'self' ${hashes.style.all.join(' ')}`);
      }
    }))
    .pipe(gulp.dest(dist));
}
```

## Build step to remove CSP meta tag content

A build step removes any content from a `Content-Security-Policy` meta tag in a development build that wishes to ignore it.

```javascript
import gulp from 'gulp';
import { removeCspMeta } from '@localnerve/csp-hashes';

export function stripCspMetaContents (settings) {
  const { dist } = settings;

  return gulp.src(`${dist}/**/*.html`)
    .pipe(removeCspMeta())
    .pipe(gulp.dest(dist));
}
```

## Simple file processing (no stream required)

If you just have a few files to process and want to handle I/O yourself, use `cspHashes` instead of `hashstream`:

```javascript
import fs from 'node:fs';
import { cspHashes } from '@localnerve/csp-hashes';

const html = fs.readFileSync('./dist/index.html', { encoding: 'utf8' });
const hashes = cspHashes(html, 'sha256');

console.log('Script element hashes:', hashes.script.elements.join(' '));
console.log('Style attribute hashes:', hashes.style.attributes.join(' '));
```

## Native Node.js streams (no Gulp/Vinyl required)

You can use `hashstream` directly with native Node.js streams by wrapping raw file buffers into plain file-like objects (`{ path, contents }`). This example reads HTML files from a source directory, processes them through `hashstream`, and writes the output to a destination:

```javascript
import fs from 'node:fs';
import path from 'node:path';
import { pipeline, Transform } from 'node:stream';
import hashstream from '@localnerve/csp-hashes';

const srcDir = './src/html';
const destDir = './dist/html';

// Wrap raw buffer chunks into plain file-like objects for the transform stream.
function wrapFileObject (filePath) {
  return new Transform({
    readableObjectMode: true,
    construct (callback) { callback(); },
    transform (chunk, enc, done) {
      this.push({ path: filePath, contents: chunk });
      done();
    }
  });
}

// Unwrap file-like objects back to raw buffers for writing.
function unwrapFileObject () {
  return new Transform({
    writableObjectMode: true,
    construct (callback) { callback(); },
    transform (fileObj, enc, done) {
      this.push(fileObj.contents);
      done();
    }
  });
}

async function processFile (filePath) {
  const destPath = path.join(destDir, path.relative(srcDir, filePath));
  fs.mkdirSync(path.dirname(destPath), { recursive: true });

  await new Promise((resolve, reject) => {
    pipeline(
      fs.createReadStream(filePath),
      wrapFileObject(filePath),
      hashstream({
        algo: 'sha256',
        callback: (filePath, hashes) => {
          console.log(`Processed ${path.basename(filePath)}:`);
          console.log(`  Script hashes: ${hashes.script.all.length}`);
          console.log(`  Style hashes:  ${hashes.style.all.length}`);
        }
      }),
      unwrapFileObject(),
      fs.createWriteStream(destPath),
      (err) => err ? reject(err) : resolve()
    );
  });
}

// Process all .html files in the source directory
const htmlFiles = fs.readdirSync(srcDir).filter(f => f.endsWith('.html')).map(f => path.join(srcDir, f));
await Promise.all(htmlFiles.map(processFile));
```

## Non-ESM usage

As of version 2, this package is an ES Module and cannot be loaded with `require`. From CommonJS or older tooling, use a dynamic import:

```javascript
import('@localnerve/csp-hashes').then(({ hashstream }) => {
  hashstream({
    callback: (p, hashes, contents) => {
      // do stuff
    }
  });
});
```

## Choosing an approach

| Situation | Use |
|---|---|
| Gulp pipeline over many files | `hashstream` with a callback |
| A few files, I/O handled by you | `cspHashes` |
| Hashing a snippet outside any page | `createCspHash` |
| Dev build that must ignore CSP meta tags | `removeCspMeta` |