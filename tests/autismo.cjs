const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),html=fs.readFileSync(path.join(root,'autismo.html'),'utf8');
class El {
 constructor(tag='div'){this.tag=tag;this.children=[];this.attrs={};this.dataset={};this.listeners={};this.value='';this._text='';this.hidden=false;this.disabled=false;const classes=new Set();this.classList={add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle(k,v){let on=v===undefined?!classes.has(k):v;on?classes.add(k):classes.delete(k);return on}}}
 set textContent(v){this._text=String(v);this.children=[]} get textContent(){return this._text+this.children.map(c=>c.textContent).join('')}
 append(...nodes){this.children.push(...nodes);if(this.tag==='select'&&!this.value&&nodes[0])this.value=nodes[0].value}
 replaceChildren(...nodes){this._text='';this.children=[];this.append(...nodes)}
 setAttribute(k,v){this.attrs[k]=String(v)}getAttribute(k){return this.attrs[k]}
 addEventListener(k,f){(this.listeners[k]??=[]).push(f)}emit(k){for(const f of this.listeners[k]||[])f({target:this})}
 click(){if(!this.disabled)this.emit('click')}focus(){}
 querySelectorAll(s){return this.children.flatMap(c=>[c,...c.querySelectorAll(s)]).filter(e=>e.tag===s)}
 querySelector(s){const b=this.querySelectorAll('button');return s.includes('nth-child')?b[1]:b[0]}
}
const ids=Object.fromEntries([...html.matchAll(/\bid="(tea-[^"]+)"/g)].map(m=>[m[1],new El()]));
const $=id=>ids['tea-'+id];$('story-select').tag='select';
for(const key of ['soft','minimal','rest']){let b=new El('button');b.dataset.scene=key;b.setAttribute('aria-pressed','false');$('scene-options').append(b)}
const body=new El('body'),doc={body,getElementById:id=>ids[id],createElement:t=>new El(t),createTextNode:t=>{let e=new El('text');e.textContent=t;return e}};
let printCount=0,afterPrint;const win={print:()=>printCount++,addEventListener:(name,f)=>{if(name==='afterprint')afterPrint=f}};
vm.runInNewContext(fs.readFileSync(path.join(root,'assets','autismo.js'),'utf8'),{document:doc,window:win});
assert.equal($('communication').children.length,8);$('communication').children[2].click();assert.match($('message').textContent,/Quero uma pausa/);$('clear-comms').click();assert.match($('message').textContent,/Escolha/);
$('print-comms').click();assert.equal(printCount,1);assert.match($('print-sheet').textContent,/Meu jeito de dizer/);afterPrint();assert.equal($('print-sheet').hidden,true);
assert.equal($('routine-options').children.length,8);[0,3,6].forEach(i=>$('routine-options').children[i].click());assert.equal($('routine-list').children.length,3);$('routine-list').children[1].children[1].children[0].click();assert.match($('routine-list').children[0].textContent,/Escola/);$('routine-list').children[1].children[1].children[2].click();assert.equal($('routine-list').children.length,2);$('print-routine').click();assert.equal(printCount,2);assert.match($('print-sheet').textContent,/1. Escola/);afterPrint();$('clear-routine').click();assert($('print-routine').disabled);
$('scene-options').children[0].click();assert($('scene').classList.contains('soft'));$('scene-options').children[0].click();assert(!$('scene').classList.contains('soft'));
assert.equal($('story-select').children.length,4);$('story-select').value='2';$('story-select').emit('change');assert.match($('story-step').textContent,/brincando/);$('story-next').click();assert.match($('story-progress').textContent,/Etapa 2/);$('story-prev').click();assert.match($('story-progress').textContent,/Etapa 1/);
assert.equal($('support-options').children.length,8);$('support-options').children[1].click();assert.match($('support-summary').textContent,/explicação/);$('print-support').click();assert.equal(printCount,3);afterPrint();$('clear-support').click();assert($('print-support').disabled);
assert.equal($('play-options').children.length,4);$('play-options').children[1].click();assert.equal($('play-title').textContent,'Construir');$('simple').click();assert(body.classList.contains('tea-simple'));$('simple').click();assert(!body.classList.contains('tea-simple'));
assert(fs.readFileSync(path.join(root,'index.html'),'utf8').includes('id="autismo"'));
console.log('OK: autismo — 6 estações, 3 materiais imprimíveis, reset, reordenação, escolhas, modo tranquilo e integração na home.');
