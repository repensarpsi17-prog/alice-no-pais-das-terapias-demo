'use strict';
(()=>{
  const page=location.pathname.split('/').pop()||'index.html';
  const messages={'index.html':'Olá! Eu sou a Lili, uma personagem imaginada para o País das Terapias. Vamos explorar o jardim juntos?','universo.html':'Vamos descobrir brincadeiras, histórias e caminhos de conversa. Escolha uma aventura junto com um adulto!','jardim.html':'Que bom que você veio! Escolha as flores, a porta das histórias, o teatro de expressões ou o ateliê mágico. Podemos imaginar juntos, sem pressa.','autismo.html':'No Jardim de Todos os Jeitos, podemos explorar comunicação, rotinas e brincadeiras no nosso ritmo.','parque.html':'Bem-vindo ao parque das descobertas! Escolha uma aventura, brinque no seu ritmo e faça pausas quando quiser.','atelier.html':'Escolha um material para imprimir, desenhar e brincar com quem cuida de você.','admin.html':'Esta é a área demonstrativa de gestão do projeto. Conheça os recursos de planejamento.','social.html':'Aqui é o estúdio de artes da marca. Crie uma mensagem e confira a prévia antes de divulgar.'};
  const root=document.createElement('aside');root.className='mascot-widget';root.setAttribute('aria-label','Lili — personagem demonstrativa');
  root.innerHTML='<div class="mascot-panel" id="mascot-panel" hidden><div class="mascot-intro"><img src="assets/lili-proposta.webp.svg" alt="Lili, boneca com cachos escuros, vestido verde-sálvia e livro de flores" width="640" height="960"><div><h2>Olá, eu sou a Lili!</h2><p class="mascot-description">Proposta de personagem</p><button class="mascot-close" type="button" aria-label="Fechar apresentação">×</button></div></div><p class="mascot-message"></p><div class="mascot-actions"><a href="jardim.html">Brincar no jardim encantado</a><a href="autismo.html">Conhecer o Jardim de Todos os Jeitos</a><a href="jardim.html#quadrinhos">Colorir quadrinhos da Lili</a><a href="index.html#jardim">Explorar emoções e cores</a><a href="universo.html#brincar">Escolher uma brincadeira</a><a href="parque.html">Parque de jogos por idade</a><a href="universo.html#historias-lili">Ouvir ou ler histórias originais</a><a href="atelier.html">Ver materiais para imprimir</a><a href="index.html#contato">Informações para adultos</a></div><div class="lili-tools"><button type="button" class="button outline" data-lili-speak>Ler mensagem</button><button type="button" class="button outline" data-lili-stop>Silenciar</button><button type="button" class="text-link" data-lili-hide>Ocultar Lili</button></div><p class="note lili-audio-status" role="status"></p><p class="mascot-note">Personagem educativa em demonstração, sujeita à aprovação da Dra. Alice Marques. Não é uma psicóloga virtual.</p></div><button class="mascot-launch" type="button" aria-controls="mascot-panel" aria-expanded="false"><img src="assets/lili-proposta.webp.svg" alt="" width="640" height="960"><span>Conheça Lili<small>Personagem proposta</small></span></button>';
  document.body.append(root);
  const panel=root.querySelector('.mascot-panel'), launch=root.querySelector('.mascot-launch'),message=root.querySelector('.mascot-message'),status=root.querySelector('.lili-audio-status');message.textContent=messages[page]||messages['index.html'];
  // Only prewritten educational content is spoken, with an on-device voice if available.
  let active=null;
  const stop=()=>{if(active&&'speechSynthesis' in window){speechSynthesis.cancel();active=null}};
  function speak(text,feedback){stop();if(!('speechSynthesis' in window)||!('SpeechSynthesisUtterance' in window)){feedback.textContent='Leitura em voz alta indisponível neste navegador.';return}
    const voice=speechSynthesis.getVoices().find(v=>v.localService&&/^pt[-_]BR$/i.test(v.lang))||speechSynthesis.getVoices().find(v=>v.localService&&/^pt/i.test(v.lang));
    if(!voice){feedback.textContent='Nenhuma voz local em português disponível. Você pode ler junto com um adulto.';return}
    const utterance=new SpeechSynthesisUtterance(text);utterance.voice=voice;utterance.lang=voice.lang;utterance.rate=.86;utterance.pitch=1.12;active=utterance;
    utterance.onend=()=>{if(active===utterance){active=null;feedback.textContent='Leitura concluída.'}};utterance.onerror=()=>{if(active===utterance){active=null;feedback.textContent='Não foi possível iniciar a leitura.'}};
    feedback.textContent='Leitura em andamento. Voz sintética do dispositivo.';speechSynthesis.speak(utterance);
  }
  const close=()=>{stop();panel.hidden=true;launch.setAttribute('aria-expanded','false')};
  const open=()=>{if(root.hidden){document.dispatchEvent(new CustomEvent('alice-lili-visibility',{detail:false}));root.hidden=false}panel.hidden=false;launch.setAttribute('aria-expanded','true');root.querySelector('.mascot-close').focus()};
  function visibility(hide){root.hidden=hide;if(hide)close()}
  visibility(document.documentElement.classList.contains('reading-hide-lili'));
  document.addEventListener('alice-lili-visibility',ev=>visibility(Boolean(ev.detail)));
  root.querySelector('[data-lili-hide]').addEventListener('click',()=>{document.dispatchEvent(new CustomEvent('alice-lili-visibility',{detail:true}));document.querySelector('.access-launch')?.focus()});
  root.querySelector('[data-lili-speak]').addEventListener('click',()=>speak(message.textContent,status));
  root.querySelector('[data-lili-stop]').addEventListener('click',()=>{stop();status.textContent='Leitura silenciada.'});
  launch.addEventListener('click',()=>{panel.hidden?open():close()});root.querySelector('.mascot-close').addEventListener('click',()=>{close();launch.focus()});
  root.addEventListener('keydown',e=>{if(e.key==='Escape'){close();launch.focus()}});
  root.querySelectorAll('.mascot-actions a').forEach(a=>a.addEventListener('click',close));
  document.querySelectorAll('[data-open-mascot]').forEach(b=>b.addEventListener('click',open));
  window.addEventListener('pagehide',stop);
  const library=document.getElementById('lili-story-library');
  if(library&&window.ALICE_LILI_STORIES){
    const stories=window.ALICE_LILI_STORIES,select=library.querySelector('select'),title=library.querySelector('[data-story-title]'),body=library.querySelector('[data-story-body]'),question=library.querySelector('[data-story-question]'),expression=library.querySelector('[data-story-expression]'),feedback=library.querySelector('[role=status]');
    stories.forEach((s,i)=>{const option=document.createElement('option');option.value=String(i);option.textContent=s.title;select.append(option)});
    const current=()=>stories[Number(select.value)]||stories[0];const render=()=>{stop();const s=current();title.textContent=s.title;body.textContent=s.text;question.textContent=s.question;expression.textContent=s.expression+' '+s.label;feedback.textContent='';};
    select.addEventListener('change',render);
    library.querySelector('[data-story-next]').addEventListener('click',()=>{select.value=String((Number(select.value)+1)%stories.length);render()});
    library.querySelector('[data-story-speak]').addEventListener('click',()=>{const s=current();speak(s.title+'. '+s.text+' '+s.question,feedback)});
    library.querySelector('[data-story-stop]').addEventListener('click',()=>{stop();feedback.textContent='Leitura silenciada.'});
    render();
  }
})();
