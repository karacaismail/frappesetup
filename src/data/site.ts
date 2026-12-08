// Site genel sabitleri — tek kaynak; Site.astro, index.astro ve bileşenler buradan okur.
// brand.env, metafrappe/backend main dalındaki dosyanın kopyasıdır (scripts/brand-copy-gate.mjs denetler).
import brandSource from '../../brand.env?raw';
// Kimlik alan adı geçiş dosyası. brand.env aynı değeri taşır; iki değer farklıysa derleme durur.
import identitySource from '../../identity.env?raw';
import { parseBrand, fillBrand as fill, fillBrandData as fillData } from '../lib/brand.mjs';
const brand = parseBrand(brandSource, identitySource);
export const { PRODUCT_NAME, BRAND_DOMAIN, IDENTITY_DOMAIN } = brand;
export const fillBrand = (text: string): string => fill(text, brand);
export const fillBrandData = <T,>(data: T): T => fillData(data, brand);
export const SITE_TITLE = 'frappesetup';
export const SITE_TAGLINE = 'Frappe Headless SaaS — mimari karar çerçevesi';
// Sitenin backend ile son eşitlendiği gün. İçerik değişince elle güncellenir; tests/as-of.spec.ts denetler.
export const AS_OF = '30 Kasım 2026';
export const REPO_URL = 'https://github.com/karacaismail/frappesetup';
// Backend kodu ve press-ai paketi bu depodadır (AJA-5308). Site ZIP üretmez; AI sayfaları paket klasörüne bağlanır.
export const BACKEND_REPO_URL = 'https://github.com/metafrappe/backend';
export const PRESS_AI_URL = `${BACKEND_REPO_URL}/tree/main/tools/press-ai`;
export const DECISION_COUNT = 10;
export const RAIL_COUNT = 6;
