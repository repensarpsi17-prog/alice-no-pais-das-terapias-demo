'use strict';
(()=>{
 const $=id=>document.getElementById(id);
 const nav=$('nav'),toggle=document.querySelector('.mobile-toggle');
 if(nav&&toggle){toggle.addEventListener('click',()=>toggle.setAttribute('aria-expanded',String(nav.classList.toggle('open'))));nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');toggle.setAttribute('aria-expanded','false')}))}
 const spots=[...document.querySelectorAll('[data-garden-spot]')],panels=[...document.querySelectorAll('[data-garden-panel]')];
 const messages={flowers:'Flores mágicas',stories:'Porta das histórias',faces:'Teatro de expressões',art:'Ateliê mágico'};
 const selectSpot=(key)=>{
   spots.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.gardenSpot===key)));
   panels.forEach(p=>{p.hidden=p.dataset.gardenPanel!==key});
   $('garden-visited').textContent='Você escolheu: '+messages[key]+'. Explore no seu ritmo.';
 };
 spots.forEach(b=>b.addEventListener('click',()=>{
   selectSpot(b.dataset.gardenSpot);
   // Keep the destination in view without forcing animated scroll.
   $('garden-activity').scrollIntoView({block:'nearest',behavior:'instant'});
 }));
 let motionPaused=false;const motion=$('garden-motion');
 motion.addEventListener('click',()=>{motionPaused=!motionPaused;document.documentElement.classList.toggle('garden-motion-off',motionPaused);motion.setAttribute('aria-pressed',String(motionPaused));motion.textContent=motionPaused?'Permitir movimentos':'Pausar movimentos'});
 const palette=[['Rosa','#d17b9c'],['Lavanda','#8f73b4'],['Azul','#5f97c0'],['Verde','#70a282'],['Amarelo','#e4b755'],['Coral','#d98264'],['Marrom','#866447'],['Roxo','#644685']];
 let flowerColor='#8f73b4',artColor='#8f73b4';
 function create(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e}
 function makePalette(target,input,get,set){
   const host=$(target),custom=$(input);
   function refresh(){host.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.color===get())));}
   palette.forEach(([name,color])=>{
     const b=create('button','garden-color');b.type='button';b.dataset.color=color;b.setAttribute('aria-label',name);
     const swatch=create('i');swatch.style.setProperty('--chip',color);swatch.setAttribute('aria-hidden','true');b.append(swatch,create('span','',name));b.addEventListener('click',()=>{set(color);custom.value=color;refresh()});host.append(b)
   });
   custom.addEventListener('input',()=>{set(custom.value);refresh()});refresh()
 }
 makePalette('flower-palette','flower-custom',()=>flowerColor,c=>flowerColor=c);
 makePalette('art-palette','art-custom',()=>artColor,c=>artColor=c);
 const patch=$('flower-patch');
 const flowerButtons=Array.from({length:6},(_,i)=>{
   const b=create('button','flower-seed');b.type='button';b.setAttribute('aria-label','Fazer florescer a semente '+(i+1));
   const bloom=create('span','bloom');bloom.setAttribute('aria-hidden','true');
   for(let j=0;j<6;j++){const petal=create('i');petal.style.setProperty('--petal',j);bloom.append(petal)}
   bloom.append(create('b'));b.append(bloom,create('small','','Semente '+(i+1)));
   b.addEventListener('click',()=>{b.style.setProperty('--bloom',flowerColor);b.classList.add('bloomed');b.setAttribute('aria-label','Mudar a cor da flor '+(i+1));b.querySelector('small').textContent='Flor '+(i+1);$('flower-message').textContent='A flor '+(i+1)+' ganhou a sua cor. Você pode mudar de ideia quantas vezes quiser.'});
   patch.append(b);return b;
 });
 $('flower-reset').addEventListener('click',()=>{flowerButtons.forEach((b,i)=>{b.classList.remove('bloomed');b.style.removeProperty('--bloom');b.querySelector('small').textContent='Semente '+(i+1);b.setAttribute('aria-label','Fazer florescer a semente '+(i+1))});$('flower-message').textContent='As sementes esperam seu toque.'});
 const companions={rabbit:'o coelho observador',butterfly:'a borboleta curiosa',turtle:'a tartaruga de chapéu'},places={garden:'um jardim cheio de flores de papel',bridge:'uma ponte feita de folhas',library:'uma biblioteca secreta entre as árvores'},discoveries={
   seed:['A semente brilhante','uma pequena semente que parecia guardar a luz do sol','inventar um lugar onde ela pudesse crescer'],
   letter:['A carta sem palavras','uma carta desenhada apenas com formas e cores','inventar o que a carta poderia contar'],
   star:['A estrela de papel','uma estrela de papel que tinha perdido um pedacinho','imaginar um novo desenho para completá-la']
 };
 function buildStory(){const c=companions[$('story-companion').value],p=places[$('story-place').value],d=discoveries[$('story-discovery').value];$('story-title').textContent=d[0];$('story-text').textContent='Certa manhã, Lili encontrou '+c+' perto de '+p+'. Os dois descobriram '+d[1]+'. Eles tiveram uma ideia: '+d[2]+'. Cada amigo imaginou uma possibilidade diferente e decidiram experimentar juntos.';$('story-question').textContent='E agora? O que você inventaria para continuar essa aventura?';}
 $('story-create').addEventListener('click',buildStory);
 $('story-surprise').addEventListener('click',()=>{['story-companion','story-place','story-discovery'].forEach(id=>{const s=$(id);s.selectedIndex=(s.selectedIndex+1+Math.floor(Math.random()*(s.options.length-1)))%s.options.length});buildStory()});
 const expressions=[
  ['smile','Sorriso','Um sorriso','Um personagem pode sorrir quando acha uma brincadeira divertida.'],
  ['sad','Tristeza','Um rostinho triste','Um personagem pode precisar de companhia ou de algum tempo sozinho.'],
  ['surprise','Surpresa','Uma surpresa','Um personagem pode fazer uma expressão diferente ao encontrar algo inesperado.'],
  ['calm','Calma','Um momento tranquilo','Um personagem pode fechar os olhos e imaginar um lugar que gosta.'],
  ['curious','Curiosidade','Um olhar curioso','Um personagem pode levantar a sobrancelha enquanto inventa uma pergunta.'],
  ['frustrated','Frustração','Um momento de frustração','Um personagem pode fazer uma pausa ou pedir ajuda quando uma ideia não funciona.']
 ];
 const expressionHost=$('expression-list');
 expressions.forEach(([key,label,title,description])=>{const b=create('button','',label);b.type='button';b.dataset.expression=key;b.setAttribute('aria-pressed',String(key==='smile'));b.addEventListener('click',()=>{expressionHost.querySelectorAll('button').forEach(n=>n.setAttribute('aria-pressed',String(n===b)));document.querySelector('.expression-face').dataset.expression=key;$('expression-title').textContent=title;$('expression-text').textContent=description});expressionHost.append(b)});
 const canvas=$('magic-canvas'),ctx=canvas.getContext('2d');
 const undo=$('art-undo'),clear=$('art-clear'),center=$('art-center'),confirm=$('art-clear-confirm'),status=$('art-status');
 if(!ctx){status.textContent='O desenho não está disponível neste navegador.';document.querySelectorAll('.magic-toolbox button,.magic-workspace button').forEach(b=>b.disabled=true);return}
 const backgrounds={ivory:'#fffaf0',sky:'#e4f0f4',garden:'#e6eedb',pink:'#f8e8e7'};
 let tool='brush',commands=[],active=null,pointerId=null,centerIndex=0;
 const limit=400;
 function sync(){undo.disabled=commands.length===0;clear.disabled=commands.length===0;center.disabled=tool==='brush';}
 function hideConfirm(){confirm.hidden=true}
 function stamp(command){
  const {type,x,y,size,color}=command,r=size;ctx.save();ctx.translate(x,y);ctx.fillStyle=color;ctx.strokeStyle=color;ctx.lineCap='round';ctx.lineJoin='round';
  if(type==='flower'){
    for(let i=0;i<6;i++){ctx.save();ctx.rotate(i*Math.PI/3);ctx.beginPath();ctx.ellipse(0,-r*.67,r*.48,r*.75,0,0,Math.PI*2);ctx.fill();ctx.restore()}
    ctx.fillStyle='#edc664';ctx.beginPath();ctx.arc(0,0,r*.42,0,Math.PI*2);ctx.fill()
  }else if(type==='butterfly'){
    for(const side of [-1,1]){ctx.beginPath();ctx.ellipse(side*r*.60,-r*.43,r*.65,r*.40,side*.65,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.ellipse(side*r*.55,r*.42,r*.48,r*.30,-side*.45,0,Math.PI*2);ctx.fill()}
    ctx.strokeStyle='#655c46';ctx.lineWidth=Math.max(3,r*.12);ctx.beginPath();ctx.moveTo(0,-r*.65);ctx.lineTo(0,r*.68);ctx.stroke();ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,-r*.6);ctx.lineTo(-r*.26,-r*.95);ctx.moveTo(0,-r*.6);ctx.lineTo(r*.26,-r*.95);ctx.stroke()
  }else if(type==='star'){
    ctx.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rad=i%2?r*.45:r;const px=Math.cos(a)*rad,py=Math.sin(a)*rad;i?ctx.lineTo(px,py):ctx.moveTo(px,py)}ctx.closePath();ctx.fill()
  }else if(type==='heart'){
    ctx.beginPath();ctx.moveTo(0,r*.92);ctx.bezierCurveTo(-r*1.35,-r*.15,-r*.86,-r*1.05,0,-r*.28);ctx.bezierCurveTo(r*.86,-r*1.05,r*1.35,-r*.15,0,r*.92);ctx.fill()
  }else if(type==='leaf'){
    ctx.rotate(-.55);ctx.beginPath();ctx.ellipse(0,0,r*.55,r*1.12,0,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#ffffffa0';ctx.lineWidth=Math.max(2,r*.07);ctx.beginPath();ctx.moveTo(0,-r*.76);ctx.lineTo(0,r*.83);ctx.stroke()
  }
  ctx.restore()
 }
 function drawCommand(command){
   if(command.type!=='brush'){stamp(command);return}
   const pts=command.points;if(!pts.length)return;
   ctx.strokeStyle=command.color;ctx.fillStyle=command.color;ctx.lineWidth=command.size*.47;ctx.lineCap='round';ctx.lineJoin='round';
   if(pts.length===1){ctx.beginPath();ctx.arc(pts[0].x,pts[0].y,ctx.lineWidth/2,0,Math.PI*2);ctx.fill();return}
   ctx.beginPath();ctx.moveTo(pts[0].x,pts[0].y);pts.slice(1).forEach(p=>ctx.lineTo(p.x,p.y));ctx.stroke()
 }
 function redraw(){ctx.fillStyle=backgrounds[$('art-background').value]||backgrounds.ivory;ctx.fillRect(0,0,canvas.width,canvas.height);commands.forEach(drawCommand);if(active)drawCommand(active);sync()}
 function commit(command){if(commands.length>=limit){status.textContent='Seu papel já tem muitos traços. Baixe sua criação ou limpe o papel para continuar.';return false}commands.push(command);hideConfirm();return true}
 function point(e){const r=canvas.getBoundingClientRect();return {x:Math.min(canvas.width,Math.max(0,(e.clientX-r.left)*canvas.width/r.width)),y:Math.min(canvas.height,Math.max(0,(e.clientY-r.top)*canvas.height/r.height))}}
 const size=()=>Number($('art-size').value);
 canvas.addEventListener('pointerdown',e=>{
   if(pointerId!==null||e.button!==0)return;e.preventDefault();const p=point(e);
   if(commands.length>=limit){status.textContent='Baixe ou limpe sua criação para continuar.';return}
   if(tool==='brush'){pointerId=e.pointerId;canvas.setPointerCapture(e.pointerId);active={type:'brush',points:[p],color:artColor,size:size()};redraw()}
   else{if(commit({type:tool,...p,color:artColor,size:size()}))status.textContent='Uma nova forma ganhou espaço no seu jardim.';redraw()}
 });
 canvas.addEventListener('pointermove',e=>{if(pointerId!==e.pointerId||!active)return;e.preventDefault();if(active.points.length<1600){active.points.push(point(e));redraw()}});
 function finish(e){if(pointerId!==e.pointerId||!active)return;const saved=active;active=null;pointerId=null;if(canvas.hasPointerCapture(e.pointerId))canvas.releasePointerCapture(e.pointerId);if(commit(saved))status.textContent='Seu traço está no papel.';redraw()}
 canvas.addEventListener('pointerup',finish);canvas.addEventListener('pointercancel',finish);canvas.addEventListener('lostpointercapture',finish);
 $('magic-tools').querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{tool=b.dataset.artTool;$('magic-tools').querySelectorAll('button').forEach(n=>n.setAttribute('aria-pressed',String(b===n)));sync()}));
 $('art-background').addEventListener('change',redraw);
 center.addEventListener('click',()=>{if(tool==='brush')return;const positions=[[.5,.5],[.27,.32],[.72,.32],[.27,.7],[.72,.7],[.5,.17],[.5,.83]],p=positions[centerIndex++%positions.length];if(commit({type:tool,x:canvas.width*p[0],y:canvas.height*p[1],color:artColor,size:size()}))status.textContent='Carimbo adicionado ao papel.';redraw()});
 undo.addEventListener('click',()=>{if(!commands.length)return;commands.pop();hideConfirm();redraw();status.textContent='Último traço ou carimbo desfeito.'});
 clear.addEventListener('click',()=>{confirm.hidden=false;$('art-clear-no').focus()});
 $('art-clear-no').addEventListener('click',()=>{hideConfirm();clear.focus()});
 $('art-clear-yes').addEventListener('click',()=>{commands=[];centerIndex=0;hideConfirm();redraw();status.textContent='Papel limpo. Você pode criar outra história.';$('magic-tools').querySelector('[data-art-tool="brush"]').focus()});
 $('art-download').addEventListener('click',()=>{
   canvas.toBlob(blob=>{if(!blob){status.textContent='Não foi possível gerar o arquivo. Tente novamente.';return}
     const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='meu-jardim-alice.png';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);status.textContent='Criação gerada em PNG. Confira os downloads do seu dispositivo.'},'image/png')
 });
 redraw();
})();
