'use strict';
(()=>{
  const $=id=>document.getElementById(id), form=$('plan-form'),rows=$('plan-rows'),status=$('plan-status');
  if(!form)return;
  let entries=[],number=0;
  const phases=['Proposta','Em revisão','Aprovado (exemplo)','Programado (exemplo)'];
  function node(tag,text){const el=document.createElement(tag);if(text!==undefined)el.textContent=text;return el}
  const formatDate=d=>d.split('-').reverse().join('/');
  function render(){
    rows.replaceChildren();
    entries.sort((a,b)=>a.date.localeCompare(b.date)||a.id-b.id).forEach(item=>{
      const tr=node('tr');[formatDate(item.date),item.title,item.channel].forEach(v=>tr.append(node('td',v)));
      const select=node('select'),state=node('td');select.setAttribute('aria-label','Etapa da pauta '+item.title);
      phases.forEach(p=>{const option=node('option',p);option.value=p;option.selected=p===item.phase;select.append(option)});
      select.addEventListener('change',()=>{item.phase=select.value;status.textContent='Etapa de exemplo atualizada.'});state.append(select);
      const action=node('td'),remove=node('button','Remover');remove.type='button';remove.className='text-link';remove.addEventListener('click',()=>{entries=entries.filter(e=>e.id!==item.id);render();status.textContent='Pauta de exemplo removida.'});action.append(remove);
      tr.append(state,action);rows.append(tr);
    });
    if(!entries.length){const tr=node('tr'),td=node('td','Nenhuma pauta adicionada.');td.colSpan=5;tr.append(td);rows.append(tr)}
  }
  form.addEventListener('submit',ev=>{ev.preventDefault();const title=$('plan-title').value.trim(),date=$('plan-date').value;if(!title||!/^\d{4}-\d{2}-\d{2}$/.test(date))return;entries.push({id:++number,title,date,channel:$('plan-channel').value,phase:phases[0]});form.reset();render();status.textContent='Pauta fictícia adicionada ao calendário.'});
  $('plan-export').addEventListener('click',()=>{const data={aviso:'Demonstração: não incluir dados reais de pacientes.',pautas:entries.map(({id,...item})=>item)};const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'})),a=node('a');a.href=url;a.download='alice-calendario-demonstrativo.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);status.textContent='Calendário exportado para seu dispositivo.'});
  render();
})();
