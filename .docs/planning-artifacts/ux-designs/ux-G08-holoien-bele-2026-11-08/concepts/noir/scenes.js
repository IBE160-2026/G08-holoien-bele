const directions = [
  ['glass','Gjennom glasset','Du sitter overfor Nora. Les ansiktet og forklaringen før du velger neste spørsmål.'],
  ['record','Ordrett','Avhøret skrives ut som en løpende protokoll. Neste spørsmål føyes til rett etter siste svar.'],
  ['panels','Mellom rutene','Rom, ansikt, hender. Avhøret leses som en tegneserie, ett replikkpar om gangen.'],
  ['desk','Lysbordet','Vitneforklaringen og avtalen ligger fremme samtidig. Du kan sjekke ordlyden før du bruker et trekk.']
];
const question = 'Why did Martin want to meet you?';
const first = ['I left at 18:50 and went to my car.', 'I did not return to the office. I cannot', 'tell you what happened after I left.'];
const second = ['There was a disagreement over supplier transfers.', 'I called them short-term loans. Martin wanted to discuss', 'the paperwork before the morning review.'];
const previous = 'Walk me through your departure.';
const W=1200,H=740;
function scene(key, page, asked=false, replay=false) {
 const dark=key==='glass', black='#141414', white='#f6f6f6', paper='#ededed';
 const fg=dark?white:black,bg=dark?black:white;
 let parts=[];
 const put=v=>parts.push(v);
 const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
 const rect=(x,y,w,h,c,stroke='none')=>put('<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'" stroke="'+stroke+'"/>');
 const path=(d,c,stroke='none',width=1)=>put('<path d="'+d+'" fill="'+c+'" stroke="'+stroke+'" stroke-width="'+width+'"/>');
 const text=(x,y,s,z=20,c=fg,font='Arial',weight=400,extra='')=>put('<text x="'+x+'" y="'+y+'" fill="'+c+'" font-family="'+font+'" font-size="'+z+'" font-weight="'+weight+'" '+extra+'>'+esc(s)+'</text>');
 const rule=(x,y,w,c=fg)=>path('M'+x+' '+y+'h'+w,'none',c);
 const photo=(which,x,y,w,h,view)=>put('<svg x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" viewBox="'+view+'" preserveAspectRatio="xMidYMid slice"><image width="1200" height="'+(which==='room'?512:480)+'" href="'+stills[which]+'" preserveAspectRatio="none"/></svg>');
 const mono='Courier New,monospace',serif='Georgia,serif',sans='Arial,sans-serif';
 const tag=(x,y,s,c=fg)=>text(x,y,s,15,c,mono,700);
 const lines=(x,y,ls,z,c=fg,font=serif,step=z*1.3)=>ls.forEach((s,i)=>text(x,y+i*step,s,z,c,font));
 function link(action,draw){put('<a href="#'+action+'" data-action="'+action+'" aria-label="'+esc(actionLabels[action]||action)+'">');draw();put('</a>')}
 const lineLink=(x,y,label,action,c=fg,font=sans)=>link(action,()=>{rect(x-5,y-22,Math.max(135,label.length*10),32,'transparent');text(x,y,label,18,c,font,700);});
 function button(x,y,w,label,action,fill=fg,color=bg){link(action,()=>{rect(x,y,w,48,fill);text(x+16,y+31,label,19,color,sans,700)})}
 function heading(a,b){text(45,46,a,20,fg,sans,700);text(968,46,b,16,fg,mono);rule(45,66,1110)}
 const turns=asked?10:11,answer=asked&&!replay?second:first,prompt=asked&&!replay?question:previous;
 const nextAction=asked?'replay':'ask',nextLabel=asked?'Reread first answer · Free':question;
 const fullLabel=asked?nextLabel:nextLabel+'   /   1 turn';
 function filmProfile(){photo('room',0,0,1200,740,'0 260 1200 248');rect(0,0,1200,740,'#101010dc');
   text(68,135,'Alex',90,white,serif);rule(70,168,1060,'#777');tag(72,236,'ACTIVE INVESTIGATION',white);text(70,335,'The Last Invoice',74,white,serif);
   text(74,389,turns+' turns left     /     2 collected documents',23,white);button(74,432,258,'Resume interview  →','game',white,black);
   rule(70,556,1060,'#777');tag(72,609,'LATEST COMPLETED ATTEMPT',white);text(72,652,'The Last Invoice   /   Read-only record',25,white,serif)}
 function filePage(){rect(0,0,1200,740,'#c3c3c3');rect(210,29,806,692,'#969696');rect(201,21,806,692,'#fafafa');
   for(let y=55;y<700;y+=32)put('<circle cx="220" cy="'+y+'" r="4" fill="#bbb"/>');
   path('M274 45V680','none','#b9b9b9');rule(295,102,665);tag(297,82,'NORTH QUAY  /  INTERVIEW REGISTER');}
 function deskCard(x,y,w,h,angle,head,draw){
   put('<g transform="translate('+x+' '+y+') rotate('+angle+')">');rect(7,8,w,h,'#777');rect(0,0,w,h,'#fbfbfb','#333');rule(24,64,w-48,'#666');tag(24,40,head);draw();put('</g>');
 }
 rect(0,0,W,H,bg);
 if(key==='glass'){
   if(page==='profile')filmProfile();
   else if(page==='landing'){
     photo('room',0,0,1200,740,'0 0 1200 512');rect(0,0,1200,740,'url(#fade)');
     text(64,237,'The Last',94,white,serif);text(61,338,'Invoice',122,white,serif);lines(68,407,['A murder at North Quay Logistics.','Three people waiting to speak.'],23,white,sans,33);
     button(68,506,237,'Open the case   →','game',white,black);
   }else{
     photo('room',0,0,1200,526,'0 0 1200 512');rect(0,0,1200,526,'url(#fade)');
     tag(45,52,'NORA REED   /   BUSINESS PARTNER',white);rect(1004,22,152,44,'#161616');tag(1022,50,turns+' TURNS LEFT',white);
     text(46,275,prompt,23,white,serif);
     lines(45,327,answer,asked&&!replay?23:29,white,serif,38);
     rect(0,526,1200,214,black);tag(45,573,asked?'SAVED EXCHANGES':'ASK NORA',white);rule(45,595,1110,'#777');
     link(nextAction,()=>{rect(43,609,1105,84,'#222');text(66,660,nextLabel,32,white,serif);tag(1010,656,asked?'FREE  ↗':'1 TURN  ↗',white)});
   }
 }else if(key==='record'){
   filePage();if(page==='landing'){
     tag(298,169,'CASE FILE  /  NORTH QUAY LOGISTICS');text(290,286,'The Last',91,black,mono,700);text(292,381,'Invoice.',91,black,mono,700);
     lines(299,450,['Martin Hale was found dead at 19:10.','Three statements are ready to take.'],22,black,mono,33);
     button(299,564,284,'Begin the transcript  →','game');
   }else if(page==='profile'){
     text(297,177,'Player index',49,black,mono,700);text(298,228,'Account holder    Alex',24,black,mono);
     rule(298,263,650);tag(299,310,'OPEN FILE');text(299,365,'The Last Invoice',38,black,mono);
     text(299,410,turns+' turns left   /   2 documents',21,black,mono);button(299,450,229,'Resume file   →','game');
     rule(298,552,650);tag(299,592,'CLOSED FILE');text(299,636,'Latest completed attempt · Read only',20,black,mono);
   }else{
     text(295,154,'Statement of Nora Reed',39,black,serif,700);tag(298,191,'BUSINESS PARTNER   /   '+turns+' TURNS LEFT');
     let y=245;tag(248,y,'01');tag(298,y,'Q.');text(341,y,previous,21,black,mono);
     tag(248,y+45,'02');tag(298,y+45,'A.');lines(341,y+45,first,20,black,mono,29);
     if(asked){rule(298,384,660);tag(298,424,'Q.');text(341,424,question,19,black,mono);
       tag(298,462,'A.');lines(341,462,['There was a disagreement over supplier transfers.','I called them short-term loans. Martin wanted to','discuss the paperwork before the morning review.'],18,black,mono,25);
       if(replay)tag(298,564,'FIRST ANSWER REOPENED ABOVE · FREE');
     }else{rule(298,401,660);text(298,445,'End of saved testimony.',18,'#505050',mono)}
     tag(298,600,asked?'READ FROM THE RECORD':'NEXT LINE');button(298,619,665,fullLabel,nextAction);
   }
 }else if(key==='panels'){
   if(page==='landing'){
     photo('strip',0,0,1200,495,'0 0 1200 480');rect(0,495,1200,245,black);
     text(36,586,'THE LAST INVOICE',81,white,sans,900,'letter-spacing="-3"');text(40,654,'One murder. Three statements. Twelve turns.',24,white,serif);button(871,620,282,'Enter the first panel  →','game',white,black);
   }else if(page==='profile'){
     text(33,91,'ALEX’S CASES',66,black,sans,900);rule(35,111,1129);
     photo('strip',35,146,685,312,'0 0 397 355');photo('strip',738,146,427,312,'806 126 390 310');
     text(36,516,'THE LAST INVOICE',40,black,sans,900);text(740,510,'CLOSED ISSUE',31,black,sans,900);
     text(37,566,'Active attempt  /  '+turns+' turns left',22);text(740,559,'Latest attempt · Read only',20);
     button(36,612,250,'Resume this issue  →','game');
   }else{
     text(30,63,'NORA REED',47,black,sans,900);tag(934,54,turns+' TURNS LEFT');
     photo('strip',26,88,1148,370,'0 0 1200 480');rect(42,108,451,48,white,black);text(57,139,prompt,21,black,serif,700);
     path('M350 447l24 -44 18 44z',white,black,2);
     rect(33,446,1134,112,white,black);
     lines(55,479,answer,22,black,serif,28);
     tag(34,605,asked?'READ BACK':'NEXT PANEL');link(nextAction,()=>{rect(33,625,1133,78,black);text(54,674,nextLabel,30,white,serif,700);tag(1032,671,asked?'FREE →':'1 TURN →',white)});
   }
 }else{
   rect(0,0,1200,740,'#bababa');rect(0,0,1200,740,'url(#dots)');rect(0,0,1200,70,black);
   tag(32,43,'NORTH QUAY   /   EVIDENCE DESK',white);tag(913,43,page==='game'?turns+' TURNS LEFT':'THE LAST INVOICE',white);
   if(page==='landing'){
     deskCard(192,190,682,395,-7,'POLICE CASE FILE',()=>{text(24,168,'THE LAST',82,black,serif,700);text(24,252,'INVOICE',82,black,serif,700);text(24,320,'North Quay Logistics',25,black,mono)});
     deskCard(805,187,299,283,6,'CONTENTS',()=>{lines(23,116,['Incident summary','Appointment note'],21,black,mono,44);text(23,242,'2 initial documents',17,black,mono)});
     button(792,558,283,'Open the folder  →','game');
   }else if(page==='profile'){
     deskCard(82,169,629,402,-3,'ALEX  /  ACTIVE FILE',()=>{text(27,153,'The Last Invoice',53,black,serif,700);text(28,222,turns+' turns left',33,black,mono);text(28,270,'2 documents collected',22,black,mono);button(28,320,279,'Return to the desk  →','game')});
     deskCard(782,202,331,303,5,'FILED  /  READ ONLY',()=>{lines(25,125,['Latest completed','investigation'],28,black,serif,35);text(25,238,'The Last Invoice',22,black,mono)});
   }else{
     deskCard(55,136,638,398,-2,'STATEMENT  /  NORA REED',()=>{text(24,112,prompt,22,black,serif,700);lines(24,172,answer,asked&&!replay?19:24,black,serif,34);rule(24,328,587,'#999');text(24,363,'Business partner   ·   Saved testimony',18,black,mono)});
     deskCard(750,141,383,369,4,'COLLECTED  /  APPOINTMENT NOTE',()=>{lines(25,125,['19:00 - Nora.','Discuss the supplier','transfers. Full payment','review tomorrow, 08:00.'],23,black,serif,38);text(25,319,'Source: note supplied by June',16,black,mono)});
     rect(0,564,1200,176,'#282828');tag(41,608,asked?'PREVIOUS TESTIMONY':'QUESTION FOR NORA',white);link(nextAction,()=>{rect(40,630,1120,74,'#f3f3f3');text(60,677,nextLabel,29,black,serif,700);tag(1015,675,asked?'FREE  →':'1 TURN  →',black)});
   }
 }
 const defs='<defs><linearGradient id="fade"><stop stop-color="#080808" stop-opacity=".97"/><stop offset=".49" stop-color="#080808" stop-opacity=".82"/><stop offset=".73" stop-color="#080808" stop-opacity=".05"/></linearGradient><pattern id="dots" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".8" fill="#888"/></pattern></defs>';
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 740" role="group" aria-label="'+esc(key+' / '+page)+'"><title>'+esc(directions.find(d=>d[0]===key)[1]+' / '+page)+'</title>'+defs+parts.join('')+'</svg>';
}
const actionLabels={game:'Open interview',ask:'Ask a new question for one turn',replay:'Reread the first answer for free'};
