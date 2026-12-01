import { existsSync, readFileSync } from 'node:fs';
import { parseBrand } from './brand.mjs';

/** Read backend/brand.env and the site's identity.env from a repository root URL. */
export function readBrand(root) {
  const identity = new URL('identity.env', root);
  return parseBrand(readFileSync(new URL('backend/brand.env', root), 'utf8'),
    existsSync(identity) ? readFileSync(identity, 'utf8') : undefined);
}
