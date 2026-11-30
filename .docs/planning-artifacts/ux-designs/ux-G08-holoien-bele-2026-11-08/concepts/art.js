// All illustration coordinates use the same 400 × 400 print area.
function printArt(id, p) {
  const [paper, ink, accent, light] = p;
  const path = (d, fill, stroke='none', width=1) =>
    `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
  const rect = (x,y,w,h,c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
  const circle = (x,y,r,c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const repeat = (n, draw) => Array.from({length:n},(_,i)=>draw(i)).join('');
  const chair = c => path('M82 84l14 -6 38 135 127 -22 17 12 -9 13 -2 99 -11 3 -6 -97 -106 19 -21 99 -13 2 13 -106z M107 85l10 -2 35 122 -11 3z M132 81l10 -2 34 121 -10 2z M77 70l65 -12 8 13 -67 13z',c);
  switch(id) {
    case 0: return rect(0,0,400,400,light)+repeat(32,i=>path(`M0 ${i*13}l400 -65`,'none',paper,1))+chair(ink)+path('M0 339l400 -66','none',accent,5);
    case 1: return rect(0,0,400,400,paper)+repeat(15,i=>path(`M0 ${i*30}h400M${i*30} 0v400`,'none',light))+['#215985','#AF411D','#24594B'].map((c,i)=>path(`M-20 ${325+i*24}h70l103 -103h50l75 -75v-48l40 -40h100`,'none',c,10)+circle(278,99+i*24,10,c)+circle(278,99+i*24,5,paper)).join('');
    case 2: return rect(0,0,400,400,ink)+path('M177 0h45l159 344H20z',light)+[0,1,2].map(i=>`<g transform="translate(${36+i*94} 177) scale(.34)">${chair(ink)}</g>`).join('')+repeat(5,i=>path(`M${i*18-20} 0h42q-3 140 -62 ${242-i*24}z M${420-i*18} 0h-42q3 140 62 ${242-i*24}z`,i%2?accent:paper))+rect(0,344,400,56,ink);
    case 3: return rect(0,0,400,400,light)+`<g transform="rotate(-12 200 200)">`+rect(-65,87,550,237,ink)+repeat(23,i=>rect(i*24-68,94,13,8,paper)+rect(i*24-68,308,13,8,paper))+repeat(3,i=>`<svg x="${-60+i*178}" y="112" width="168" height="182" viewBox="0 0 168 182">${rect(0,0,168,182,light)}${path('M-40 80L130 0h75L-30 160z',paper)}<g transform="translate(${-10-i*28} ${-22-i*20}) scale(${.55+i*.12})">${chair(ink)}</g></svg>` )+'</g>';
    case 4: return rect(0,0,400,400,light)+repeat(10,i=>rect(i*38+12,22,23,339,i%3===0?accent:ink)+repeat(6,j=>rect(i*38+13+j*3.7,361,1.5,11+(i%3)*5,ink)))+repeat(8,j=>rect(10,38+j*37,380,22,j%3===0?'#BB903D':paper)+repeat(5,i=>rect((i*2+j%2)*38+12,38+j*37,23,22,(i*2+j%2)%3===0?accent:ink)));
    case 5: return rect(0,0,400,400,ink)+repeat(23,i=>path(`M-20 ${35+i*10} C 65 ${-150+i*13} 180 ${280+i*10} 252 ${130+i*7} S360 ${30+i*9} 427 ${60+i*12}`,'none',i===11?light:'#77B6AB',i===11?5:1.7));
    case 6: return rect(0,0,400,400,paper)+circle(201,196,182,ink)+rect(52,201,296,17,paper)+[93,182,271].map(x=>rect(x,144,31,49,paper)+rect(x+6,218,5,49,paper)).join('')+circle(327,338,26,accent);
    case 7: return rect(0,0,400,400,ink)+rect(38,68,324,219,light)+path('M38 210L245 68h88L38 268z',paper)+rect(38,233,324,11,ink)+rect(139,68,9,220,ink)+rect(251,68,9,220,ink)+path('M38 294h324l-75 78H0z',accent);
    case 8: return rect(0,0,400,400,light)+path('M0 156l72 -52 54 94 62 -98 64 68 73 -82 75 64v140l-75 -65 -73 88 -64 -77 -62 100 -54 -94 -72 55z',paper)+path('M72 104l54 94v138l-54 -94z M188 100l64 68v145l-64 -77z M325 86l75 64v140l-75 -65z',accent)+path('M0 156l72 -52v138L0 297z',ink);
    case 9: return rect(0,0,400,400,ink)+`<g transform="rotate(19 200 200)">`+path('M188 420Q216 213 194 19','none',light,4)+repeat(23,i=>{const y=42+i*14, w=10+Math.sin(i/28*Math.PI)*104;return path(`M201 ${y+17}Q${189-w} ${y+9} ${200-w} ${y-40}Q180 ${y-14} 201 ${y+17} M201 ${y+17}Q${213+w} ${y+9} ${202+w} ${y-37}Q223 ${y-14} 201 ${y+17}`,i%4===0?paper:light)})+'</g>';
  }
}
