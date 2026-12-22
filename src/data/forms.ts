import products from './products.json';

type Product = typeof products[number];
type Task = Product['stages'][number]['tasks'][number];

export const work = products.flatMap(product => product.stages.flatMap(stage =>
  stage.tasks.map(task => ({product, stage, task}))));
export const done = [
  'Başka bir işi beklemeyin. Görevler arasında ortak deneme verisi kullanmayın.',
  'Her denemeye ayrı alan açın. Yalnız kendi verinizi temizleyin.',
  'Önce mevcut davranışı sınayın. Eksik davranışın testini başarısız görün.',
  'İki ölçüt zaten sağlanıyorsa mevcut testleri gösterin.',
  'Yalnız bu işi düzeltin ve aynı testleri tekrarlayın.',
  'Gerçek bağlantıyı denemediyseniz sonucu ayrı belirtin.',
  'Değişiklik varsa tek PR açın. Test sonuçlarını ekleyin.',
];
export const stop = 'Gerçek veriye dokunmayın. Dış hizmet yoksa yerel örnek yanıt kullanın. Güvenli deneme kurulamıyorsa sonucu doğrulanmış saymayın.';
const epicDone = [
  'Bu dosya ürün planıdır. Uygulama için tek bir alt iş seçin.',
  'Ürünün tamamı için PR açmayın.',
  'Her alt işin iki ölçütünü ayrı doğrulayın.',
];

function envelope<T extends object>(data: T, completion = done) {
  return {
    form_id: 'plane_icebox_task_form', form_version: '0.1.0',
    target: {system:'plane', state:'icebox'},
    data: { project: null, severity:null, related_modules:[], planned_modules:[], related_doctypes:[],
      screenshots:[], open_questions:[], ...data },
    agent_instructions: {
      open_questions: 'Açık soruyu varsayımla yanıtlamayın. İlgili adımı durdurun ve eksik bilgiyi bildirin.',
      stop, completion,
    },
  };
}

function area(task: Task) {
  if (task.repository.endsWith('-web')) return 'corecore-web';
  const [folder, name] = task.file.split('/');
  return folder === 'apps' || folder === 'identity' ? name : folder;
}

export function taskForm({product, stage, task}: typeof work[number]) {
  const negative = {id: task.id + '-B', condition: task.setup, result: task.reject, verification: task.counter};
  return envelope({
    task_title:task.title, task_type:null, epic_definition:null, sub_items:[],
    priority: ['poc','mvp'].includes(stage.id) ? 'high' : 'medium',
    related_modules:[area(task)], tags:[product.id, stage.id, task.id],
    persona:[task.persona], problem_statement:[task.problem], user_stories:[task.story],
    current_state:task.setup, expected_result:task.accept, risks:[task.risk],
    test_scenarios:[task.test,task.counter], related_files:[task.file],
    dependencies:[], test_fixture:task.fixture,
    delivery:{platform:'github', repository:task.repository, source_branch:'task/' + task.id.toLowerCase(), branch:'main', method:'pull_request',feature_flag:null},
    examples:[{kind:'normal', title:task.title, input:task.test, expected_output:task.accept},
      {kind:'edge_case',title:'Sınır kontrolü',input:task.counter,expected_output:task.reject}],
    local_id:task.id, product:product.id, phase:stage.id, prerequisite_ids:task.depends,
    implementation_steps:task.steps, out_of_scope:[task.exclude], rules:product.rules,
    acceptance_criteria:[{id:task.id + '-A', condition:task.setup, result:task.accept, verification:task.test},negative],
    definition_of_done:done,
  });
}

export function epicForm(product: Product) {
  const tasks = product.stages.flatMap(stage => stage.tasks);
  const first = tasks[0];
  return envelope({
    task_title:product.id, task_type:'epic', epic_definition:product.summary,
    sub_items:tasks.map(task => ({task:task.id + ' ' + task.title})), priority:'high',
    tags:[product.id], related_modules:[...new Set(tasks.map(area))],
    persona:[...new Set(product.stages.map(s => s.tasks[0].persona))],
    problem_statement:product.stages.map(s => s.tasks[0].problem),
    user_stories:product.stages.map(s => s.tasks[0].story),
    current_state:first.setup, expected_result:product.summary,
    risks:product.stages.map(s => s.tasks[0].risk),
    test_scenarios:tasks.map(t => t.test), related_files:[], dependencies:[],
    examples:[{kind:'normal', title:first.title, input:first.test, expected_output:first.accept}],
    delivery:{platform:'github', branch:'main', method:null, feature_flag:null},
    rules:product.rules, stages:product.stages.map(s => ({id:s.id,goal:s.goal,items:s.tasks.map(t => t.id)})),
    acceptance_criteria:tasks.flatMap(t => [
      {id:t.id + '-A',condition:t.setup,result:t.accept,verification:t.test},
      {id:t.id + '-B',condition:t.setup,result:t.reject,verification:t.counter},
    ]),
    definition_of_done:epicDone,
  }, epicDone);
}
