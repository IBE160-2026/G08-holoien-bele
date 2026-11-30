const byId = id => document.getElementById(id);
const people = {nora:['Nora Reed','Business partner'], june:['June Park','Building caretaker']};
let person = 'nora';
let collected = false;
let confronted = false;
let returnButton;
let returnScroll;
const mobile = matchMedia('(max-width:760px)');
function button(label, run, className='') {
  const node = document.createElement('button');
  node.textContent = label;
  node.className = className;
  node.addEventListener('click', run);
  return node;
}
function dismissFile(restore=true) {
  document.body.classList.remove('document-open');
  byId('close').hidden = true;
  byId('document').hidden = true;
  byId('docs').querySelectorAll('button').forEach(b=>b.removeAttribute('aria-pressed'));
  if (restore && returnButton?.isConnected) {
    returnButton.focus({preventScroll:true});
    if (mobile.matches) window.scrollTo(0,returnScroll);
  }
  returnButton = null;
}
function openFile(index, anchor) {
  if (!returnButton) {
    returnButton = anchor;
    returnScroll = window.scrollY;
  }
  byId('docName').textContent = sample.docs[index].title;
  byId('docBody').textContent = sample.docs[index].text;
  byId('document').hidden = false;
  byId('close').hidden = false;
  byId('close').textContent = returnButton.closest('li') ? 'Back to line ' + returnButton.closest('li').dataset.number : 'Close file';
  document.body.classList.add('document-open');
  [...byId('docs').children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
  if (mobile.matches) window.scrollTo(0,0);
  byId('close').focus({preventScroll:true});
}
function addLine(speaker, words) {
  const list = byId('lines');
  const row = document.createElement('li');
  const number = String(list.children.length+1).padStart(2,'0');
  row.dataset.number = number;
  for (const [type,value] of [['line-no',number],['speaker',speaker],['words',words]]) {
    const span = document.createElement('span');
    span.className = type;
    span.textContent = value;
    row.append(span);
  }
  if (speaker==='A.') {
    const ref = button('Compare with evidence · Free',()=>openFile(collected?2:0,ref),'reference');
    row.lastChild.append(ref);
  }
  list.append(row);
}
function render(message='') {
  dismissFile(false);
  const turns = 11 - Number(collected) - Number(confronted);
  byId('budget').textContent = turns+' turns left';
  byId('person').textContent = 'Statement of '+people[person][0];
  byId('role').textContent = people[person][1];
  document.querySelectorAll('[data-person]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.person===person)));
  byId('docs').replaceChildren();
  sample.docs.slice(0,collected?3:2).forEach((doc,i)=>{
    const ref = button(doc.title,()=>openFile(i,ref));
    byId('docs').append(ref);
  });
  byId('lines').replaceChildren();
  const actions = byId('actions');
  actions.className='actions';
  actions.replaceChildren();
  if (person==='nora') {
    addLine('Q.',sample.departure.prompt);
    addLine('A.',sample.departure.answer);
    if (confronted) {
      addLine('Q.','Presented: Landing and intercom record');
      addLine('A.',sample.response);
    } else if (collected) {
      const present = button('Present landing and intercom record · 1 turn',()=>byId('confirm').showModal(),'primary');
      actions.append(present);
    }
    actions.append(button('Interview June Park · Free',()=>switchPerson('june')));
  } else if (collected) {
    addLine('Q.',sample.records.prompt);
    addLine('A.',sample.records.answer);
    actions.append(button('Return to Nora Reed · Free',()=>switchPerson('nora'),'primary'));
  } else {
    const label = document.createElement('p');
    label.textContent='No statement recorded yet.';
    actions.append(label,button(sample.records.prompt+' · 1 turn',()=>{
      if (collected) return;
      collected=true;
      render('One turn spent. Landing and intercom record added to the evidence file.');
      byId('actions').querySelector('button').focus();
    },'primary'));
  }
  byId('status').textContent=message;
}
function switchPerson(next) {
  person=next;
  render();
  document.querySelector('[data-person="'+person+'"]').focus();
}
document.querySelectorAll('[data-person]').forEach(b=>b.onclick=()=>switchPerson(b.dataset.person));
byId('close').onclick=()=>dismissFile();
document.addEventListener('keydown',e=>{if(e.key==='Escape' && !byId('close').hidden && !byId('confirm').open)dismissFile()});
byId('confirm').addEventListener('close',()=>{
  if (byId('confirm').returnValue==='present' && !confronted) {
    confronted=true;
    render('One turn spent. Nora’s new response is on line 04.');
    byId('lines').lastChild.querySelector('button').focus();
  }
  byId('confirm').returnValue='';
});
render();
