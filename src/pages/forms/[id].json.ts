import type { APIRoute } from 'astro';
import { products } from '../../data/plan';
import { work, epicForm, taskForm } from '../../data/forms';

export function getStaticPaths() {
  return [
    ...products.map(product => ({params:{id:product.id}, props:{form:epicForm(product)}})),
    ...work.map(entry => ({params:{id:entry.task.id}, props:{form:taskForm(entry)}})),
  ];
}

export const GET: APIRoute = ({props}) =>
  new Response(JSON.stringify(props.form, null, 2) + '\n', {headers:{'Content-Type':'application/json; charset=utf-8'}});
