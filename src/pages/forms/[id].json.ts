import type { APIRoute } from 'astro';
import { products } from '../../data/plan';

export function getStaticPaths() {
  return products.map(product => ({ params: { id: product.id }, props: { product } }));
}

export const GET: APIRoute = ({ props }) => new Response(
  JSON.stringify(props.product, null, 2) + '\n',
  { headers: { 'Content-Type': 'application/json; charset=utf-8' } },
);
