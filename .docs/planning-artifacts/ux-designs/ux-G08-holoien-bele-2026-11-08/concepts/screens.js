const worlds = [
 ['Marginalia','Les vitnemålet som en boksats med spørsmål i margen.','#F5EDDC','#28231F','#993628','#DCCDAD','Georgia','book'],
 ['Linjeatlas','Følg en lagret replikk langs linjen til neste spørsmål.','#F7F3DC','#103C46','#A63F1B','#D0DDCE','Arial','rail'],
 ['Kammerscenen','Gi én stemme scenen, med neste replikk rett under.','#490F23','#231B21','#933956','#FFF0CF','Georgia','stage'],
 ['Kontaktark','Velg en person i filmstripen og les svaret i forstørrelse.','#F4EDD9','#211F1C','#912E26','#B5AB99','Arial Narrow','frames'],
 ['Vev','Bytt mellom tre personfaner og les turbudsjettet langs renningen.','#F6EFDC','#302333','#396957','#D3BB89','Georgia','weave'],
 ['Tidevann','La utsagnet fylle leseflaten med turbudsjettet ved vannlinjen.','#EEFAF3','#102F40','#14625C','#F3AC88','Georgia','tide'],
 ['Motform','Se ordet, valget og kostnaden i tre tydelige spalter.','#F4F1E7','#191B19','#B23928','#D9D8C9','Arial','grid'],
 ['Nattfasade','Les forklaring og neste spørsmål gjennom hvert sitt vindu.','#172940','#101D30','#365578','#FFD18E','Arial Narrow','window'],
 ['Fold','Brett ut siste svar og hold neste spørsmål på naboflaten.','#F6F2E7','#332849','#51416F','#CDBEEB','Arial','fold'],
 ['Herbariet','Sammenlign en forklaring og et spørsmål på hvert sitt blad.','#F5F1DC','#183C31','#8A3926','#CDDCAC','Georgia','leaf']
];
const pages = [
 ['landing','Forside'],['game','Avhør'],['profile','Spillerside'],['phone','Avhør på mobil'],
 ['register','Registrering'],['login','Innlogging'],['brief','Saksbrief'],['evidence','Bevismappe'],
 ['history','Tidligere svar'],['confront','Konfrontasjon'],['hint','Gratis hint'],['zero','Ingen trekk igjen'],
 ['accuse','Anklage'],['confirm','Bekreft anklage'],['verdict','Dom'],['reveal','Løsning · spoiler'],
 ['archive','Avsluttet forsøk'],['restart','Start på nytt'],['recovery','Lagring og gjenoppretting'],
 ['switch','Personbytte · gratis'],['discovery','Svar og nytt bevis'],['replay','Gjenlesing · gratis']
];
function sketch(id, page) {
 const [name,,paper,ink,accent,light,font,mode] = worlds[id];
 const dark = id===2 || id===7;
 const fg = dark ? light : ink, pale = dark ? paper : light;
 const W = page==='phone'?360:1040, H=page==='phone'?800:640;
 const esc = s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
 let svg='';
 function box(x,y,w,h,c,stroke='none',r=0){svg+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'" stroke="'+stroke+'"/>'}
 function line(x,y,xx,yy,c=fg){svg+='<path d="M'+x+' '+y+' L'+xx+' '+yy+'" fill="none" stroke="'+c+'"/>'}
 function txt(x,y,s,size=20,c=fg,f='Arial',weight=400){svg+='<text x="'+x+'" y="'+y+'" font-family="'+f+', '+(f==='Georgia'?'serif':'sans-serif')+'" font-size="'+size+'" font-weight="'+weight+'" fill="'+c+'">'+esc(s)+'</text>'}
 function para(x,y,s,width,size=19,c=fg,f='Arial',step=size*1.46){
   let row='',lines=0;
   function measure(v){return [...v].reduce((a,ch)=>a+(/[ilI.,'!:| ]/.test(ch)?.29:/[MW@%]/.test(ch)?.87:/[A-Z]/.test(ch)?.68:.55),0)*size}
   for(const w of s.split(' ')){let next=row?row+' '+w:w;if(row&&measure(next)>width){txt(x,y,row,size,c,f);y+=step;lines++;row=w}else row=next}
   if(row){txt(x,y,row,size,c,f);lines++}return y+step;
 }
 function btn(x,y,label,primary=true,width=0){let w=width||label.length*8.7+36;box(x,y,w,40,primary?fg:paper,fg,mode==='rail'?20:1);txt(x+15,y+26,label,16,primary?paper:fg,'Arial',600);return w}
 function art(x,y,w,h=w){svg+='<svg x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice">'+printArt(id,[paper,ink,accent,light])+'</svg>'}
 function cap(x,y,s){txt(x,y,s.toUpperCase(),13,fg,'Arial',700)}
 function head(label){cap(38,35,'North Quay Logistics   /   Case file');txt(710,35,label,15);line(38,52,1002,52)}
 function finish(){return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+W+' '+H+'" width="'+W+'" height="'+H+'" role="img"><title>'+esc(name+' — '+pages.find(p=>p[0]===page)[1])+'</title>'+svg+'</svg>'}
 box(0,0,W,H,paper);
 if(page==='landing'){
   const flip=[1,3,7].includes(id),x=flip?510:48,ax=flip?38:580;
   head('Case introduction     /     Sign in');
   art(ax,81,422,484);
   cap(x,145,'A detective game    /    Case 01');
   txt(x,225,'The Last',id===7?77:82,fg,font,700);txt(x,331,'Invoice',89,fg,font,700);
   para(x,387,'A company owner is found dead before a payment review. Three people are waiting to give their statements.',442,20);
   btn(x,502,'Start investigation');line(38,586,1002,586);txt(38,615,'Three interviews',16);txt(390,615,'Twelve shared turns',16);txt(808,615,'Play at your own pace',16);
 }else if(page==='phone'){
   box(0,0,360,76,ink);txt(18,30,'The Last Invoice',21,light,font,700);txt(18,56,'11 turns left',15,light);txt(270,56,'Accuse',15,light);
   cap(18,111,'Interview');txt(18,150,'Nora Reed',33,fg,font,700);txt(18,182,'Switch person   /   Elias   /   June',15);
   line(18,200,342,200);cap(18,234,'Saved testimony');let y=para(18,270,copy.question,316,19);y=para(18,y+10,copy.answer,315,21,fg,font);
   y+=18;line(18,y,342,y);cap(18,y+32,'Available question');y=para(18,y+67,copy.next,315,21);btn(18,y+8,'Ask · 1 turn');txt(18,y+89,'Read again · Free     /     Free hint',16);txt(18,y+127,'Evidence (2)     /     Transcript',16);txt(18,y+165,'Confront with evidence · 1 turn',16);
 }else if(page==='game'){
   head('Investigation     /     Saved     /     Alex');
   const sideBudget=[1,4,5,6].includes(id), wideStage=[2,5].includes(id);
   const left=sideBudget&&id!==5?173:40, right=id===5?840:1000;
   if(sideBudget){let bx=id===5?865:38;txt(bx,151,'11',66,fg,font,700);txt(bx,179,'turns left',17);for(let j=0;j<12;j++)box(bx+j*7,195,4,11,j===11?accent:fg);line(bx+99,83,bx+99,204)}
   else {txt(812,100,'11 turns left',23,fg,font,700)}
   cap(left,93,'Interview room');txt(left,159,'Nora Reed',52,fg,font,700);txt(left,189,'Business partner',17);
   if(!sideBudget && ![2,7].includes(id))art(664,78,91,100);
   const tabsY=224;line(left,tabsY+9,right,tabsY+9);txt(left,tabsY,'●  Nora Reed',16,fg,'Arial',700);txt(left+148,tabsY,'Elias Ward',16);txt(left+275,tabsY,'June Park',16);
   if(wideStage){
     cap(left,270,'Previous testimony   /   Saved');txt(left,303,copy.question,20);
     para(left,347,copy.answer,right-left-35,28,fg,font,37);
     line(left,432,right,432);cap(left,461,'Next question');txt(left,498,copy.next,22,fg,font);btn(right-143,465,'Ask · 1 turn',true,137);
   }else if(mode==='rail'){
     line(195,269,195,496,accent);[272,357,477].forEach(y=>box(188,y-7,14,14,paper,accent,7));
     cap(220,277,'01   /   Saved exchange');txt(220,311,copy.question,20);
     cap(220,361,'Nora Reed');para(220,393,copy.answer,390,21,fg,font,27);
     txt(220,485,'Read again · Free',16);box(650,251,346,264,ink);
     txt(675,289,'NEXT STOP   /   QUESTION',14,light);para(675,338,copy.next,293,30,light,font,36);
     box(675,435,205,44,light);txt(691,464,'Ask Nora · 1 turn',18,ink);
   }else if(mode==='frames'){
     box(40,250,574,266,ink);for(let k=0;k<21;k++){box(48+k*27,256,12,6,light);box(48+k*27,503,12,6,light)}
     txt(62,300,'01   /   SAVED FRAME',14,light);txt(62,337,copy.question,21,paper);
     para(62,387,copy.answer,514,27,paper,'Georgia',34);
     cap(648,278,'Select next question');para(648,329,copy.next,317,27,fg,font,33);btn(648,422,'Ask · 1 turn');txt(648,498,'Previous frames   /   Free',16);
   }else if(mode==='weave'){
     for(let k=0;k<12;k++)box(42,245+k*21,68-k%3*12,8,k===11?light:accent);
     cap(174,273,'Nora   /   Saved thread');txt(174,312,copy.question,20);
     para(174,355,copy.answer,790,27,fg,font,34);
     box(173,430,821,78,ink);txt(189,454,'NEXT QUESTION',13,paper);txt(189,488,copy.next,23,paper,font);
     box(819,448,155,41,paper);txt(835,475,'Ask · 1 turn',17,ink);
   }else if(mode==='leaf'){
     box(40,250,455,264,light);box(500,250,496,264,paper,fg);line(495,249,495,514);
     cap(65,283,'Statement   /   Nora Reed');para(65,324,copy.question,397,21);para(65,374,copy.answer,399,23,fg,font,29);
     cap(525,283,'Questions   /   Nora Reed');para(525,329,copy.next,363,27,fg,font,34);
     btn(525,418,'Ask · 1 turn');txt(525,488,'Saved exchanges open on the left.',17);
   }else{
     const split=({book:645,rail:592,frames:541,weave:603,grid:597,window:536,fold:564,leaf:549})[mode]||578;
     if(['frames','window','fold','leaf'].includes(mode)){
       box(left,250,split-left-12,263,dark?ink:light);
       if(mode==='fold')svg+='<path d="M'+(split-42)+' 250h30v30z" fill="'+accent+'"/>';
     }
     if(mode==='rail'){line(left+7,266,left+7,472,accent);box(left+2,270,11,11,accent);box(left+2,459,11,11,fg)}
     let tx=left+21;cap(tx,281,'Saved testimony');para(tx,316,copy.question,split-tx-25,17);para(tx,364,copy.answer,split-tx-32,23,fg,font,30);
     line(split,250,split,514);let qx=split+23;cap(qx,281,'Available questions');let y=para(qx,320,copy.next,right-qx-16,23,fg,font,29);btn(qx,y+4,'Ask · 1 turn');
     line(qx,425,right-5,425);para(qx,454,'Did you hear an argument that evening?',right-qx-18,18);txt(qx,507,'Ask · 1 turn',15);
   }
   line(38,540,1002,540);txt(40,574,'Evidence (2)     /     Transcript     /     Read again · Free     /     Free hint',17);btn(850,550,'Accuse',true,144);txt(40,615,'Confront with collected evidence · 1 turn for a new exchange',16);
 }else if(page==='profile'){
   head('Player account     /     Sign out');cap(40,104,'Player');txt(40,176,'Alex',72,fg,font,700);
   const horizontal=[0,2,5,8,9].includes(id);
   if(horizontal){
     art(39,211,215,333);line(283,214,995,214);cap(290,246,'Active attempt');txt(290,298,'The Last Invoice',43,fg,font,700);txt(290,334,'11 turns left   ·   2 collected items',18);btn(290,355,'Resume investigation');line(282,419,995,419);
     cap(290,450,'Latest completed attempt');txt(290,486,'The Last Invoice',26,fg,font);btn(290,501,'Review completed attempt',false);
   }else{
     box(40,215,572,320,ink);art(437,215,175,115);txt(65,258,'ACTIVE ATTEMPT',14,light);txt(65,336,'The Last Invoice',42,light,font,700);txt(65,378,'11 turns left   ·   2 collected items',17,light);
     box(66,439,218,42,light);txt(82,466,'Resume investigation',17,ink,'Arial',600);line(649,216,992,216);cap(649,249,'Latest completed attempt');txt(649,314,'The Last Invoice',32,fg,font);txt(649,358,'Read-only case file',17);btn(649,441,'Review completed attempt',false);
   }
   line(40,565,996,565);txt(40,604,'Restart active attempt…',17);
 }else{
   head(page==='register'||page==='login'?'Account access':'The Last Invoice     /     Alex');
   const labels={register:'Create account',login:'Sign in',brief:'Case briefing',evidence:'Evidence file',history:'Interview history',confront:'Confront Nora',hint:'Requested hint',zero:'No turns left',accuse:'Make an accusation',confirm:'Review accusation',verdict:'Verdict',reveal:'Case explanation',archive:'Completed attempt',restart:'Restart this attempt?',recovery:'Save and recovery'};
   art(39,78,242,450);cap(39,558,'The Last Invoice');let x=315,w=680;
   Object.assign(labels,{switch:'Switch interviewee',discovery:'New evidence collected',replay:'Previous testimony'});
   txt(x,131,labels[page],44,fg,font,700);line(x,151,998,151);let y=189;
   function label(s){cap(x,y,s);y+=30}
   function body(s,size=19){y=para(x,y,s,w,size)+13}
   function field(s){box(x,y-10,560,38,paper,fg);if(s)txt(x+15,y+15,s,18);y+=53}
   function actions(a,b){let width=btn(x,y,a);if(b)btn(x+width+12,y,b,false)}
   switch(page){
     case 'switch':label('June Park   /   11 turns left');body('Building caretaker',26);body('Switching from Nora to June is free. Choose an available question.');body(copy.juneQuestion,26);actions('Ask June · 1 turn','Back to Nora');break;
     case 'discovery':label('June Park   /   Saved   /   10 turns left');body(copy.juneQuestion,21);body(copy.juneAnswer,20);label('Added to your evidence file');body('Landing and intercom record',26);actions('Open evidence · Free','Read again · Free');break;
     case 'replay':label('June Park   /   Previous testimony   /   10 turns left');body(copy.juneQuestion,21);body(copy.juneAnswer,20);body('3 collected items   /   No turn spent',17);actions('Return to interview','Open evidence');break;
     case 'register':label('Username');field('');body(copy.username,15);label('Password');field('');body(copy.password,15);actions('Create account','Sign in');break;
     case 'login':label('Username');field('Alex');label('Password');field('••••••••••••••••');actions('Sign in','Create account');break;
     case 'brief':label('North Quay Logistics   /   Friday');body(copy.brief,17);body('No countdown. Switch between people and reread saved answers for free.',17);actions('Enter interview room');break;
     case 'evidence':label('2 collected   /   Free review');body('01    Incident summary');line(x,y-14,998,y-14);body('02    Appointment note',26);body(copy.note);actions('Back to interview');break;
     case 'history':label('Nora Reed   /   Previous testimony');body(copy.question,24);body(copy.answer,24);actions('Read again · Free','Back to interview');break;
     case 'confront':label('Nora Reed   /   11 turns left');body('Choose a collected item to present. A new exchange costs one turn even if it yields no new information.');body('●   Incident summary');body('○   Appointment note');actions('Present item · 1 turn','Cancel');break;
     case 'hint':label('Requested   /   Free');body(copy.hint,26);actions('Back to interview');break;
     case 'zero':label('0 turns left   /   Interview room');body(copy.zero,23);body('Evidence (2)     /     Saved testimony     /     Free hint');actions('Review transcript','Make accusation');break;
     case 'accuse':label('Select one person');body('○   Nora Reed       ●   Elias Ward       ○   June Park');label('Collected evidence   /   1 of 3 selected');body('☐   Incident summary');body('☑   Appointment note');body('You can submit with zero to three different items.');actions('Review accusation','Cancel');break;
     case 'confirm':label('Selected person');body('Elias Ward',29);label('Selected evidence   /   1 item');body('Appointment note');body('Confirming ends this attempt. You can go back and change your selection.');actions('Confirm accusation','Go back');break;
     case 'verdict':label('Attempt complete');body('Wrong culprit',33);body('You accused Elias Ward with the appointment note.');body('The full explanation is available when you are ready.');actions('Reveal solution','Return to profile');break;
     case 'reveal':label('Solution revealed   /   Completed attempt');body(copy.solution,19);actions('Review completed attempt');break;
     case 'archive':label('Read-only   /   Latest completed attempt');body('Accusation: Elias Ward      •      Verdict: Wrong culprit');body('Collected evidence     /     Incident summary, Appointment note');body('Full transcript     /     Nora Reed');body(copy.question,16);body(copy.answer,17);actions('Reveal solution','Return to profile');break;
     case 'restart':label('Active attempt   /   11 turns left');body('Start The Last Invoice again with 12 turns and the two initial documents. This replaces your active investigation.',25);actions('Keep playing','Confirm restart');break;
     case 'recovery':label('Examples of action feedback');body('Saving…     /     Submission is locked while saving.',16);body('Saved     /     Your response is in the transcript.',16);body('Save failed     /     No turn spent. Retry after checking the saved state.',16);body('Progress changed in another session. Refresh to see the saved attempt.',16);body('Your session has expired. Sign in to continue. Your saved progress is safe.',17);actions('Sign in');break;
   }
 }
 return finish();
}
