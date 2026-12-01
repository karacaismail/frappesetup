/** @typedef {{ PRODUCT_NAME: string, BRAND_DOMAIN: string, IDENTITY_DOMAIN: string }} Brand */

const PLATFORM_KEYS = ['PRODUCT_NAME', 'BRAND_DOMAIN'];
const IDENTITY_KEY = 'IDENTITY_DOMAIN';
/** Placeholder names filled in site text, e.g. `login.{{IDENTITY_DOMAIN}}`. */
export const BRAND_KEY_PATTERN = 'PRODUCT_NAME|BRAND_DOMAIN|IDENTITY_DOMAIN';

/** Read KEY=value lines; each allowed key may appear once. */
function readKeys(source, allowed) {
  const values = {};
  for (const raw of source.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const separator = line.indexOf('=');
    const key = line.slice(0, separator).trim();
    const value = line.slice(separator + 1).trim();
    if (separator < 0 || !allowed.includes(key) || Object.hasOwn(values, key)) {
      throw new Error('brand.env: expected each supported key exactly once');
    }
    if (!value || /[\u0000-\u001f\u007f]/.test(value) || /^['"]|['"]$/.test(value)) {
      throw new Error(`brand.env: ${key} must be a nonempty unquoted value`);
    }
    values[key] = value;
  }
  return values;
}

function checkDomain(values, key) {
  const labels = values[key].split('.');
  // Match the shared deployment reader's allowance for generated subdomains.
  if (values[key].length > 238 || labels.length < 2 || labels.some(label =>
    !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(label))) {
    throw new Error(`brand.env: ${key} must be a bare DNS domain`);
  }
}

/**
 * Read the public, unquoted KEY=value format shared with deployment.
 * `identitySource` is the site's transition file (identity.env). It holds
 * IDENTITY_DOMAIN until backend/brand.env carries that key. When both carry
 * it, the values must match. There is no fallback to BRAND_DOMAIN.
 * @param {string} source
 * @param {string} [identitySource]
 */
export function parseBrand(source, identitySource) {
  const values = readKeys(source, [...PLATFORM_KEYS, IDENTITY_KEY]);
  if (identitySource !== undefined) {
    const identity = readKeys(identitySource, [IDENTITY_KEY]);
    if (!Object.hasOwn(identity, IDENTITY_KEY)) throw new Error('identity.env: missing required key');
    if (Object.hasOwn(values, IDENTITY_KEY) && values[IDENTITY_KEY] !== identity[IDENTITY_KEY]) {
      throw new Error('brand.env and identity.env: IDENTITY_DOMAIN values differ');
    }
    values[IDENTITY_KEY] = identity[IDENTITY_KEY];
  }
  if ([...PLATFORM_KEYS, IDENTITY_KEY].some(key => !Object.hasOwn(values, key))) {
    throw new Error('brand.env: missing required key');
  }
  checkDomain(values, 'BRAND_DOMAIN');
  checkDomain(values, IDENTITY_KEY);
  // A name under the platform domain collides with environment names such as alpha.<domain>.
  if (values[IDENTITY_KEY].toLowerCase().endsWith(`.${values.BRAND_DOMAIN.toLowerCase()}`)) {
    throw new Error('brand.env: IDENTITY_DOMAIN must not be a subdomain of BRAND_DOMAIN');
  }
  return /** @type {Brand} */ (values);
}

/** @param {string} text @param {Brand} brand */
export function fillBrand(text, brand) {
  return text.replace(new RegExp(`\\{\\{(${BRAND_KEY_PATTERN})\\}\\}`, 'g'), (_, key) => brand[key]);
}

/** Resolve presentation strings while keeping the source data immutable.
 * @template T
 * @param {T} data
 * @param {Brand} brand
 * @returns {T}
 */
export function fillBrandData(data, brand) {
  if (typeof data === 'string') return /** @type {T} */ (fillBrand(data, brand));
  if (Array.isArray(data)) return /** @type {T} */ (data.map(value => fillBrandData(value, brand)));
  if (data && typeof data === 'object') {
    return /** @type {T} */ (Object.fromEntries(Object.entries(data).map(([key, value]) => [key, fillBrandData(value, brand)])));
  }
  return data;
}
