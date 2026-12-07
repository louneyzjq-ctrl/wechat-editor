/* Marked 15.0.12 is vendored under its MIT license. No network dependencies. */
const $ = id => document.getElementById(id);
const sample = '# 把想法写清楚，比写得漂亮更重要\n\n一篇好文章，应该让读者轻松地读下去。排版的作用，是给文字留出呼吸的空间。\n\n## 先把核心观点说出来\n\n从 AI 得到初稿之后，可以先检查三个地方：**观点是否明确、段落是否自然、例子是否具体**。\n\n> 让每一个段落，都回答读者心里的一个问题。\n\n## 给内容一点秩序\n\n1. 用标题划分层次，帮助读者找到重点。\n2. 一段只讲一件事，长段落适当拆开。\n3. 把真正重要的句子加粗。\n\n### 留白，也是表达的一部分\n\n不必让所有内容都醒目。适当的留白，会让重点更容易被看见。\n\n| 内容 | 建议 |\n| --- | --- |\n| 正文 | 16px，舒适阅读 |\n| 行距 | 1.8 倍，留出空间 |\n\n---\n\n写完后，读一遍，再删掉一句多余的话。';
const themes = {cyan:{accent:'#167d8d',soft:'#eef7f8'},ink:{accent:'#303841',soft:'#f2f3f4'},warm:{accent:'#ab633e',soft:'#fbf4ed'}};
const storageKey = 'zhijian-editor-v1';
let activeTheme = 'cyan', timer, toastTimer;
let customHeadingColor = false;
const headingDefaults = {'title-style':'plain','title-align':'left','title-size':'26','section-style':'line','section-size':'21','subheading-style':'plain'};
function headingStyles(theme) {
  const color=customHeadingColor?$('heading-color').value:theme.accent;
  $('heading-color').value=color;
  $('heading-color-status').textContent=customHeadingColor?'当前使用自定义颜色':'当前跟随文章主题';
  $('title-size-value').textContent=$('title-size').value+'px';
  $('section-size-value').textContent=$('section-size').value+'px';
  const decoration=style=>({plain:'',line:`border-left:4px solid ${color};padding:0 0 0 12px;`,underline:`border-bottom:2px solid ${color};padding:0 0 10px;`,solid:`background:${color};color:#ffffff;padding:12px 16px;border-radius:5px;`,soft:`background:${theme.soft};padding:12px 16px;border-radius:5px;`,card:`background:${theme.soft};padding:20px 18px;border-radius:6px;`}[style]||'');
  return {
    h1:`font-size:${$('title-size').value}px;line-height:1.5;color:${color};margin:0 0 20px;font-weight:700;text-align:${$('title-align').value};${decoration($('title-style').value)}`,
    h2:`font-size:${$('section-size').value}px;line-height:1.5;color:${color};margin:32px 0 18px;font-weight:700;${decoration($('section-style').value)}`,
    h3:`font-size:18px;line-height:1.5;color:${color};margin:26px 0 14px;font-weight:600;${decoration($('subheading-style').value)}`
  };
}
function toast(message) { $('toast').textContent=message; $('toast').classList.add('visible'); clearTimeout(toastTimer); toastTimer=setTimeout(()=>$('toast').classList.remove('visible'),4000); }
// Rebuild from an allowlist instead of inserting article HTML into the live page.
// User attributes, embedded documents, event handlers and raw CSS are never retained.
function cleanHtml(html) {
  const doc = new DOMParser().parseFromString(html,'text/html');
  const allowed = new Set('P H1 H2 H3 H4 H5 H6 STRONG EM DEL BLOCKQUOTE UL OL LI PRE CODE TABLE THEAD TBODY TR TH TD A IMG HR BR'.split(' '));
  const blocked = new Set('SCRIPT STYLE IFRAME OBJECT EMBED SVG MATH FORM INPUT BUTTON TEXTAREA SELECT TEMPLATE VIDEO AUDIO LINK META'.split(' '));
  function walk(node) {
    if(node.nodeType===3) return document.createTextNode(node.textContent);
    const frag=document.createDocumentFragment();
    if(node.nodeType!==1 || blocked.has(node.tagName)) return frag;
    const out=allowed.has(node.tagName)?document.createElement(node.tagName.toLowerCase()):frag;
    if(node.tagName==='A' || node.tagName==='IMG') {
      const attr=node.tagName==='A'?'href':'src';
      const url=node.getAttribute(attr)||'';
      if(/^https?:\/\//i.test(url)) out.setAttribute(attr,url);
      if(node.tagName==='IMG') { out.setAttribute('alt',node.getAttribute('alt')||''); out.setAttribute('referrerpolicy','no-referrer'); }
    }
    if(node.tagName==='OL' && /^\d{1,6}$/.test(node.getAttribute('start')||'')) out.setAttribute('start',node.getAttribute('start'));
    for(const child of node.childNodes) out.append(walk(child));
    return out;
  }
  const result=document.createDocumentFragment();
  for(const child of doc.body.childNodes) result.append(walk(child));
  return result;
}
function render() {
  const source=$('source').value, theme=themes[activeTheme], size=Number($('size').value), spacing=$('spacing').value;
  $('size-value').textContent=size+'px';
  $('count').textContent=source.replace(/\s/g,'').length.toLocaleString()+' 字';
  const preview=$('preview');
  preview.replaceChildren(cleanHtml(marked.parse(source,{gfm:true,breaks:true})));
  preview.setAttribute('style',`font-family:-apple-system,BlinkMacSystemFont,'PingFang SC','Microsoft YaHei',sans-serif;font-size:${size}px;line-height:${spacing};color:#3e4549;overflow-wrap:anywhere;text-align:left;`);
  const styles={p:'margin:0 0 20px;',h1:`font-size:26px;line-height:1.5;color:#243c3e;margin:0 0 20px;font-weight:700;`,h2:`font-size:21px;line-height:1.5;color:${theme.accent};border-left:4px solid ${theme.accent};padding-left:12px;margin:32px 0 18px;font-weight:700;`,h3:`font-size:18px;color:${theme.accent};margin:26px 0 14px;`,h4:'font-size:17px;margin:24px 0 12px;',strong:`color:${theme.accent};font-weight:700;`,blockquote:`margin:22px 0;padding:16px 18px;background:${theme.soft};border-left:3px solid ${theme.accent};color:#657476;font-size:${size-1}px;`,ul:'padding-left:26px;margin:16px 0 22px;',ol:'padding-left:26px;margin:16px 0 22px;',li:'margin:8px 0;',pre:'padding:16px;background:#f4f6f7;border:1px solid #e8ecee;border-radius:5px;overflow-x:auto;white-space:pre;font-size:13px;line-height:1.7;',code:'font-family:Consolas,monospace;font-size:0.88em;background:#f1f4f5;padding:2px 4px;',table:'width:100%;border-collapse:collapse;font-size:14px;margin:22px 0;table-layout:fixed;',th:`padding:10px 8px;border:1px solid #dde6e7;text-align:left;background:${theme.soft};color:${theme.accent};`,td:'padding:10px 8px;border:1px solid #dde6e7;',a:`color:${theme.accent};text-decoration:underline;`,img:'display:block;max-width:100%;height:auto;margin:20px auto;',hr:'border:0;border-top:1px solid #e3e9e7;margin:30px 0;'};
  for(const [tag,style] of Object.entries(styles)) for(const el of preview.querySelectorAll(tag)) el.setAttribute('style',style);
  for(const [tag,style] of Object.entries(headingStyles(theme))) {
    for(const heading of preview.querySelectorAll(tag)) {
      heading.setAttribute('style',style);
      // Heading inline markup must remain readable, including white-on-color headings.
      for(const child of heading.querySelectorAll('strong,em,a,code,del')) {
        child.style.color='inherit';child.style.background='transparent';
      }
    }
  }
  for(const p of preview.querySelectorAll('blockquote p:last-child')) p.style.marginBottom='0';
  const byline=document.createElement('section');
  byline.dataset.component='byline';
  for(const [id,label] of [['authors','作者'],['editors','编辑']]) if($(id).value.trim()) {
    const row=document.createElement('p'); row.textContent=label+' | '+$(id).value.trim(); row.setAttribute('style','font-size:12px;line-height:1.8;color:#89938d;margin:0 0 4px;'); byline.append(row);
  }
  byline.style.marginBottom='24px';
  if(source.trim() && byline.childNodes.length) { const title=preview.querySelector('h1'); if(title) title.after(byline); else preview.prepend(byline); }
  document.querySelectorAll('[data-theme]').forEach(button=>{const selected=button.dataset.theme===activeTheme;button.classList.toggle('selected',selected);button.setAttribute('aria-pressed',String(selected));});
}
function save() {
  try { localStorage.setItem(storageKey,JSON.stringify({source:$('source').value,theme:activeTheme,size:$('size').value,spacing:$('spacing').value,authors:$('authors').value,editors:$('editors').value,headings:Object.fromEntries(Object.keys(headingDefaults).map(id=>[id,$(id).value])),headingColor:customHeadingColor?$('heading-color').value:null})); $('save-state').textContent='已保存到此浏览器'; }
  catch { $('save-state').textContent='本地保存不可用，请导出备份'; }
}
function change() { render();clearTimeout(timer);timer=setTimeout(save,300); }
function html() { return `<section style="max-width:100%;">${$('preview').outerHTML.replace('id="preview"','')}</section>`; }
function selectManual() { const range=document.createRange();range.selectNodeContents($('manual'));const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range); }
function fallback() { $('manual').innerHTML=html();$('fallback').showModal();selectManual(); }
$('copy').onclick=async()=>{
  if(!$('source').value.trim()) return toast('请先输入文章内容');
  const content=html();
  try {
    if(!navigator.clipboard?.write || !window.ClipboardItem) throw new Error('clipboard unavailable');
    await navigator.clipboard.write([new ClipboardItem({'text/html':new Blob([content],{type:'text/html'}),'text/plain':new Blob([$('preview').innerText],{type:'text/plain'})})]);
    toast('已复制带格式正文，请到公众号正文编辑区粘贴');
  } catch { fallback(); }
};
$('select-all').onclick=selectManual;$('close-dialog').onclick=()=>$('fallback').close();
$('source').addEventListener('input',change);
for(const id of ['size','spacing','authors','editors',...Object.keys(headingDefaults)]) $(id).addEventListener('input',change);
document.querySelectorAll('[data-theme]').forEach(button=>button.onclick=()=>{activeTheme=button.dataset.theme;change();});
$('heading-color').addEventListener('input',()=>{customHeadingColor=true;change();});
$('heading-color-reset').onclick=()=>{customHeadingColor=false;change();};
$('heading-reset').onclick=()=>{for(const [id,value] of Object.entries(headingDefaults))$(id).value=value;customHeadingColor=false;change();};
$('clear').onclick=()=>{if($('source').value && !confirm('清空当前文章？建议先导出备份。'))return;$('source').value='';change();};
$('sample').onclick=()=>{if($('source').value && !confirm('用示例替换当前文章？'))return;$('source').value=sample;change();};
$('import').onclick=()=>$('file').click();
$('file').onchange=async event=>{const file=event.target.files[0];if(!file)return;if(file.size>2*1024*1024){toast('请选择小于 2MB 的文章文件');event.target.value='';return;}if($('source').value && !confirm('用导入文件替换当前文章？')){event.target.value='';return;}try{$('source').value=await file.text();change();toast('文章已导入');}catch{toast('文件读取失败，请重试');}event.target.value='';};
$('download').onclick=()=>{if(!$('source').value.trim())return toast('请先输入文章内容');const blob=new Blob(['<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>排版文章</title></head><body>'+html()+'</body></html>'],{type:'text/html;charset=utf-8'});const url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download='公众号排版.html';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
try {
  const saved=JSON.parse(localStorage.getItem(storageKey)||'null');
  if(saved && typeof saved.source==='string') { $('source').value=saved.source;activeTheme=Object.hasOwn(themes,saved.theme)?saved.theme:'cyan';for(const id of ['authors','editors'])if(typeof saved[id]==='string')$(id).value=saved[id];if(Number(saved.size)>=14 && Number(saved.size)<=20)$('size').value=saved.size;if(['1.6','1.8','2'].includes(saved.spacing))$('spacing').value=saved.spacing; }
  else $('source').value=sample;
  if(saved && typeof saved==='object') {
    for(const id of Object.keys(headingDefaults)) {
      const value=saved.headings?.[id];
      if(typeof value!=='string')continue;
      const input=$(id);
      if(input.tagName==='SELECT' && [...input.options].some(option=>option.value===value))input.value=value;
      else if(input.type==='range' && Number(value)>=Number(input.min) && Number(value)<=Number(input.max))input.value=value;
    }
    if(typeof saved.headingColor==='string' && /^#[0-9a-f]{6}$/i.test(saved.headingColor)) {$('heading-color').value=saved.headingColor;customHeadingColor=true;}
  }
} catch { $('source').value=sample; }
render();
