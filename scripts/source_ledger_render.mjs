// G-128: kaynak defteri denetimi için Markdown'ı sitenin kendi ayrıştırıcısıyla çözer.
// Site Sätteri ile HTML üretir. Bu betik aynı HTML'i üretir, HTML5 kurallarıyla ayrıştırır
// ve okurun gördüğü metni ile özellik değerlerini JSON olarak yazar.
// Girdi: stdin'de Markdown. Çıktı: {"frontmatter", "text", "attrs"}.
import { htmlToHast, markdownToHtml } from 'satteri';

// Okurun satır sonu gördüğü öğeler. Diğer öğeler satır içidir.
const BLOCK = new Set([
  'address', 'article', 'aside', 'blockquote', 'body', 'br', 'dd', 'details', 'div', 'dl', 'dt',
  'fieldset', 'figcaption', 'figure', 'footer', 'form', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
  'header', 'hr', 'html', 'li', 'main', 'nav', 'ol', 'p', 'pre', 'section', 'summary', 'table',
  'tbody', 'tfoot', 'thead', 'tr', 'ul',
]);
const CELL = new Set(['td', 'th']);

function attributeText(value) {
  if (Array.isArray(value)) return value.join(' ');
  if (value === true || value === false || value == null) return '';
  return String(value);
}

function walk(node, out, attrs) {
  if (node.type === 'text') {
    out.push(node.value);
    return;
  }
  if (node.type !== 'element' && node.type !== 'root') return; // comment, doctype: okur görmez
  const tag = node.tagName;
  const block = BLOCK.has(tag);
  if (block) out.push('\n');
  if (CELL.has(tag)) out.push(' ');
  for (const value of Object.values(node.properties ?? {})) {
    const text = attributeText(value);
    if (text) attrs.push(text);
  }
  for (const child of node.children ?? []) walk(child, out, attrs);
  if (block) out.push('\n');
  if (CELL.has(tag)) out.push(' ');
}

const chunks = [];
for await (const chunk of process.stdin) chunks.push(chunk);
const source = Buffer.concat(chunks).toString('utf8');
const rendered = markdownToHtml(source);
const out = [];
const attrs = [];
walk(htmlToHast(rendered.html), out, attrs);
process.stdout.write(JSON.stringify({
  frontmatter: rendered.frontmatter?.value ?? null,
  text: out.join(''),
  attrs,
}));
