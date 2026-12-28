import { existsSync, readFileSync } from 'node:fs';
import { parseBrand } from './brand.mjs';

/** Read the site's brand.env copy and identity.env from a repository root URL. */
export function readBrand(root) {
  const identity = new URL('identity.env', root);
  return parseBrand(readFileSync(new URL('brand.env', root), 'utf8'),
    existsSync(identity) ? readFileSync(identity, 'utf8') : undefined);
}
