'use strict';
(()=>{
const $=id=>document.getElementById(id),stage=$('park-stage'),board=$('park-board'),status=$('park-status'),next=$('park-next'),cards=$('park-cards'),ageBox=$('park-age');
const games={
 colors:{title:'Borboletas e formas',icon:'🦋',desc:'Encontre as formas iguais.',type:'quiz',rounds:[
 ['Encontre a forma igual à da borboleta.','🦋  ●',['● Círculo','▲ Triângulo','■ Quadrado'],0],
 ['Qual forma combina com esta flor?','🌸  ▲',['■ Quadrado','▲ Triângulo','● Círculo'],1],
 ['A abelhinha encontrou um quadrado. Qual é ele?','🐝  ■',['● Círculo','▲ Triângulo','■ Quadrado'],2]]},
 count:{title:'Cestinha de frutas',icon:'🍓',desc:'Conte as frutas com a Lili.',type:'quiz',rounds:[
 ['Quantos morangos estão na cesta?','🍓 🍓 🍓',['2','3','4'],1],
 ['Quantas maçãs você encontrou?','🍎 🍎',['1','2','3'],1],
 ['Quantas peras vão para a cesta?','🍐 🍐 🍐 🍐',['4','3','5'],0]]},
 odd:{title:'Quem veio passear?',icon:'🐞',desc:'Descubra o desenho diferente.',type:'quiz',rounds:[
 ['Qual desenho é diferente dos outros?','🌷 🌷 🐞 🌷',['🌷 Tulipa','🐞 Joaninha'],1],
 ['Qual desenho é diferente dos outros?','☀️ ☁️ ☀️ ☀️',['☀️ Sol','☁️ Nuvem'],1],
 ['Qual desenho é diferente dos outros?','🍏 🍏 🍏 🍌',['🍌 Banana','🍏 Maçã'],0]]},
 pattern:{title:'Trilha dos padrões',icon:'🌈',desc:'Complete sequências de formas e símbolos.',type:'quiz',rounds:[
 ['Qual símbolo continua a sequência?','🌸 🍃 🌸 🍃 ?',['🌸 Flor','🍃 Folha','🐝 Abelha'],0],
 ['Qual símbolo vem depois?','● ● ▲ ● ● ▲ ?',['▲ Triângulo','● Círculo','■ Quadrado'],1],
 ['Qual é o próximo desenho?','☀️ 🌧️ 🌈 ☀️ 🌧️ ?',['☀️ Sol','🌧️ Chuva','🌈 Arco-íris'],2]]},
 memory:{title:'Memória da floresta',icon:'🦉',desc:'Vire as cartas e encontre quatro pares.',type:'memory'},
 words:{title:'Palavras do bosque',icon:'🔤',desc:'Escolha as letras que completam as palavras.',type:'quiz',rounds:[
 ['Qual letra completa a palavra?','F L _ R',['A','O','U'],1],
 ['Qual sílaba falta?','BORBO _ TA',['LE','RA','FI'],0],
 ['Qual palavra rima com “jardim”?','JARDIM',['flor','capim','folha'],1]]},
 logic:{title:'Enigmas da Lili',icon:'🔎',desc:'Resolva pequenos desafios de raciocínio.',type:'quiz',rounds:[
 ['Lili tem 6 sementes e divide igualmente entre 3 vasos. Quantas coloca em cada vaso?','🌱 🌱 🌱 🌱 🌱 🌱',['1','3','2'],2],
 ['A abelha chegou antes da borboleta. A joaninha chegou depois da borboleta. Quem chegou primeiro?','🐝 🦋 🐞',['Abelha','Borboleta','Joaninha'],0],
 ['Qual número completa a sequência que aumenta de 3 em 3?','3 · 6 · 9 · ?',['10','11','12'],2]]},
 maze:{title:'Labirinto encantado',icon:'🧭',desc:'Encontre um caminho até a flor, sem pressa.',type:'maze'},
 story:{title:'História de muitas escolhas',icon:'📖',desc:'Crie uma aventura com escolhas e finais diferentes.',type:'story'}
};
const ages={small:['colors','count','odd'],middle:['pattern','memory','words'],older:['logic','maze','story']};
const feelings=['Vamos experimentar de outro jeito? Você pode tentar outra opção.','Boa descoberta!','Encontre outra aventura quando quiser.'];
let currentAge='small',key=null,round=0,done=false,selection=[],uncovered=[],matched=[],memoryLock=false,memoryGeneration=0,position=0,storyChoices=[];
const setStatus=t=>{status.textContent=t};
function make(tag,text,cls){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e}
function button(text,fn,cls='park-choice'){const e=make('button',text,cls);e.type='button';e.addEventListener('click',fn);return e}
function setNext(visible,label='Continuar'){next.hidden=!visible;next.textContent=label}
function clear(){memoryGeneration++;memoryLock=false;board.replaceChildren();setNext(false);setStatus('');}
function showCards(){cards.replaceChildren();for(const id of ages[currentAge]){const g=games[id];const b=button('',()=>start(id),'park-card');const icon=make('span',g.icon,'park-icon');icon.setAttribute('aria-hidden','true');b.append(icon,make('strong',g.title),make('small',g.desc));cards.append(b)}}
function close(){clear();stage.hidden=true;key=null;cards.querySelector('button')?.focus()}
function start(id){key=id;round=0;done=false;selection=[];uncovered=[];matched=[];position=0;storyChoices=[];clear();stage.hidden=false;$('park-label').textContent=ages[currentAge]===ages.small?'AVENTURA · 3 A 5 ANOS':ages[currentAge]===ages.middle?'AVENTURA · 6 A 8 ANOS':'AVENTURA · 9 A 12 ANOS';$('park-title').textContent=games[id].title;render();stage.focus({preventScroll:true});stage.scrollIntoView({block:'start',behavior:'instant'})}
function finish(text){done=true;clear();board.append(make('div','🌟','park-illustration'),make('h3','Que descoberta bonita!'),make('p',text));$('park-help').textContent='Você chegou até o final. Pode descansar ou escolher uma nova aventura.';setStatus(feelings[2]);setNext(true,'Voltar aos jogos')}
function render(){if(!key)return;clear();const type=games[key].type;if(type==='quiz')renderQuiz();if(type==='memory')renderMemory();if(type==='maze')renderMaze();if(type==='story')renderStory()}
function renderQuiz(){let r=games[key].rounds[round];$('park-help').textContent='Desafio '+(round+1)+' de '+games[key].rounds.length+' · '+r[0];board.append(make('div',r[1],'park-illustration'));const options=make('div',undefined,'park-options');r[2].forEach((text,i)=>{let b=button(text,()=>{if(i!==r[3]){setStatus(feelings[0]);return}for(const p of options.querySelectorAll('button'))p.disabled=true;b.setAttribute('aria-pressed','true');setStatus(feelings[1]);setNext(true,round===games[key].rounds.length-1?'Concluir aventura':'Próxima descoberta');next.focus()});b.setAttribute('aria-pressed','false');options.append(b)});board.append(options)}
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function renderMemory(){if(!selection.length)selection=shuffle(['🦉 Coruja','🐝 Abelha','🌿 Folha','🌼 Flor'].flatMap(x=>[x,x]));$('park-help').textContent='Escolha duas cartas. Quando forem iguais, elas ficarão abertas. Não há limite de tentativas.';const grid=make('div',undefined,'park-memory-grid');function update(){grid.replaceChildren();selection.forEach((v,i)=>{let isOpen=matched.includes(i)||uncovered.includes(i),b=button(isOpen?v.split(' ')[0]:'?',()=>reveal(i),'park-memory');b.setAttribute('aria-label',isOpen?v:'Carta '+(i+1)+' fechada');b.setAttribute('aria-pressed',String(isOpen));if(matched.includes(i)){b.classList.add('matched');b.disabled=true}grid.append(b)})}
function reveal(i){if(memoryLock||matched.includes(i)||uncovered.includes(i))return;uncovered.push(i);update();grid.children[i]?.focus();if(uncovered.length<2){setStatus('Agora escolha outra carta.');return}if(selection[uncovered[0]]===selection[uncovered[1]]){matched.push(...uncovered);uncovered=[];update();if(matched.length===selection.length){finish('Você encontrou todos os pares da floresta!');next.focus();return}setStatus('Um par encontrado! Explore mais cartas quando quiser.');grid.querySelector('button:not(:disabled)')?.focus()}else{setStatus('São desenhos diferentes. Observe e depois tente novamente.');memoryLock=true;const generation=memoryGeneration;setNext(true,'Virar as cartas de novo');next.focus();next.dataset.memory=String(generation)}}
board.append(grid);update();setStatus('Escolha uma carta para começar.')}
const maze=[0,0,1,0,0,1,0,1,0,1,0,0,0,0,1,0,1,1,0,0,0,0,1,1,0];
function renderMaze(){$('park-help').textContent='Leve a borboleta até a flor. Use os botões de direção. O caminho bloqueado é um arbusto.';const grid=make('div',undefined,'park-maze');grid.setAttribute('role','img');function draw(){grid.replaceChildren();maze.forEach((v,i)=>{const el=make('span',i===position?'🦋':i===24?'🌷':v?'🌳':'·','park-maze-cell'+(v?' wall':'')+(i===position?' player':''));el.setAttribute('aria-hidden','true');grid.append(el)});const available=[];for(const [label,delta] of [['cima',-5],['esquerda',-1],['baixo',5],['direita',1]])if(canMove(delta))available.push(label);grid.setAttribute('aria-label','Borboleta na linha '+(Math.floor(position/5)+1)+', coluna '+(position%5+1)+'. Flor na linha 5, coluna 5. Caminhos livres: '+available.join(', '));}
function canMove(delta){const target=position+delta;return target>=0&&target<25&&!(delta===1&&position%5===4)&&!(delta===-1&&position%5===0)&&!maze[target]}
function move(delta){if(done)return;if(!canMove(delta)){setStatus('Há um arbusto por aqui. Experimente outra direção.');return}position+=delta;draw();if(position===24){finish('A borboleta encontrou a flor!');next.focus();return}setStatus('Você está na linha '+(Math.floor(position/5)+1)+', coluna '+(position%5+1)+'.')}
const controls=make('div',undefined,'park-controls');[['↑',-5,'Cima'],['←',-1,'Esquerda'],['↓',5,'Baixo'],['→',1,'Direita']].forEach(([s,d,label])=>{const b=button(s,()=>move(d),'park-move');b.setAttribute('aria-label',label);controls.append(b)});board.append(grid,controls);draw();setStatus('Escolha uma direção.')}
const story=[
 ['Lili encontrou uma pequena porta no bosque. O que havia do outro lado?','🚪',['Um jardim de estrelas','Uma biblioteca de nuvens','Uma lagoa de flores']],
 ['Quem apareceu para explorar o lugar com Lili?','🌿',['Uma coruja curiosa','Uma tartaruga inventora','Uma borboleta viajante']],
 ['O lugar precisava de uma ideia nova. O que os amigos fizeram?','✨',['Construíram uma ponte de folhas','Criaram um mapa de descobertas','Inventaram uma história para contar em casa']]
];
function renderStory(){const r=story[round];$('park-help').textContent='Capítulo '+(round+1)+' de '+story.length+' · '+r[0];board.append(make('div',r[1],'park-illustration'));const opts=make('div',undefined,'park-options');r[2].forEach(v=>{const b=button(v,()=>{storyChoices[round]=v;for(const p of opts.querySelectorAll('button'))p.setAttribute('aria-pressed',String(p===b));setStatus('Essa foi a sua escolha. Pode mudar de ideia antes de continuar.');setNext(true,round===story.length-1?'Ler minha história':'Próximo capítulo');next.focus()});b.setAttribute('aria-pressed','false');opts.append(b)});board.append(opts)}
next.addEventListener('click',()=>{if(done){close();return}if(!key)return;const type=games[key].type;if(type==='memory'){if(!memoryLock)return;uncovered=[];memoryLock=false;renderMemoryAfter();return}if(type==='quiz'){round++;if(round>=games[key].rounds.length){finish('Você explorou todos os desafios desta aventura.');next.focus()}else{render();board.querySelector('button')?.focus()}}else if(type==='story'){round++;if(round>=story.length){finish('Lili encontrou '+storyChoices[0].toLocaleLowerCase('pt-BR')+'. Por lá conheceu '+storyChoices[1].toLocaleLowerCase('pt-BR')+'. Juntos, '+storyChoices[2].toLocaleLowerCase('pt-BR')+'. Foi uma aventura do seu jeito!');next.focus()}else{render();board.querySelector('button')?.focus()}}});
function renderMemoryAfter(){clear();renderMemory();board.querySelector('button:not(:disabled)')?.focus()}
$('park-reset').addEventListener('click',()=>{if(key)start(key)});$('park-close').addEventListener('click',close);
for(const b of ageBox.querySelectorAll('button'))b.addEventListener('click',()=>{if(b.dataset.age===currentAge)return;currentAge=b.dataset.age;for(const x of ageBox.querySelectorAll('button'))x.setAttribute('aria-pressed',String(x===b));if(key)close();showCards();b.focus()});
showCards();
})();