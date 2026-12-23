import products from './products.json';

type Product = typeof products[number];
type Task = Product['stages'][number]['tasks'][number];

export const work = products.flatMap(product => product.stages.flatMap(stage =>
  stage.tasks.map(task => ({product, stage, task}))));
export const done = [
  'Başlangıç dosyasını örnek alın. Eksik hizmeti aynı imzalı yerel bir nesneyle sınayın.',
  'Ortak dosya yerine göreve özel bir sınıf veya bağımsız işleyici kullanın.',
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
  if (task.repository === 'atonota/idpass') return task.area;
  if (task.repository.endsWith('-web')) return 'corecore-web';
  const [folder, name] = task.file.split('/');
  return folder === 'apps' || folder === 'identity' ? name : folder;
}

function suggestedTest(task: Task) {
  const id = task.id.toLowerCase();
  if (task.repository === 'atonota/idpass') return 'tests/' + id + '.test.mjs';
  const parts = task.file.split('/');
  if (task.repository.endsWith('-web')) {
    return parts.slice(0, -1).join('/') + '/' + id + '.test.tsx';
  }
  const [root, app] = parts;
  const folder = root === 'apps' && app === 'platform_core'
    ? parts.slice(0, 3).join('/')
    : ['apps','identity'].includes(root) ? root + '/' + app : root;
  return folder + '/tests/test_' + id.replace('-', '_') + '.py';
}

function criteria(task: Task) {
  return [
    {id:task.id + '-A', condition:task.setup, result:task.accept, verification:task.test},
    {id:task.id + '-B', condition:task.fixture, result:task.reject, verification:task.counter},
  ];
}

export function taskForm({product, stage, task}: typeof work[number]) {
  return envelope({
    task_title:task.title, task_type:null, epic_definition:null, sub_items:[],
    priority: ['poc','mvp'].includes(stage.id) ? 'high' : 'medium',
    related_modules:[area(task)], tags:[product.id, stage.id, task.id, task.area],
    persona:[task.persona], problem_statement:[task.problem], user_stories:[task.story],
    current_state:task.setup, expected_result:task.accept, risks:[task.risk],
    test_scenarios:[task.test,task.counter], related_files:[task.file],
    dependencies:[], test_fixture:task.fixture, suggested_test_file:suggestedTest(task),
    delivery:{platform:'github', repository:task.repository, source_branch:'task/' + task.id.toLowerCase(), branch:'main', method:'pull_request',feature_flag:null},
    examples:[{kind:'normal', title:task.title, input:task.test, expected_output:task.accept},
      {kind:'edge_case',title:'Sınır kontrolü',input:task.counter,expected_output:task.reject}],
    local_id:task.id, product:product.id, phase:stage.id, prerequisite_ids:task.depends,
    implementation_steps:task.steps, out_of_scope:[task.exclude], rules:product.rules,
    acceptance_criteria:criteria(task),
    definition_of_done:done,
  });
}

export function epicForm(product: Product) {
  const tasks = product.stages.flatMap(stage => stage.tasks);
  const unique = (values: string[]) => [...new Set(values)];
  return envelope({
    task_title:product.id, task_type:'epic', epic_definition:product.outcome,
    sub_items:tasks.map(task => ({task:task.id + ' ' + task.title})), priority:'high',
    tags:[product.id], related_modules:unique(tasks.map(area)),
    persona:unique(tasks.map(t => t.persona)),
    problem_statement:unique(tasks.map(t => t.problem)),
    user_stories:unique(tasks.map(t => t.story)),
    current_state:product.context, expected_result:product.outcome,
    risks:unique(tasks.map(t => t.risk)),
    test_scenarios:tasks.flatMap(t => [t.test,t.counter]),
    related_files:unique(tasks.map(t => t.file)), dependencies:[],
    examples:product.stages.map(({tasks:[t]}) =>
      ({kind:'normal', title:t.title, input:t.test, expected_output:t.accept})),
    delivery:{platform:'github', branch:'main', method:null, feature_flag:null},
    rules:product.rules, stages:product.stages.map(s => ({id:s.id,goal:s.goal,items:s.tasks.map(t => t.id)})),
    acceptance_criteria:tasks.flatMap(criteria),
    definition_of_done:epicDone,
  }, epicDone);
}
