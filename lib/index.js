/**
 * CSP Hashes.
 * 
 * Return a Transform object stream to process Vinyl or plain file-like
 * objects for generating the required CSP hashes for inline and attribute
 * scripts, styles.
 * 
 * Copyright (c) 2022-2025 Alex Grant (@localnerve), LocalNerve LLC
 * Licensed under the MIT license.
 */
import { Transform } from 'node:stream';
import crypto from 'node:crypto';
import { parse } from 'node-html-parser';
export { removeCspMeta } from './removeCspMeta.js';

// Raw text elements per the HTML spec. Overrides the node-html-parser default,
// which also treats <pre> as raw text and so hides any markup inside it.
const parseOptions = {
  parseNoneClosedTags: true,
  blockTextElements: {
    script: true,
    style: true,
    textarea: true,
    title: true,
    iframe: true,
    xmp: true,
    noscript: true,
    noembed: true,
    noframes: true
  }
};

/**
 * Collect all CSP Hashes and fill the given `hashes` structure.
 *
 * @param {Function} hashFn - Creates and formats a csp hash
 * @param {Buffer} html - The html content
 * @param {Object} hashes - The hash structure to fill
 */
function collectHashes (hashFn, html, hashes) {
  // HTML parsers normalize newlines before tokenizing; browsers hash the result.
  const root = parse(html.toString().replace(/\r\n?/g, '\n'), parseOptions);

  Object.keys(hashes).forEach(what => {
    hashes[what].elements = root.querySelectorAll(`${what}:not([src])`).map(
      el => hashFn(el.innerHTML)
    );
  });

  hashes.style.attributes.push(
    ...root.querySelectorAll('[style]').map(el => hashFn(el.getAttribute('style')))
  );

  const eventHandlerRe = /^on/i;
  const jsUrlRe = /^javascript:/i;

  for (const el of root.querySelectorAll('*')) {
    for (const attrName in el.attributes) {
      if (eventHandlerRe.test(attrName)) {
        hashes.script.attributes.push(
          hashFn(el.attributes[attrName])
        );
      }
      if (jsUrlRe.test(el.attributes[attrName])) {
        hashes.script.attributes.push(
          hashFn(el.attributes[attrName].split(jsUrlRe)[1])
        );
      }
    }
  }
}

/**
 * Makes a CSP hash string for the given input and algorithm.
 * 
 * @param {String} algo - The hash algorithm to use.
 * @param {String} input - A string of text to generate a hash for.
 * @returns {String} The hash value of the given input.
 */
function makeCspHash (algo, input) {
  const createHash = r => crypto.createHash(algo).update(r).digest('base64');
  const formatHash = h => `'${algo}-${h}'`;
  return formatHash(createHash(input));
}

/**
 * Makes a CSP hash string for the given input and algorithm.
 *
 * @param {String} input - A string of text to generate a hash for.
 * @param {String} [algo] - hash algorithm, default sha256. Can be sha384, sha512.
 * @returns 
 */
export function createCspHash(input, algo = 'sha256') {
  return makeCspHash(algo, input);
}

/**
 * cspHashes
 * Accepts an algorithm and content buffer/string and returns a hashes object
 * containing all CSP hashes for inline scripts and styles. This is useful for
 * users who just have a few files to process and will handle I/O themselves,
 * without needing a stream.
 *
 * @param {Buffer|String} content - The HTML content to extract hashes from.
 * @param {String} [algo] - hash algorithm, default sha256. Can be sha384, sha512.
 * @returns {Object} The hashes object with script and style elements and attributes.
 */
export function cspHashes (content, algo = 'sha256') {
  if (!/^sha(256|384|512)$/.test(algo)) {
    throw new Error('algo option must be one of "sha256", "sha384", or "sha512" only.');
  }

  const hashes = {
    script: {
      elements: [],
      attributes: [],
      get all () {
        return this.elements.concat(this.attributes);
      }
    },
    style: {
      elements: [],
      attributes: [],
      get all () {
        return this.elements.concat(this.attributes);
      }
    }
  };

  collectHashes(makeCspHash.bind(null, algo), content, hashes);

  return hashes;
}

/**
 * hashstream
 * Accepts the processing options and returns a Transform object stream.
 *
 * @param {Object} options
 * @param {Function} options.callback - Function to call to process the csp hashes.
 * @param {String} [options.algo] - hash algorithm, default sha256. Can be sha384, sha512.
 * @param {Boolean} [options.replace] - True if callback is used for meta html replacements, defaults to false.
 * @returns Transform object stream that accepts Vinyl or plain file-like objects with `path` and `contents`.
 */
export function hashstream ({
  algo = 'sha256',
  replace = false,
  callback = null
} = {}) {

  if (!/^sha(256|384|512)$/.test(algo)) {
    throw new Error('algo option must be one of "sha256", "sha384", or "sha512" only.');
  }

  if (typeof callback !== 'function') {
    throw new Error('callback option must be a valid function.');
  }

  const transformObjectStream = new Transform({
    objectMode: true,
    transform: (file, enc, done) => {
      const path = file.path;
      const content = file.contents;

      const hashes = cspHashes(content, algo);
  
      if (replace) {
        const s = callback(path, hashes, content.toString());
        file.contents = Buffer.from(s, enc);
      } else {
        callback(path, hashes);
      }

      done(null, file);
    }
  });

  return transformObjectStream;
}

export { hashstream as default }