const $ = id => document.getElementById(id);
const body = $('body'), nav = $('nav');
const prefix = 'ordrett.playtest.v2.';
const discoveryChime = new Audio('evidence.wav');
let soundEnabled = localStorage.getItem(prefix+'sound') !== 'off';
let sample=caseCatalog[0];
let submission=null; // Available only during the immediate post-verdict flow.
const demoPassword = 'north quay playtest';
const personName = id => sample.characters.find(c => c.id === id).name;
const doc = id => sample.evidence.find(e => e.id === id);
const profileKey = id => prefix + 'player.' + id;
let user = sessionStorage.getItem(prefix+'session');
function loadProfile(raw) {
  const p=JSON.parse(raw);
  if (!p || p.cases) return p;
  // Old profiles held an active investigation and a separate latest result.
  p.cases={};
  if(p.active){
    const started=Boolean(p.active.person || p.active.log.length);
    p.cases['the-last-invoice']={...p.active,phase:started?'interview':'briefing',unread:[]};
  }else if(p.latest){
    p.cases['the-last-invoice']={phase:'complete'};
  }
  delete p.active;
  delete p.latest;
  return p;
}
let profile = user && loadProfile(localStorage.getItem(profileKey(user)));
if (!profile) user = null;
let page = user ? 'profile' : 'landing';
let returnAnchor = null, returnY = 0;
const mobile = matchMedia('(max-width:760px)');
function node(tag, content, parent) {
  const el = document.createElement(tag);
  if (content !== undefined) el.textContent = content;
  if (parent) parent.append(el);
  return el;
}
function button(parent,label,action,kind) {
  const b = node('button',label,parent);
  b.type='button'; b.onclick=action;
  if (kind) b.className=kind;
  return b;
}
function heading(label) { $('title').textContent=label; }
function go(destination,message='') {
  if(destination!=='review') submission=null;
  page=destination; render(message); $('title').focus();
}
function fresh() {
  return {phase:'briefing',caseVersion:sample.version,unread:[],turns:sample.starting_turns,person:null,evidence:[...sample.initial_evidence],flags:[],log:[]};
}
function persist(change) {
  const key=profileKey(user);
  const latest=JSON.parse(localStorage.getItem(key));
  if (!latest || latest.version!==profile.version) {
    profile=loadProfile(JSON.stringify(latest));
    if (!profile) {user=null; sessionStorage.removeItem(prefix+'session')}
    go(user?'profile':'landing','Saved progress changed. Reopen your case to continue.'); return;
  }
  const next=structuredClone(profile); change(next); next.version++;
  try {localStorage.setItem(key,JSON.stringify(next))}
  catch { $('status').textContent='Could not save. No action was applied. Please retry.'; return; }
  profile=next; return true;
}
function save(change,destination=page,message='') {
  if(!persist(change)) return false;
  go(destination,message); return true;
}
function modal(title,fill) {
  $('dialogTitle').textContent=title; $('dialogBody').replaceChildren();
  fill($('dialogBody')); $('dialog').showModal();
}
function confirmAction(title,detail,label,action) {
  modal(title,p=>{node('p',detail,p);button(p,'Cancel',()=>$('dialog').close());
    button(p,label,()=>{$('dialog').close();action()},'primary')});
}
function rules(){return 'You have '+sample.starting_turns+' shared turns and no countdown. Each new question or confrontation costs one turn, even if it uncovers nothing. Switching people, reading documents, rereading testimony and requesting hints are free. New documents enter your file automatically. To accuse, choose one person and up to three collected items. Full proof requires the culprit and the three supporting proof items. Confirming ends the attempt.'}
function landing() {
  heading(sample.title);
  node('p',sample.introduction,body);
  button(body,'Create playtest account',()=>go('register'),'primary');
  button(body,'Sign in',()=>go('login'));
}
function account(register) {
  heading(register?'Create playtest account':'Sign in');
  node('p','Use a fictional username and the shared demo password “'+demoPassword+'”.',body);
  const form=node('form',undefined,body);
  function field(name,type,help) {
    const label=node('label',name,form), input=node('input',undefined,label);
    input.type=type; input.required=true; input.autocomplete='off';
    if (help) { const helper=node('small',help,form); helper.id='help-'+type;input.setAttribute('aria-describedby',helper.id) }
    return input;
  }
  const username=field('Username','text',register?'3-24 characters. Use letters (A-Z or a-z), numbers (0-9) or underscores (_). Usernames are not case-sensitive.':'');
  const password=field('Demo password','password',register?'15-128 characters. Spaces are allowed. No required mix of capitals, numbers or symbols. Common passwords are not accepted.':'');
  const submit=node('button',register?'Create account':'Sign in',form);submit.className='primary';
  form.onsubmit=e=>{
    e.preventDefault(); const name=username.value.trim(), id=name.toLowerCase();
    const saved=localStorage.getItem(profileKey(id));
    const error=msg=>{$('status').textContent=msg};
    if(register && !/^[a-z0-9_]{3,24}$/i.test(name)) return error('Username must be 3-24 characters using letters, numbers or underscores.');
    if(register && saved) return error('That username is already taken.');
    if(password.value!==demoPassword || (!register&&!saved)) return error(register?'Use the shared demo password shown above.':'Invalid username or password.');
    const next=register?{name,version:0,cases:{}}:loadProfile(saved);
    try {if(register)localStorage.setItem(profileKey(id),JSON.stringify(next));sessionStorage.setItem(prefix+'session',id)}
    catch{return error('Browser storage is unavailable. Allow local storage to use a demo account.')}
    user=id;profile=next;go('profile');
  };
  button(body,register?'Already registered? Sign in':'Create playtest account',()=>go(register?'login':'register'));
}
function showProfile() {
  heading(profile.name);
  for(const entry of caseCatalog){
    const slot=profile.cases[entry.case_id];
    node('h2',entry.title,body);
    function start(){
      sample=entry;
      save(p=>p.cases[entry.case_id]=fresh(),'brief');
    }
    if(!slot){
      node('p','Not started',body);
      button(body,'Open case',start,'primary');
    }else if(slot.phase==='complete'){
      node('p','Complete',body);
      button(body,'Replay case',()=>confirmAction('Replay this case?',
        'Starting again replaces your completed save for '+entry.title+'. You will investigate the same case.','Replay',start));
    }else{
      node('p','In progress · '+slot.turns+' turns left · '+slot.evidence.length+' collected items',body);
      button(body,'Resume investigation',()=>{
        sample=entry;
        go(slot.phase==='briefing'?'brief':'game');
      },'primary');
      button(body,'Restart attempt…',()=>confirmAction('Restart this attempt?',
        'This replaces your progress for '+entry.title+'.','Restart',start));
    }
  }
  button(nav,'Sign out',()=>{sessionStorage.removeItem(prefix+'session');user=null;profile=null;sample=caseCatalog[0];go('landing')});
}
function selectPerson(id) {save(p=>p.cases[sample.case_id].person=id,'game')}
function closeFile(restore=true) {
  document.body.classList.remove('document-open');$('close').hidden=true;$('document').hidden=true;
  $('docs').querySelectorAll('button').forEach(b=>b.removeAttribute('aria-pressed'));
  if(restore && returnAnchor?.isConnected){
    const target=returnAnchor.getClientRects().length ? returnAnchor : returnAnchor.closest('li');
    if(target){target.focus({preventScroll:true});if(mobile.matches)window.scrollTo(0,returnY);else if(target!==returnAnchor)target.scrollIntoView({block:'nearest'})}
  }
  $('readingLine').hidden=true;
  returnAnchor=null;
}
function picker(anchor,entry) {
  $('lineLabel').textContent=personName(entry.person)+' · Line '+anchor.closest('li').dataset.line;
  $('lineText').textContent=entry.answer;
  $('readingLine').hidden=false;
  returnAnchor=anchor;returnY=window.scrollY;
  $('document').hidden=true;
  $('docs').querySelectorAll('button').forEach(b=>b.removeAttribute('aria-pressed'));
  $('close').hidden=false;$('close').textContent='Back to line '+anchor.closest('li').dataset.line;
  document.body.classList.add('document-open');
  $('docs').querySelector('button').focus();
}
function openDocument(id,trigger) {
  const item=doc(id);
  const b=$('docs').querySelector('[data-document-id="'+id+'"]');
  if(page!=='review' && profile.cases[sample.case_id].unread.includes(id)){
    if(!persist(p=>{
      const slot=p.cases[sample.case_id];
      slot.unread=slot.unread.filter(itemId=>itemId!==id);
    })) return;
  }
  b.querySelector('.new-mark')?.remove();
  if(!returnAnchor){returnAnchor=trigger;returnY=window.scrollY;$('close').textContent='Close document'}
  $('docs').querySelectorAll('button').forEach(other=>other.setAttribute('aria-pressed',String(other===b)));
  $('docName').textContent=item.title;$('docBody').textContent=item.text;$('document').hidden=false;
  $('close').hidden=false;document.body.classList.add('document-open');
  $('docName').tabIndex=-1;$('docName').focus();
}
function evidence(attempt) {
  $('file').hidden=false;$('docs').replaceChildren();
  for(const id of attempt.evidence){
    const item=doc(id);
    const b=button($('docs'),'Open '+item.title,event=>openDocument(id,event.currentTarget));
    b.dataset.documentId=id;
    if(page!=='review' && attempt.unread.includes(id)) node('span','New',b).className='new-mark';
  }
}
function transcript(entries,allowCompare,parent=body,offset=0) {
  const list=node('ol',undefined,parent);
  for(const entry of entries) for(const [speaker,value] of [['Q.',entry.prompt],['A.',entry.answer]]){
    const li=node('li',undefined,list), number=String(offset+list.children.length).padStart(2,'0');li.dataset.line=number;li.tabIndex=-1;
    node('span',number,li).className='line-no';node('span',speaker,li).className='speaker';
    const words=node('span',value,li);
    if(allowCompare&&speaker==='A.'){const b=button(words,'Choose a document',()=>picker(b,entry),'reference')}
  }
}
function has(a,key){return a.evidence.includes(key)||a.flags.includes(key)}
function exchange(a,action) {
  const question='prompt' in action;
  const response=action.responses.find(r=>r.requires_all.every(k=>has(a,k)));
  const past=a.log.find(row=>question?row.action===action.id:row.response===response.id);
  const prompt=question?action.prompt:'Present '+doc(action.evidence_id).title;
  return {response,past,prompt};
}
function choice(a,action,parent) {
  const {response,past,prompt}=exchange(a,action);
  function apply(){
    const added=response.grant_evidence.filter(id=>!a.evidence.includes(id));
    const message=added.length?'New evidence filed: '+added.map(id=>doc(id).title).join(', ')+'.':'Exchange saved.';
    const saved=save(p=>{
      const state=p.cases[sample.case_id];
      state.unread.push(...added);
      state.turns--;
      state.log.push({person:a.person,action:action.id,response:response.id,prompt,answer:response.text});
      for(const id of response.grant_evidence)if(!state.evidence.includes(id))state.evidence.push(id);
      for(const flag of response.set_flags)if(!state.flags.includes(flag))state.flags.push(flag);
    },'game',message);
    if(saved && added.length) showDiscovery(added);
  }
  const b=button(parent,prompt+(past?' · Read again free':' · 1 turn'),()=>{
    if(past){modal('Previous testimony',p=>{node('h3',past.prompt,p);node('p',past.answer,p);button(p,'Close',()=>$('dialog').close())});return}
    if(!a.turns)return;
    if(action.evidence_id)confirmAction('Present this document?',doc(action.evidence_id).title+' to '+personName(a.person)+'. A new exchange costs one turn.','Present · 1 turn',apply);
    else apply();
  });
  b.disabled=!past&&a.turns===0;
}
function showDiscovery(ids) {
  const receipt=node('div');
  receipt.className='filing-slip';
  node('strong','New evidence filed',receipt);
  for(const id of ids){
    button(receipt,'Open '+doc(id).title,event=>openDocument(id,event.currentTarget));
  }
  body.prepend(receipt);
  if(soundEnabled){
    discoveryChime.currentTime=0;
    discoveryChime.play().catch(()=>{}); // Browsers may suppress audio; the filing slip stays visible.
  }
}
function investigate(a) {
  heading(a.person?'Statement of '+personName(a.person):'Interview register');
  evidence(a);
  const cast=node('div',undefined,body);cast.className='cast';
  for(const c of sample.characters){const b=button(cast,c.name+' · '+c.role,()=>selectPerson(c.id));b.setAttribute('aria-pressed',String(a.person===c.id))}
  if(a.person){
    transcript(a.log.filter(r=>r.person===a.person),true);
    const questions=node('h2','Questions',body);
    node('small',a.turns+' remaining',questions).className='question-budget';
    const group=node('div',undefined,body);group.className='actions';
    for(const q of sample.questions.filter(q=>q.character_id===a.person&&q.requires_all.every(k=>has(a,k))))choice(a,q,group);
    const details=node('details',undefined,body);node('summary','Present a collected document',details);
    const items=node('div',undefined,details);items.className='actions';
    for(const c of sample.confrontations.filter(c=>c.character_id===a.person&&a.evidence.includes(c.evidence_id)))choice(a,c,items);
  }else node('p','Choose someone to interview, or read the documents in your file.',body);
  if(!a.turns)node('p','No turns remain. Review your file or make an accusation.',body);
  const sound=button(nav,'Evidence sound',()=>{
    soundEnabled=!soundEnabled;
    localStorage.setItem(prefix+'sound',soundEnabled?'on':'off');
    sound.textContent='Evidence sound '+(soundEnabled?'on':'off');
    sound.setAttribute('aria-pressed',String(soundEnabled));
    if(!soundEnabled)discoveryChime.pause();
  });
  sound.textContent='Evidence sound '+(soundEnabled?'on':'off');
  sound.setAttribute('aria-pressed',String(soundEnabled));
  button(nav,'Rules',()=>modal('Rules',p=>{node('p',rules(),p);button(p,'Close',()=>$('dialog').close())}));
  button($('gameActions'),'Hint · Free',()=>{const h=sample.hint_rules.find(r=>(r.turns_eq===null||r.turns_eq===a.turns)&&r.requires_all.every(k=>has(a,k))&&r.requires_none.every(k=>!has(a,k)));modal('Requested hint',p=>{node('p',h.text,p);button(p,'Close',()=>$('dialog').close())})});
  button($('gameActions'),'Make accusation',()=>go('accuse'),'primary');
}
function accusation(a) {
  heading('Make an accusation');
  const who=node('fieldset',undefined,body);node('legend','Choose one person',who);
  const items=node('fieldset',undefined,body);node('legend','Supporting documents · choose up to three',items);
  function option(parent,type,id,label){
    const row=node('label',undefined,parent),input=node('input',undefined,row);
    input.type=type;input.name=type;input.value=id;row.append(' '+label);return input;
  }
  const suspects=sample.characters.map(c=>option(who,'radio',c.id,c.name));
  const checks=a.evidence.map(id=>option(items,'checkbox',id,doc(id).title));
  items.onchange=()=>{const full=checks.filter(c=>c.checked).length===3;checks.forEach(c=>c.disabled=full&&!c.checked)};
  button(body,'Review accusation',()=>{
    const person=suspects.find(c=>c.checked)?.value, ids=checks.filter(c=>c.checked).map(c=>c.value);
    if(!person){$('status').textContent='Choose one person to accuse.';suspects[0].focus();return}
    const verdict=person!==sample.culprit_id?'Wrong culprit':sample.required_proof.every(id=>ids.includes(id))?'Fully proved':'Correct culprit with insufficient proof';
    confirmAction('Confirm your accusation?',personName(person)+' · '+(ids.map(id=>doc(id).title).join(', ')||'No documents')+'. Confirming ends this attempt.','Confirm accusation',()=>{
      const saved=save(p=>{
        p.cases[sample.case_id]={phase:'complete',caseVersion:sample.version};
      },'profile');
      if(saved){
        submission={...a,accused:person,submitted:ids,verdict};
        showOutcome(verdict);
      }
    });
  },'primary');
  button(body,'Back to investigation',()=>go('game'));
}
function showOutcome(verdict) {
  const reasons={
    'Fully proved':'Correct culprit. Your evidence was sufficient to prove the case.',
    'Correct culprit with insufficient proof':'Correct culprit. You had insufficient evidence to prove your accusation.',
    'Wrong culprit':'Wrong culprit.'
  };
  modal(verdict==='Fully proved'?'Investigation successful':'Investigation failed',panel=>{
    const reason=node('p',reasons[verdict],panel);
    reason.className='outcome-reason';
    button(panel,'Review submission',()=>{
      $('dialog').close();
      go('review');
    },'primary');
  });
}
function review(a) {
  heading(a.verdict);
  node('p','Accused: '+personName(a.accused)+'. Submitted documents: '+(a.submitted.map(id=>doc(id).title).join(', ')||'None')+'.',body);
  button(body,'Reveal solution',()=>modal('Case explanation',p=>{node('p',sample.solution_text,p);button(p,'Close',()=>$('dialog').close())}));
  node('h2','Completed transcript',body);
  if(!a.log.length)node('p','No exchanges recorded.',body);
  const offsets=new Map();
  for(const entry of a.log){
    const offset=offsets.get(entry.person)||0;
    node('h3',personName(entry.person),body);
    transcript([entry],false,body,offset);
    offsets.set(entry.person,offset+2);
  }
  evidence(a);
}
function render(message='') {
  closeFile(false);body.replaceChildren();nav.replaceChildren();$('file').hidden=true;$('status').textContent=message;
  const a=profile?.cases[sample.case_id];
  $('caseTitle').textContent=page==='profile'?'':' / '+sample.title;
  $('setting').textContent=page==='profile'?'READBACK':sample.setting.toUpperCase();
  $('gameActions').replaceChildren();
  $('gameBar').hidden=!(a&&['game','brief','accuse'].includes(page));
  $('budget').textContent=a?.turns!=null?a.turns+' turns left':'';
  if(user&&page!=='profile')button(nav,'Profile',()=>go('profile'));
  switch(page){
    case 'landing':landing();break;
    case 'register':case 'login':account(page==='register');break;
    case 'profile':showProfile();break;
    case 'brief':heading(sample.title);node('p',sample.player_briefing,body);node('h2','Rules',body);node('p',rules(),body);evidence(a);button(body,'Enter interview register',()=>save(p=>p.cases[sample.case_id].phase='interview','game'),'primary');break;
    case 'game':investigate(a);break;
    case 'accuse':accusation(a);break;
    case 'review':review(submission);break;
  }
}
$('close').onclick=()=>closeFile();
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('close').hidden&&!$('dialog').open)closeFile()});
render();
