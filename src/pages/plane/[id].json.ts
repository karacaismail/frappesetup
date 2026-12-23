import type { APIRoute } from 'astro';
import { products } from '../../data/plan';
import { work, epicForm, taskForm } from '../../data/forms';

function plane(form: ReturnType<typeof taskForm> | ReturnType<typeof epicForm>) {
  return {
    form_id: 'plane_icebox_task_form',
    form_version: '0.1.0',
    target: {system:'plane', state:'icebox'},
    data: {...form.data, project:null, task_type:form.data.task_type === 'epic' ? 'epic' : null},
    agent_instructions: form.agent_instructions,
  };
}

export function getStaticPaths() {
  return [
    ...products.map(product => ({params:{id:product.id}, props:{form:plane(epicForm(product))}})),
    ...work.map(entry => ({params:{id:entry.task.id}, props:{form:plane(taskForm(entry))}})),
  ];
}

export const GET: APIRoute = ({props}) =>
  new Response(JSON.stringify(props.form, null, 2) + '\n', {headers:{'Content-Type':'application/json; charset=utf-8'}});
