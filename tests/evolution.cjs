// Isolated DOM-contract tests for the new browser-side modules. No external dependencies.
// A real browser smoke test remains a separate requirement.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..');
class Element {
 constructor(tag='div'){this.tagName=tag.toUpperCase();this.children=[];this.attrs={};this.dataset={};this.listeners={};this.style={props:{},setProperty(k,v){this.props[k]=v}};this.value='';this._text='';this.hidden=false;this.selected=false}
 get textContent(){return this._text+this.children.map(e=>e.textContent).join('')}
 set textContent(v){this._text=String(v);this.children=[]}
 append(...nodes){for(const n of nodes){this.children.push(typeof n==='string'?new Element('text'):n);if(n.tagName==='OPTION'&&(this.value===''||n.selected))this.value=n.value||n.textContent}}
 replaceChildren(...nodes){this._text='';this.children=[];this.append(...nodes)}
 setAttribute(k,v){this.attrs[k]=String(v)}
 getAttribute(k){return this.attrs[k]}
 addEventListener(k,f){(this.listeners[k]??=[]).push(f)}
 emit(k,over={}){for(const f of this.listeners[k]||[])f({target:this,preventDefault(){},...over})}
 click(){this.emit('click')}
 focus(){this.focused=true}
 reset(){}
 querySelectorAll(s){const all=this.children.flatMap(c=>[c,...c.querySelectorAll(s)]);return all.filter(e=>s==='button'?e.tagName==='BUTTON':false)}
 querySelector(s){return this.querySelectorAll(s)[0]}
}
const make=(names)=>Object.fromEntries(names.map(id=>[id,new Element()]));
const execute=(file,ctx)=>vm.runInContext(fs.readFileSync(path.join(root,'assets',file),'utf8'),ctx);
function env(ids){const doc={getElementById:id=>ids[id],createElement:tag=>new Element(tag),createTextNode:t=>{const e=new Element('text');e.textContent=t;return e}};return vm.createContext({document:doc,window:{},URL:{createObjectURL:()=> 'blob:example',revokeObjectURL(){}},Blob,setTimeout:()=>{},console,Math})}
const emotion=make(['emotion-grid','emotion-result','emotion-filters','emotion-colors','emotion-color-note','emotion-count','random-emotion','reset-emotion','emotion-custom-color']);
const ec=env(emotion);execute('emotion-data.js',ec);execute('emotions.js',ec);
assert.equal(emotion['emotion-grid'].children.length,22);assert.equal(emotion['emotion-colors'].children.length,12);
emotion['emotion-grid'].children[0].click();assert.match(emotion['emotion-result'].textContent,/Alegria/);
emotion['emotion-custom-color'].value='#ff00ff';emotion['emotion-custom-color'].emit('input');assert.match(emotion['emotion-result'].textContent,/Personalizada/);assert.equal(emotion['emotion-result'].children[0].style.props['--flower-color'],'#ff00ff');
emotion['reset-emotion'].click();assert.match(emotion['emotion-result'].textContent,/Toda emoção/);assert.equal(emotion['emotion-custom-color'].value,'#a88abc');
emotion['emotion-filters'].children[1].click();assert(emotion['emotion-grid'].children.length<22);emotion['random-emotion'].click();assert.doesNotMatch(emotion['emotion-result'].textContent,/Toda emoção merece um lugar/);
execute('lili-stories.js',ec);assert.equal(ec.window.ALICE_LILI_STORIES.length,4);assert(ec.window.ALICE_LILI_STORIES.every(s=>s.title&&s.text&&s.question&&s.label));
const plan=make(['plan-form','plan-rows','plan-status','plan-title','plan-date','plan-channel','plan-export']);
const pc=env(plan);execute('planning.js',pc);assert.match(plan['plan-rows'].textContent,/Nenhuma pauta/);for(const [title,date] of [['Pauta posterior','2027-02-01'],['Pauta inicial','2027-01-01']]){plan['plan-title'].value=title;plan['plan-date'].value=date;plan['plan-channel'].value='Site';plan['plan-form'].emit('submit')}
assert.equal(plan['plan-rows'].children.length,2);assert.match(plan['plan-rows'].children[0].textContent,/01\/01\/2027.*Pauta inicial/);const row=plan['plan-rows'].children[0];row.children[3].children[0].value='Em revisão';row.children[3].children[0].emit('change');assert.match(plan['plan-status'].textContent,/Etapa/);plan['plan-export'].click();assert.match(plan['plan-status'].textContent,/exportado/);row.children[4].children[0].click();assert.equal(plan['plan-rows'].children.length,1);
const social=make(['canvas','format','palette','template','headline','message','footer','contact-footer','preview-dimensions','caption','copy-caption','refresh-caption','download','studio-status']);
const ctx2d={font:'16px Arial',measureText:t=>({width:String(t).length*(parseFloat(ctx2d.font)||16)*.5}),createLinearGradient:()=>({addColorStop(){}})};
for(const k of ['save','restore','translate','rotate','beginPath','ellipse','arc','fill','moveTo','lineTo','closePath','clip','fillRect','stroke','strokeRect','fillText'])ctx2d[k]=()=>{};
social.canvas.getContext=()=>ctx2d;social.canvas.toBlob=fn=>fn(new Blob(['png-test']));social.format.value='1080x1350';social.palette.value='sage';social.template.value='brand';social.headline.value='Pequenos passos.';social.message.value='Descobertas';social.footer.value='CRP 01/29578';social['contact-footer'].value='none';
const sc=env(social);execute('social.js',sc);assert.equal(social.canvas.width,1080);
for(const format of ['1080x1350','1080x1080','1080x1920','1920x1080','1240x1754','1200x628','1080x566','1080x1920-whatsapp','1200x1200']){social.format.value=format;social.format.emit('input');assert.deepEqual([social.canvas.width,social.canvas.height],format.match(/^(\d+)x(\d+)/).slice(1).map(Number))}
for(const t of ['brand','family','emotion','welcome','school','routine','play','listen','confidence','adapt','library','care','emotion-week','kindness','school-year','parent-dialogue','family-reading','professional']){social.template.value=t;social.template.emit('change');assert(social.headline.value);assert(social.message.value)}
social['contact-footer'].value='both';social['contact-footer'].emit('input');social['refresh-caption'].click();assert.match(social.caption.value,/Dra. Alice/);social.download.click();assert.match(social['studio-status'].textContent,/PNG gerado/);
console.log('OK: contratos de interação — 22 emoções, 12 cores + seletor livre, filtros, reset, 4 histórias, calendário (ordem/etapa/remoção/exportação), 18 modelos e 9 formatos do estúdio.');
