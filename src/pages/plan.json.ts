import type { APIRoute } from 'astro';
import { plan } from '../data/forms';

export const GET: APIRoute = () =>
  new Response(JSON.stringify(plan, null, 2) + '\n', {headers:{'Content-Type':'application/json; charset=utf-8'}});
