import products from './products.json';

type Product = typeof products[number];
type Task = Product['stages'][number]['tasks'][number];

export const work = products.flatMap(product => product.stages.flatMap(stage =>
  stage.tasks.map(task => ({product, stage, task}))));
export const done = [
  'Ürün deposunda git fetch origin main çalıştırın. Yeni görev dalını güncel origin/main üzerinden açın.',
  'Başka bir görev dalını birleştirmeyin. Aynı işin mevcut dalı varsa önce değişikliklerini inceleyin.',
  'Ürün deposunda çalışın. Yalnız görev, durum, plan veya belge güncelleyerek işi kapatmayın.',
  'Başlangıç dosyası referanstır. Eksik dış hizmeti testte aynı imzalı yerel bir nesneyle temsil edin.',
  'Mevcut giriş noktasını koruyun. Yeni davranışı ayrı bir sınıfta veya işlevde sınayın.',
  'Örnek komutu yeni test dosyası için kullanın. Mevcut testi kendi yoluyla çalıştırın.',
  'Komuttaki örnek site adını kendi deneme sitenizle değiştirin.',
  'Başka bir işi beklemeyin. Görevler arasında ortak deneme verisi kullanmayın.',
  'Her denemeye ayrı alan açın. Yalnız kendi verinizi temizleyin.',
  'Önce mevcut davranışı sınayın. Eksik davranışın testini başarısız görün.',
  'İki ölçüt zaten sağlanıyorsa uygulama dosyasını ve çalıştırdığınız testleri kanıt gösterin.',
  'Eksik davranışı gerçek ürün koduna bağlayın. İki kabul testini çalıştırın.',
  'Yayın veya erişim engeli çıkarsa yerel kodu ve testleri koruyun. Doğrulanamayan adımı ayrıca bildirin.',
  'Gerçek bağlantıyı denemediyseniz sonucu ayrı belirtin.',
  'Göndermeden önce git diff --name-only origin/main...HEAD ile dosyaları kontrol edin.',
  'İlgisiz değişiklik varsa eski dalı koruyun. Yalnız görev kodunu ve testlerini temiz dala taşıyın.',
  'Değişiklik varsa tek PR açın. Test sonuçlarını ekleyin.',
];
export const stop = 'Gerçek veriye dokunmayın. Dış hizmet yoksa yerel örnek yanıt kullanın. Güvenli deneme kurulamıyorsa sonucu doğrulanmış saymayın.';
const epicDone = [
  'Bu dosya ürün planıdır. Uygulama için tek bir alt iş seçin.',
  'Ürünün tamamı için PR açmayın.',
  'Her alt işin iki ölçütünü ayrı doğrulayın.',
];

function envelope<T extends {delivery:{repository:string}}>(data: T, completion = done) {
  return {
    form_id: completion === done ? 'product_implementation' : 'product_index', form_version: '1.0.0',
    target: {system:'github', repository:data.delivery.repository, action:completion === done ? 'implement' : 'index'},
    data: { project: data.delivery.repository, severity:null, related_modules:[], planned_modules:[], related_doctypes:[],
      screenshots:[], open_questions:[], ...data },
    agent_instructions: {
      open_questions: 'Teknik ayrıntıyı mevcut sözleşmeden çözün. Riskli adımı ayırın ve bağımsız kodu tamamlayın.',
      stop, completion,
    },
  };
}

function area(task: Task) {
  if (task.repository === 'atonota/idpass') return task.area;
  const [folder, name] = task.file.split('/');
  return folder === 'apps' || folder === 'identity' ? name : folder;
}

function suggestedTest(task: Task) {
  const id = task.id.toLowerCase();
  if (task.id === 'ID-137') return 'tests/realm-import.test.mjs';
  if (task.repository === 'atonota/idpass') return 'tests/' + id + '.test.mjs';
  const parts = task.file.split('/');
  const [root, app] = parts;
  const folder = root === 'apps' && app === 'platform_core'
    ? parts.slice(0, 3).join('/')
    : ['apps','identity'].includes(root) ? root + '/' + app : root;
  return folder + '/tests/test_' + id.replace('-', '_') + '.py';
}

function verification(task: Task) {
  const path = suggestedTest(task);
  if (task.repository === 'atonota/idpass') return 'node --test ' + path;
  if (path.startsWith('apps/platform_core/')) {
    return 'bench --site alpha.test run-tests --module ' +
      path.slice('apps/platform_core/'.length, -3).replaceAll('/', '.');
  }
  const last = path.lastIndexOf('/');
  return 'python3.14 -B -m unittest discover -s ' + path.slice(0,last) + ' -p ' + path.slice(last+1);
}

function input(scenario: string) {
  const literal = /^“([^”]+)” girdisiyle (?:yeniden )?sınayın\.$/.exec(scenario);
  return literal?.[1] ?? scenario;
}

function criteria(task: Task) {
  return [
    {id:task.id + '-A', condition:input(task.test), result:task.accept, verification:task.test},
    {id:task.id + '-B', condition:input(task.counter), result:task.reject, verification:task.counter},
  ];
}

export function taskForm({product, stage, task}: typeof work[number]) {
  return envelope({
    task_title:task.title, task_type:'implementation', epic_definition:null, sub_items:[],
    priority: ['poc','mvp'].includes(stage.id) ? 'high' : 'medium',
    related_modules:[area(task)], tags:[product.id, stage.id, task.id, task.area],
    persona:[task.persona], problem_statement:[task.problem], user_stories:[task.story],
    current_state:task.setup, expected_result:task.accept, risks:[task.risk],
    test_scenarios:[task.test,task.counter], related_files:[task.file],
    dependencies:[], test_fixture:task.fixture, suggested_test_file:suggestedTest(task),
    verification_command:verification(task),
    delivery:{platform:'github', repository:task.repository, source_branch:'feat/' + task.id.toLowerCase(), branch:'main', method:'pull_request',feature_flag:null},
    examples:[{kind:'normal', title:task.title, input:input(task.test), expected_output:task.accept},
      {kind:'edge_case',title:'Sınır kontrolü',input:input(task.counter),expected_output:task.reject}],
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
    delivery:{platform:'github', repository:tasks[0].repository, branch:'main', method:null, feature_flag:null},
    rules:product.rules, stages:product.stages.map(s => ({id:s.id,goal:s.goal,items:s.tasks.map(t => t.id)})),
    acceptance_criteria:tasks.flatMap(criteria),
    definition_of_done:epicDone,
  }, epicDone);
}
