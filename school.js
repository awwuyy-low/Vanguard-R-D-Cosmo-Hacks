/* School Tycoon • cutaway campus. All art is drawn locally on canvas. */
(() => {
  'use strict';
  const slope=.455, TAU=Math.PI*2, PI=Math.PI;
  const project=(x,y,z=0)=>[x-y,(x+y)*slope-z];
  const mix=(a,b,p)=>a+(b-a)*p;
  const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(n,b));
  const hue=['#ff6948','#228ded','#f4b522','#9556dd','#16bf94','#ef559f'];
  const paper='#fffbe9', ink='#303c52', white='#fffef2', shadow='#25395b2a';
  const woods=['#ffda91','#d29659','#bb7246'];
  const dark=['#486178','#354659','#25384b'];
  const cream=['#fffbda','#f8d793','#d6a567'];
  const aqua=['#8ee9df','#35b8ba','#238891'];
  const chair=['#69d4e8','#369bbe','#24669e'];
  const leaf=['#6bd755','#44b84f','#15835a'];
  const reds=['#ff9378','#fc6646','#b74143'];
  const lime=['#b4e14c','#86c435','#509851'];
  const gray=['#fff9ee','#d7e5ed','#8eaabe'];
  const sky=['#b9e7f4','#6dc7dd','#4493b9'];
  const roof=['#68b5e3','#397dc5','#3455a4'];
  const lineColor='#29314e40';
  let c,seed;
  function rnd(){ seed=(Math.imul(seed,1664525)+1013904223)>>>0; return seed/4294967296; }
  function pick(a){return a[Math.floor(rnd()*a.length)]}
  function line(pts,col,w=.05,closed=false,fill=false){
    c.beginPath(); c.moveTo(...pts[0]);
    for(let i=1;i<pts.length;i++) c.lineTo(...pts[i]);
    if(closed)c.closePath();
    if(fill){c.fillStyle=fill;c.fill();}
    if(col){c.lineWidth=w;c.strokeStyle=col;c.stroke();}
  }
  function poly(pts,fill,col,w=.028){line(pts,col,w,true,fill)}
  function path3(pts,col,w){line(pts.map(p=>project(...p)),col,w)}
  function oval(a,b,rx,ry,col,stroke,w=.03){
    c.beginPath(); c.ellipse(a,b,rx,ry,0,0,TAU);c.fillStyle=col;c.fill();
    if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke();}
  }
  function spot(x,y,z,r,h,col,stroke,w){oval(...project(x,y,z),r,h,col,stroke,w)}
  function shade(x,y,z,r,h=.38*r){spot(x,y,z,r,h,shadow)}
  function g(x,y,a,b,start,end){
    const gr=c.createLinearGradient(x,y,a,b); gr.addColorStop(0,start);gr.addColorStop(1,end);return gr;
  }
  function tile(x,y,w,d,z,col,stroke,lw=.024){
    poly([[x,y,z],[x+w,y,z],[x+w,y+d,z],[x,y+d,z]].map(p=>project(...p)),col,stroke,lw)
  }
  function box(x,y,z,w,d,h,pal,edge=lineColor,e=.024){
    const A=project(x,y,z+h), B=project(x+w,y,z+h),C=project(x+w,y+d,z+h),D=project(x,y+d,z+h);
    poly([D,C,project(x+w,y+d,z),project(x,y+d,z)],pal[1],edge,e);
    poly([B,C,project(x+w,y+d,z),project(x+w,y,z)],pal[2],edge,e);
    poly([A,B,C,D],pal[0],edge,e);
  }
  function panelX(x,y,z,w,h,col,stroke){poly([[x,y,z],[x+w,y,z],[x+w,y,z+h],[x,y,z+h]].map(p=>project(...p)),col,stroke)}
  function panelY(x,y,z,w,h,col,stroke){poly([[x,y,z],[x,y+w,z],[x,y+w,z+h],[x,y,z+h]].map(p=>project(...p)),col,stroke)}
  function base(x,y,w,d,z=0,depth=.27){
    tile(x-depth,y-.04,w+depth,d+depth,z,'#50383b18');
    tile(x-.09,y+.03,w+.12,d+.09,z,'#4236401d');
  }
  function foam(x,y,z,r,pal){
    const [a,b]=project(x,y,z);
    oval(a,b,r,r*.91,pal[2],'#183d3c40',.035);
    oval(a+r*.05,b-r*.14,r*.95,r*.78,pal[1]);
    oval(a+r*.18,b-r*.43,r*.7,r*.48,pal[0]);
    oval(a+r*.24,b-r*.65,r*.32,r*.18,'#ffffd961');
  }
  function bush(x,y,r,flower=false){
    shade(x-.12,y+.2,-.65,r*1.27);
    foam(x,y,-.65+r*.60,r,flower?leaf:lime);
    if(flower) for(let i=0;i<6;i++){
      const [a,b]=project(x,y,-.65+r*.60);
      oval(a+r*(rnd()-.5)*1.5,b+r*(rnd()-.85),.085,.08,pick(['#fffbea','#ffd13c','#ff9c82']));
    }
  }
  function tree(x,y,s=1){
    c.save(); c.translate(...project(x,y,-.65));c.scale(s,s);
    oval(-.68,.08,1.96,.73,'#10565339'); oval(-.25,.01,1.35,.5,'#10565339');
    box(-.19,-.19,0,.38,.38,2,['#e4a35d','#be704c','#85473e']);
    line([[0,-.97],[-.62,-1.64]],'#a45f40',.18);
    const l=pick([[ '#b8e451','#70c93f','#23884b'],leaf,['#98e75b','#55c654','#22834f'],['#64da88','#37b86d','#197b59']]);
    foam(0,0,2.2,1.31,l);
    foam(-.66,0,2.2,.87,l); foam(.75,0,2.45,.92,l);
    foam(0,0,3.2,1.24,l);
    for(let i=0;i<14;i++){
      const u=rnd()*2.15-1,r=rnd()*.09+.045;
      oval(u,-2-rnd()*1.8,r,r*.65,pick(['#e1ff9c6f','#1f663f30']));
    }
    c.restore();
  }
  function bench(x,y){
    base(x,y,2.8,.86,-.65,.4);
    for(let j of [.2,2.4])box(x+j,y,-.65,.18,.75,.57,dark);
    for(let i=0;i<3;i++)box(x,y+.29*i,-.09,2.8,.24,.1,woods);
    for(let j of [.2,2.4])box(x+j,y,0,.15,.1,.65,dark);
    for(let j of [.2,.52])box(x,y+.08,j,2.8,.11,.25,woods);
  }
  function lamp(x,y){
    shade(x-.2,y+.2,-.65,.5);
    box(x-.15,y-.15,-.65,.3,.3,.4,dark);
    path3([[x,y,-.4],[x,y,1.77]],ink,.12);
    box(x-.23,y-.23,1.74,.46,.46,.11,dark);
    box(x-.18,y-.18,1.85,.36,.36,.53,cream);
    box(x-.27,y-.27,2.38,.54,.54,.09,dark);
  }
  function fence(x,y,w){
    base(x,y,w,.26,-.65,.38);
    for(let i of [-.44,.06])box(x,y,i,w,.09,.12,woods);
    for(let i=0;i<w;i+=.46){
      box(x+i,y+.06,-.65,.29,.13,1.02,cream);
      box(x+i,y+.05,.37,.29,.16,.055,gray);
    }
  }
  function flowers(x,y,w){
    base(x,y,w,1,-.65,.43);
    box(x,y,-.65,w,1,.28,reds);
    box(x-.04,y-.04,-.39,w+.08,1.08,.094,cream);
    tile(x+.05,y+.05,w-.1,.9,-.28,'#548131');
    for(let j=0;j<2;j++)for(let i=.23;i<w-.02;i+=.32){
      const a=x+i,b=y+.26+j*.41;
      foam(a,b,-.16,.231,leaf);
      const col=pick([paper,'#ff6479','#ffbb38','#f66a3b']);
      spot(a,b,.014,.145,.123,col);
      spot(a,b,.056,.064,.055,'#ffe95c');
    }
  }
  function terrain(wing){
    c.fillStyle=g(-33,-2,21,28,'#a7e05d','#71cf77');c.fillRect(-140,-105,280,255);
    for(let i=0;i<2800;i++){
      const a=rnd()*96-48,b=rnd()*52-14;
      if(rnd()<.21){
        line([[a-.14,b-.09],[a,b],[a+.07,b-.18]],'#267d4b35',.058);
        line([[a+.16,b],[a+.29,b-.12]],'#267d4b35',.048);
      }else oval(a,b,.04+rnd()*.22,.025+rnd()*.08,pick(['#e4ff843a','#25775315','#f6ffaf47']));
    }
    // Perimeter paths and junctions.
    function pave(x,y,w,h){
      tile(x-.11,y-.11,w+.22,h+.22,-.65,'#82ac60');
      tile(x,y,w,h,-.65,'#f6e7bf','#fff5d7',.09);
      for(let u=0;u<w;u+=1.4)path3([[x+u,y,-.65],[x+u,y+h,-.65]],'#ccb48a74',.036);
      for(let v=0;v<h;v+=1.4)path3([[x,y+v,-.65],[x+w,y+v,-.65]],'#ccb48a74',.036);
    }
    pave(-4.4,-3.7,40.6,2.8);pave(-4.4,-.9,2.8,30.8);pave(32.6,-.9,2.8,30.8);
    pave(-4.4,27.1,39.8,2.8); pave(15.6,29.9,2.8,24); pave(-36,16.9,31.6,2.8);pave(35.4,11.7,28,2.8);
    if(wing){
      pave(39.6,14.5,2.8,9.8);
      pave(35.4,21.5,4.2,2.8);
    }
    // Painted schoolyard court.
    tile(-22,2,15,11,-.65,'#eb9972','#ffdeb0',.16);
    tile(-21.35,2.65,13.7,9.7,-.65,'#4dbeb3','#fffae4',.085);
    for(const x of [-21.3,-10.7])tile(x,5.7,3,3.6,-.65,'#e89d73',white,.09);
    for(const x of [-18.3,-14.5,-10.7])spot(x,7.5,-.65,1.76,.8,'#fff0',white,.08);
    path3([[-14.5,2.7,-.65],[-14.5,12.3,-.65]],white,.08);
    for(const x of [-21.6,-7.35]){
      path3([[x,7.5,-.65],[x,7.5,1.6]],ink,.12);
      box(x,6.6,1.25,.09,1.8,1.25,gray);
      spot(x+.34,7.5,1.55,.4,.2,'#fff0','#ff6643',.08);
    }
    spot(-10.59,10.13,-.39,.28,.26,'#de7536',ink);
    path3([[-10.78,10.13,-.21],[-10.52,10.13,-.37],[-10.34,10.13,-.55]],ink,.043);
    for(const x of [-21.6,-16.7,-11.8])fence(x,13.79,4.85);
    for(const x of [-2,3,8,13,18,23,28,33])fence(x,-4.5,5);
    for(const i of [3,8,13,18,23]){
      if(!wing||i<13){
        if(i%2===0)bench(37,i);
        else if(i!==13)flowers(36.66,i,3.3);
        lamp(36,i+.5);
      }
      lamp(-4.85,i-1.6);
    }
    for(const i of [1,7,13,21,27])i===7||i===21?flowers(i,30.43,3.9):bench(i,30.75);
    const trees=[];
    for(let i=-25;i<=48;i+=2.7){
      trees.push([i,-6-rnd()*6],[i,34+rnd()*6]);
      if(i<11||i>17)trees.push([41+rnd()*6,i]);
      if(i<1||i>20)trees.push([-6-rnd()*6,i]);
    }
    for(let i=0;i<140;i++){
      const a=rnd()*46-7,b=rnd()*34-5;
      if(a<-4.7&&b<15&&b>0||b>16&&b<20&&a<0)continue;
      if(a<-5||a>40||b<-5.25||b>32.75)bush(a,b,.38+rnd()*.53,rnd()>.62);
    }
    trees.sort((p,q)=>p[0]+p[1]-q[0]-q[1]).forEach(([a,b])=>tree(a,b,.73+rnd()*.47));
    for(let i=0;i<32;i+=1.86){
      if(i<15||i>19)bush(i,26.8,.63,true);
      if(i<25&&(i<10||i>14))bush(31.8,i,.61,true);
    }
    // Foundation, low blue skirting, front steps and planting strip.
    for(let i=0;i<8;i++)tile(-.32-i*.2,.33,31.1,26+i*.04,-.63,'#163d6520');
    box(-.25,-.25,-.7,31.5,26.5,.45,roof);
    box(-.29,-.29,-.25,31.58,26.58,.23,gray);
    for(let i=0;i<3;i++){
      box(15.45,26+.38*i,-.7,3.3,.47,.69-.22*i,gray);
      box(31+.38*i,10.6,-.7,.47,3.3,.69-.22*i,gray);
    }
  }
  const lessons=[[0,0],[8,0],[0,9.6],[8,9.6],[0,19.2],[8,19.2]];
  function pot(x,y,z=0,s=1){
    c.save();c.translate(...project(x,y,z));c.scale(s,s);
    shade(0,0,0,.54);box(-.26,-.26,0,.52,.52,.53,reds);box(-.31,-.31,.4,.62,.62,.13,cream);
    for(let i=0;i<8;i++){
      const a=rnd()*1.05-.54,b=-.75-rnd()*.82;
      line([[0,-.5],[a,b]],'#287553',.08);oval(a,b,.15,.24,pick(['#33a463','#73cc4a','#1ba575']));
    } c.restore();
  }
  function outer(x,y,w,left){
    let T=(a,b,h)=>left?panelY(x+a,y+b,h,w,1.03,'#86d8db'):panelX(x+b,y+a,h,w,1.03,'#98e3e3');
    if(left)box(x-.27,y,0,.27,w,3.02,['#fffaf0','#a4b6d3','#a9c6d6']);
    else box(x,y-.27,0,w,.27,3.02,['#fffaf0','#f8f5e4','#b8cad6']);
    T(.01,0,0);
    function bar(z,h,p){
      left?box(x-.29,y,z,.39,w,h,p):box(x,y-.29,z,w,.39,h,p);
    }
    bar(0,.16,dark);bar(1.02,.09,gray);bar(3,.18,roof);
    for(let i=.72;i<w-1.55;i+=2.52){
      function frame(a,b,z,W,D,H,p){
        left?box(x+b,y+a,z,D,W,H,p):box(x+a,y+b,z,W,D,H,p);
      }
      frame(i,0,1.06,1.96,.125,1.7,gray);
      const pane=left?panelY:panelX;
      const px=(a,u)=>left?[x+.13,y+a,u]:[x+a,y+.13,u];
      pane(...px(i+.08,1.16),1.79,1.48,'#7ac7ee','#5988a6');
      pane(...px(i+.08,1.16),1.79,.41,'#bcf3ff');
      path3([px(i+.18,1.36),px(i+.79,2.47)],'#ffffff59',.16);
      path3([px(i+1.04,1.36),px(i+1.67,2.47)],'#ffffff59',.08);
      frame(i+.94,.13,1.14,.09,.07,1.52,gray);
      frame(i,.13,2.22,1.9,.08,.07,gray);
      frame(i-.09,0,1.03,2.14,.32,.1,gray);
    }
  }
  function schoolChair(x,y,p=chair,z=0){
    for(let a of [-.18,.15])box(x+a,y+.11,z,.08,.08,.49,dark);
    box(x-.32,y-.28,z+.4,.64,.58,.107,p);
    box(x-.32,y+.25,z+.5,.64,.11,.43,p);
  }
  function book(x,y,z,col){
    tile(x-.02,y+.04,.45,.32,z,shadow);
    box(x,y,z,.44,.32,.056,[col,paper,paper]);
    tile(x+.1,y+.06,.24,.058,z+.058,'#ffffffb8');
  }
  function desk(x,y,p){
    base(x,y,2.21,1.36);
    for(let i of [.1,2.02]){
      box(x+i,y+.08,0,.087,.69,.74,dark);
    }
    for(let i of [.55,1.64])schoolChair(x+i,y+1.13,p);
    box(x,y+.78,.43,2.18,.09,.34,woods);
    box(x,y,.73,2.2,.92,.13,woods);
    if(rnd()>.34)book(x+.19,y+.28,.86,pick([white,...hue]));
    if(rnd()>.34)book(x+1.37,y+.27,.86,white);
  }
  function blackboard(x,y,id){
    const col=['#176761','#215d76','#465471','#187266','#4f5c89','#8464a2'][id];
    const chalk='#fffee0',sun='#ffc450';
    const pt=(s,t)=>[x+2.03+s,y+.42,.96+t];
    box(x+1.86,y+.21,.79,4.17,.19,1.8,woods);
    panelX(x+1.98,y+.41,.9,3.94,1.56,col,'#2c3c4b');
    if(id===0){
      path3([pt(.34,.19),pt(.89,1.18),pt(1.39,.19),pt(.34,.19)],chalk,.055);
    }else if(id===1){
      spot(...pt(.91,.77),.54,.5,'#59a2cc',chalk,.046);
      spot(...pt(.71,.94),.22,.16,'#98d473');
      spot(...pt(1.09,.62),.19,.23,'#98d473');
      path3([pt(.29,.84),pt(.22,.68),pt(1.52,.68),pt(1.46,.85)],chalk,.038);
    }else if(id===2){
      path3([pt(.67,1.16),pt(.67,.83),pt(.3,.24),pt(1.36,.24),pt(.95,.83),pt(.95,1.16)],chalk,.061);
      path3([pt(.59,1.16),pt(1.06,1.16)],chalk,.054);
      path3([pt(.57,.43),pt(1.085,.43)],'#62e8eb',.141);
      spot(...pt(1.27,.98),.093,.091,'#80eb88');
    }else if(id===3){
      path3([pt(.16,.25),pt(.51,.89),pt(.83,.51),pt(1.26,1.16),pt(1.71,.25),pt(.16,.25)],'#91df87',.066);
      spot(...pt(.76,1.06),.17,.16,sun);
    }else if(id===4){
      for(let i=0;i<5;i++)path3([pt(.28,.32+i*.148),pt(1.56,.32+i*.148)],'#a3b3db',.035);
      for(const u of [.51,1.11]){
        spot(...pt(u,.31+(u-.51)*.35),.162,.099,chalk);
        path3([pt(u+.13,.31+(u-.51)*.35),pt(u+.13,1.19)],chalk,.066);
      }
      path3([pt(.65,1.14),pt(1.24,1.19)],chalk,.123);
    }else{
      spot(...pt(.98,.78),.38,.39,sun);
      path3([pt(.21,.53),pt(.34,.46),pt(1.62,1.04),pt(1.51,1.11)],chalk,.069);
      for(let i=0;i<3;i++)spot(...pt(.25+i*.253,1.17),.055,.053,chalk);
    }
    for(let i=0;i<3;i++)path3([pt(1.85,1.13-.31*i),pt(2.55+rnd(),1.13-.31*i)],'#eef9dfa6',.066);
    box(x+2.06,y+.39,.85,3.83,.16,.065,woods);
  }
  // Twenty places in each campaign classroom. The front two rows leave
  // room for the teacher and a demonstration bench to the right.
  function lessonDesk(x,y,row,col,p){
    const a=x+.36+2.53*col,b=y+1.63+1.21*row;
    base(a,b,2.2,1.08);
    for(const i of [.11,1.97]){
      box(a+i,b+.06,0,.1,.54,.74,dark);
    }
    for(let i of [.55,1.64])schoolChair(a+i,b+.87,p);
    box(a,b+.57,.43,2.16,.09,.33,woods);
    box(a,b,.7,2.2,.65,.12,woods);
    for(let i of [.55,1.64]){
      book(a+i-.23,b+.15,.82,pick([paper,paper,...hue]));
      if(rnd()>.52)tile(a+i+.25,b+.15,.053,.28,.829,ink);
    }
  }
  function lessonSeat(st){
    const [x,y]=lessons[st.group],i=st.order??st.id%20;
    const row=i<8?Math.floor(i/4):2+Math.floor((i-8)/6);
    const col=i<8?Math.floor(i%4/2):Math.floor((i-8)%6/2);
    return [x+.91+2.53*col+1.09*(i%2),y+2.5+1.21*row];
  }
  function room(x,y,id,phase,cutaway){
    const palettes=[aqua,chair,reds,lime,chair,aqua], p=palettes[id];
    const parquet=[
      ['#f6cb89','#ffdb95','#ffdf9e','#f6ce88'],['#f5ce98','#ffdda8','#f2c991'],
      ['#ffceaa','#ffca98','#ffdaa8'],['#ffdf99','#f7d295','#ffdb85'],
      ['#e9c69e','#ffd79e','#f5ce93'],['#fec9ab','#ffdab2','#ffda9e']
    ][id];
    for(let j=0;j<12;j++) {
      tile(x,y+j*.56,8,.56,0,pick(parquet),'#d19b6e60');
      for(let i=(j%2)*1.46;i<8;i+=3.2)
        path3([[x+i,y+j*.56,0],[x+i,y+j*.56+.55,0]],'#d59a654a',.03);
    }
    if(y)box(x,y,0,8,.185,cutaway?.52:2.61,['#fffbec','#fff1cb','#d9ae78']);
    box(x,y+.12,.02,8,.09,cutaway?.43:.86,p);
    if(x)box(x,y,.01,.18,6.8,1.23,gray);
    tile(x,y,.72,6.8,.01,'#48294b21');
    tile(x,y,8,.72,.01,'#48294b15');
    // Lower the corridor partition when the lunch line reaches it. Keep
    // advancing the same scenery seed so books and plants don't jump.
    if(cutaway){c.save();c.globalAlpha=0;}
    blackboard(x,y,id);
    spot(x+6.71,y+.22,2.04,.396,.425,paper,ink,.082);
    path3([[x+6.71,y+.22,2.31],[x+6.71,y+.22,2.04],[x+6.94,y+.22,2.04]],ink,.06);
    // Teacher's cabinet and a row of colourful books.
    box(x+.29,y+.21,0,1.38,.66,1.8,woods);
    for(let j of [.3,1.03]){
      panelX(x+.38,y+.88,j,1.17,.61,'#975637');
      for(let i=0;i<6;i++)box(x+.43+i*.18,y+.8,j,.135,.23,.29+rnd()*.27,[white,pick(hue),ink]);
    }
    pot(x+7.45,y+.68,0,.9);
    if(cutaway){c.restore();box(x,y,.52,8,.28,.09,gray);}
    if(phase){
      for(let row=0;row<4;row++)
        for(let col=0;col<(row<2?2:3);col++)lessonDesk(x,y,row,col,p);
    }else{
      for(let row=0;row<3;row++)for(let col=0;col<3;col++){
        if(row===0&&col===2)continue;
        desk(x+.35+col*2.55,y+1.42+1.73*row,p);
      }
    }
    base(x+5.5,y+1.24,1.93,.96);
    box(x+5.58,y+1.24,0,1.82,.88,.86,woods);
    box(x+5.48,y+1.22,.85,2.02,.99,.11,cream); book(x+5.73,y+1.46,.97,reds[1]);
    if(id===1||id===5){
      box(x+6.81,y+1.46,.96,.17,.15,.41,woods);
      spot(x+6.91,y+1.51,1.53,.37,.362,id===1?'#42b5db':'#fb964a',ink,.043);
      spot(x+6.96,y+1.44,1.68,.16,.12,id===1?'#9fe752':'#fecd65');
    }else if(id===2||id===4){
      box(x+6.56,y+1.37,.96,.64,.21,.6,dark);
      panelX(x+6.59,y+1.59,1.03,.57,.46,'#83d2f7');
      box(x+6.56,y+1.58,.96,.64,.4,.07,dark);
    }else spot(x+6.97,y+1.54,1.12,.145,.17,'#fa5548');
    // Cut-through partition, doorway, open door.
    for(const [u,w] of [[0,5.54],[7.07,.93]]){
      box(x+u,y+6.57,0,w,.245,.49,p);
      box(x+u,y+6.53,.47,w,.32,.105,gray);
    }
    for(let i of [5.4,7.03])box(x+i,y+6.57,0,.14,.22,1.84,woods);
    tile(x+5.55,y+6.52,1.5,.48,.01,woods[0]);
    if(phase==='lessons'||phase==='evening'){
      box(x+5.54,y+6.6,0,1.49,.12,1.78,p);
      panelX(x+5.68,y+6.74,.87,1.21,.73,'#caf8fb');
      spot(x+5.72,y+6.77,.7,.07,.07,paper);
    }else{
      box(x+7.04,y+6.74,0,.12,1.1,1.78,p);
      panelY(x+7.17,y+6.84,.87,.85,.73,'#caf8fb');
      spot(x+7.19,y+7.62,.77,.07,.07,paper);
    }
  }
  function kitchen(closed){
    tile(16,0,15,4,.01,'#85cfef');
    base(16.35,.42,14,1.46);
    for(let i=0;i<3;i++){
      const x=16.4+i*1.37;
      box(x,.3,0,1.32,1.23,2.48,gray);
      panelX(x+.1,1.55,.89,1.12,1.43,'#45698a');
      for(let j=0;j<3;j++){
        panelX(x+.17,1.57,.94+j*.43,.98,.08,'#c0efea');
        for(let k=0;k<4;k++)panelX(x+.22+k*.234,1.58,1.02+j*.43,.16,.24,pick(hue));
      }
      box(x+.08,1.55,.31,.12,.31,.64,dark);
    }
    box(20.51,.22,0,10.35,1.32,.97,aqua);
    box(20.49,.2,.95,10.43,1.38,.135,gray);
    for(let i=0;i<8;i++)box(20.61+i*1.28,1.51,.16,1.19,.11,.68,gray);
    for(const x of [21.6,22.85,24.1,25.35]){
      spot(x,.95,1.1,.63,.29,ink);
      box(x-.27,.69,1.1,.54,.54,.43,gray);
      spot(x,.95,1.54,.39,.17,'#65778d');
      spot(x,.95,1.58,.31,.115,reds[0]);
    }
    box(20.85,.15,2.42,5.42,1.18,.29,gray);
    box(21.7,.15,2.72,3.68,.53,.55,gray);
    for(let i=0;i<6;i++)box(26.8+i*.58,1.07,1.09,.31,.29,.47,[white,pick(hue),ink]);
    pot(30.45,.79,1.09,.77);
    if(!closed){
      c.save();c.translate(...project(21.59,2.48)); c.scale(1.18,1.18);
      child(122,0,0,false,false,false,'cook');c.restore();
    }
    base(16.38,2.94,14.28,1.16);
    box(16.38,2.94,0,14.28,1.16,1,aqua);
    box(16.31,2.89,.96,14.4,1.24,.19,gray);
    for(let i=0;i<14;i++)panelX(16.56+i,4.106,.24,.74,.5,'#ffffff32');
    for(let i=0;i<9;i++){
      const x=18.01+i*1.12;
      box(x,3,1.15,1,1,.075,gray);
      tile(x+.08,3.08,.84,.84,1.23,'#4d6879');
      const food=pick([['#f59635','#ffda65'],['#75b848','#bad741'],['#e7593b','#ff9665']]);
      if(!closed)for(let t=0;t<11;t++)spot(x+.19+rnd()*.62,3.18+rnd()*.62,1.28,.165,.111,pick(food));
      else box(x+.06,3.06,1.22,.88,.88,.08,gray);
    }
    for(let i of [16.99,17.53,29.21,29.92]) for(let j=0;j<6;j++)spot(i,3.51,1.18+j*.079,.38,.17,white,'#74879c',.025);
    for(let i=0;i<4;i++)box(17.84+i*3.47,3.97,1.16,.068,.074,.84,dark);
    panelX(17.84,4.05,1.38,10.5,.59,'#aff7ff5c','#ffffffa8');
    box(17.75,3.23,1.96,10.63,.85,.098,sky);
  }
  function till(x,y,staffed=true){
    base(x,y,2.08,1.14);
    if(staffed){
      c.save(); c.translate(...project(x+1.46,y-.21));c.scale(-1.19,1.19);
      child(123,0,0,false,false,false,'cash');c.restore();
    }
    box(x,y,0,2.08,1.14,1,roof);
    box(x-.06,y-.04,.99,2.2,1.22,.13,woods);
    box(x+.66,y+.22,1.11,.9,.68,.17,dark);
    box(x+.82,y+.45,1.27,.12,.1,.33,dark);
    box(x+.58,y+.43,1.53,1,.11,.64,dark);
    panelX(x+.66,y+.55,1.6,.84,.47,staffed?'#75eee0':ink);
    for(let j=0;j<3;j++)box(x+.17+j*.19,y+.89,1.12,.14,.09,.08,reds);
    box(x+1.93,y+.05,1.11,.085,.09,1.55,dark);
    box(x+1.64,y+.03,2.36,.65,.14,.57,staffed?lime:reds);
    if(staffed)spot(x+1.965,y+.18,2.64,.13,.14,white);
    else {
      panelX(x+1.74,y+.18,2.58,.44,.11,white);
      panelX(x+.39,y+1.145,.2,1.3,.57,reds[1]);
      panelX(x+.58,y+1.15,.41,.92,.15,white);
    }
  }
  const seatPos=(i,v)=>{
    if(v.hall&&i>=v.seats-12){
      const j=i-(v.seats-12);
      return [32.26+Math.floor(j/4)*2.35+(j%2)*.96,17.66+(j%4<2?-1:1)];
    }
    // The row being repaired stays cordoned off even after buying tables.
    const n=Math.floor(i/4)+(v.dayIndex===2&&i>=24?3:0);
    const col=n>=9?3:n%3,row=n>=9?n-9:Math.floor(n/3);
    return [17.95+col*3.51+(i%2)*1.21,16.75+row*3.54+(i%4<2?-1:1)];
  };
  function repairs(){
    tile(16.95,22.2,10.16,3.17,.01,'#989ba5','#e9e2ce',.07);
    for(let j=0;j<3;j++)for(let i=0;i<10;i++){
      if((i===2||i===7)&&j===1)continue;
      tile(17.05+i,22.28+j,.96,.95,.03,(i+j)%2?'#cec6ba':'#dfd5c7');
    }
    // Timber, paint and hazard stripes.
    for(let i=0;i<3;i++)box(18.15+i*.18,23.04,.032+i*.13,3.16,.68,.13,woods);
    box(24.33,23.01,.04,1.22,.85,.61,reds);
    box(24.28,22.96,.65,1.32,.95,.18,dark);
    box(24.76,23.29,.83,.43,.18,.15,dark);
    for(const x of [22.42,23.57]){
      spot(x,23.68,.08,.56,.23,shadow);
      box(x-.26,23.38,.08,.53,.53,.6,gray);
      spot(x,23.63,.7,.37,.174,x>23?chair[0]:woods[0],ink);
    }
    for(const x of [17.18,20.43,23.68]){
      for(const a of [.05,2.99]){
        box(x+a-.08,24.87,0,.31,.65,.12,dark);
        box(x+a,25.08,.12,.14,.16,1.08,woods);
      }
      box(x,25.14,.52,3.26,.14,.58,['#ffe483','#ffc133','#f1971d']);
      for(let i=0;i<5;i++){
        const a=x+.09+i*.64;
        poly([[a,.54],[a+.29,.54],[a+.57,1.08],[a+.28,1.08]].map(([u,z])=>project(u,25.29,z)),ink);
      }
    }
    for(const x of [17.34,26.66]){
      box(x-.27,22.34,.04,.54,.54,.12,dark);
      const [u,b]=project(x,22.61,.18);
      poly([[u-.29,b],[u+.29,b],[u+.07,b-.91],[u-.07,b-.91]],'#ff6c27',ink,.03);
      line([[u-.15,b-.37],[u+.15,b-.37]],white,.145);
    }
  }
  function dining(count,repair){
    tile(16.29,14.45,14.55,11.4,0,'#f1af70',cream[0],.19);
    for(let i=0;i<16;i++)tile(16.41,14.5+i*.7,14.26,.69,0,pick(['#efaf72','#f7c486','#fbd18e']));
    for(let i=0;i<12;i++){
      const x=17.95+i%4*3.51+.6,y=16.75+Math.floor(i/4)*3.54;
      if(repair&&i>=8&&i<=10)continue;
      if(i%4===3&&count<=(repair?24:36)){
        tile(x-1.21,y-1.17,2.46,2.31,.01,'#ffecae5a','#ffe3aa',.08);
        pot(x+.56,y-.54,0,1);
        continue;
      }
      const p=i%3===0?reds:chair;
      base(x-1.16,y-1.26,2.32,2.52);
      for(let j of [-.6,.6]){
        box(x+j-.37,y-1.38,.34,.75,.74,.18,p);
        box(x+j-.37,y-1.41,.49,.75,.13,.58,p);
        box(x+j-.1,y-.36,0,.2,.72,.86,dark);
      }
      box(x-1.22,y-.73,.8,2.44,1.46,.18,cream);
      box(x-.12,y-.1,.98,.24,.22,.29,reds);
      box(x-.15,y-.1,1.26,.3,.22,.09,gray);
      for(let j of [-.6,.6])schoolChair(x+j,y+1,p);
    }
    if(repair)repairs();
  }
  // The unused wing can hold a permanent robotics workshop or extra
  // lunch seating. Both use the same doorway and footprint.
  const labSeat=i=>[31.86+1.37*(i%5),16.92+1.94*Math.floor(i/5)];
  function annex(v){
    for(let i=0;i<6;i++)tile(30.95-i*.11,14.62,7.82,6.17,-.63,'#163d6519');
    box(31,14.38,-.7,7.65,6.16,.45,roof);
    box(31,14.33,-.25,7.7,6.23,.24,gray);
    for(let j=0;j<6;j++)for(let i=0;i<8;i++){
      const palette=v.room?['#85c3dc','#96d3e5']:v.hall?['#ffd78f','#f7c176']:['#d7e0e5','#e2edf1'];
      tile(31.06+i*.94,14.44+j,.957,1.015,0,palette[(i+j)%2],'#4d82a32b');
    }
    box(31,14.36,0,7.67,.23,2.5,gray);
    box(31,14.33,2.49,7.7,.33,.15,roof);
    box(31,14.56,0,7.64,.08,.79,v.room?roof:aqua);
    for(const [y,d] of [[14.5,1.92],[18.38,2.1]]){
      box(31,y,.01,.21,d,.75,aqua);
      box(30.98,y,.745,.27,d,.09,gray);
    }
    tile(30.94,16.43,.35,1.95,.01,cream[0]);
    if(v.room){
      box(31.82,14.64,.77,3.36,.13,1.65,dark);
      panelX(31.93,14.78,.88,3.13,1.4,'#245278');
      for(let i=0;i<4;i++)for(let j=0;j<3;j++)
        panelX(32.06+i*.4,14.79,1.14+j*.38,.25,.14,pick([aqua[0],sky[0],woods[0]]));
      // Robot mascot on the display.
      panelX(33.77,14.79,1.2,.95,.71,white);
      for(const x of [33.92,34.43])panelX(x,14.8,1.52,.13,.18,ink);
      panelX(34.22,14.79,1.9,.08,.19,white);
      spot(34.26,14.79,2.1,.1,.1,reds[1]);
      box(36.48,14.7,0,1.9,.55,1.97,woods);
      for(let j of [.18,.75,1.31]){
        panelX(36.55,15.26,j,1.75,.47,'#8d6744');
        for(let i=0;i<4;i++)box(36.66+i*.395,15.17,j,.31,.27,.31,pick([chair,reds,lime,cream]));
      }
      for(let j=0;j<2;j++){
        const y=15.56+j*1.94;
        base(31.27,y,6.91,1.78);
        for(let x of [31.36,34.21,37.92])box(x,y+.07,0,.13,.79,.82,dark);
        box(31.28,y,.78,6.88,.94,.16,cream);
        for(let k=0;k<5;k++){
          const x=31.86+1.37*k;
          if((j+k)%3){
            box(x-.35,y+.19,.96,.83,.12,.64,dark);
            panelX(x-.29,y+.32,1.04,.71,.48,'#53c1ed');
            box(x-.35,y+.33,.96,.83,.44,.055,dark);
          }else{
            box(x-.28,y+.13,.95,.62,.43,.45,gray);
            panelX(x-.2,y+.57,1.09,.45,.22,ink);
            for(let a of [-.1,.11])spot(x+a,y+.58,1.2,.057,.059,aqua[0]);
            for(let a of [-.21,.21])spot(x+a,y+.57,.97,.134,.13,ink);
            spot(x,y+.36,1.53,.13,.136,reds[1]);
          }
          schoolChair(x,y+1.36,chair);
        }
      }
    }else{
      for(let i=0;i<3;i++){
        const x=32.05+i*2.34;
        box(x,14.62,1.05,1.68,.15,1.12,gray);
        panelX(x+.08,14.78,1.14,1.51,.94,'#8bd3ef');
        panelX(x+.81,14.79,1.14,.072,.94,white);
        box(x-.11,14.59,.99,1.91,.36,.1,gray);
        if(v.hall){
          const a=x+.67,b=17.66;
          base(a-.95,b-1.31,1.96,2.6);
          for(let j of [-.48,.48]){
            box(a+j-.32,b-1.4,.34,.66,.74,.18,chair);
            box(a+j-.32,b-1.44,.49,.66,.15,.59,chair);
            box(a+j-.11,b-.36,0,.2,.72,.83,dark);
          }
          box(a-.98,b-.73,.8,1.96,1.46,.18,cream);
          for(let j of [-.48,.48])schoolChair(a+j,b+1,chair);
        }
      }
      if(!v.hall){
        tile(32.23,15.63,5.11,3.73,.02,'#c1d6dd67','#fffdf6',.077);
        tile(34.06,17.36,1.42,.26,.04,white);
        tile(34.65,16.8,.26,1.4,.04,white);
        for(let j=0;j<3;j++){
          const x=37.12+(j%2)*.74,z=j===2?.71:0;
          base(x,15,.73,.82,z);
          box(x,15,z,.73,.82,.71,woods);
          tile(x+.26,15,.16,.82,z+.714,cream[0]);
          panelX(x+.08,15.83,z+.23,.31,.22,white);
        }
      }
      pot(37.98,19.83,0,.85);
    }
    box(30.98,20.23,0,7.7,.24,.32,sky);box(30.98,20.19,.31,7.71,.31,.11,gray);
    box(38.39,14.4,0,.24,5.87,.32,sky);box(38.35,14.4,.31,.31,5.87,.11,gray);
  }
  function glow(x,y,z,r,color){
    const [a,b]=project(x,y,z),light=c.createRadialGradient(a,b,0,a,b,r);
    light.addColorStop(0,color); light.addColorStop(1,'#ffd25d00');
    oval(a,b,r,r,light);
  }
  function illumination(phase,rain){
    const evening=phase==='evening';
    c.save();
    c.fillStyle=evening?g(-25,-2,24,28,'#f2745450','#39236ca8'):g(-24,-3,22,27,'#ffdb7133','#f5814c03');
    c.fillRect(-160,-120,320,260);
    if(evening){
      for(let i of [3,8,13,18,23]){
        for(const [x,y] of [[-4.85,i-1.6],[36,i+.5]]){
          if(x===36&&i>=13)continue;
          glow(x,y,1.95,2.64,'#ffe280b5');
          spot(x,y,1.97,.228,.297,'#fff5a0');
          spot(x,y,-.57,1.35,.63,'#ffda711d');
        }
      }
      for(const [x,y] of [...lessons,[17,0],[24,0],[32,14.5]]){
        glow(x+3,y+1,.83,5.9,'#ffca7c83');
      }
      for(let i=.72;i<24.45;i+=2.52){
        panelY(.14,i+.08,1.16,1.79,1.48,'#ffe599b0');
        panelY(.15,i+.94,1.16,.09,1.48,paper);
        glow(0,i+.9,1.58,2.72,'#ffd9756b');
      }
    }else if(!rain){
      // Split ribbons of early sunlight, aligned with the mullions.
      for(let i=.72;i<24.45;i+=2.52){
        for(const j of [i+.07,i+1]){
          const [a,b]=project(.14,j,2.65),[u,v]=project(5,j+.81,.05);
          poly([[.14,j,2.65],[.14,j+.79,2.65],[5,j+1.59,.05],[5,j+.81,.05]].map(p=>project(...p)),
            g(a,b,u,v,'#fff9c357','#ffedaa00'));
        }
      }
      glow(0,12,0,23,'#ffefa721');
    }
    c.restore();
  }
  // The bus is parked on the approach road, clear of the entry steps.
  function schoolBus(){
    const yellow=['#ffea75','#ffbc25','#e88522'];
    const glass=['#91e0f5','#589eca','#367fa2'];
    const x=6.74,y=27.25;
    c.save(); c.translate(...project(x,y,-.65));
    base(0,0,7.48,2.52,0,.64);
    tile(-.07,.29,7.45,2.49,0,'#2a335657');
    box(0,0,.48,7.46,2.52,.83,yellow,ink,.055);
    box(0,0,1.28,6.18,2.52,1.24,yellow,ink,.05);
    // Belt line and window surrounds.
    panelX(.03,2.54,.76,7.34,.13,ink);
    panelX(.03,2.54,1.13,6.11,.11,ink);
    for(let j=0;j<6;j++){
      const a=.17+j*.98;
      panelX(a,2.543,1.38,.85,.97,ink);
      panelX(a+.066,2.55,1.45,.717,.82,glass[1]);
      panelX(a+.066,2.55,1.51,.717,.19,glass[2]);
      path3([[a+.14,2.56,1.74],[a+.45,2.56,2.18]],'#cbfaff9e',.083);
    }
    panelY(6.19,.12,1.43,2.25,.93,ink);
    for(let j of [.2,1.29]){
      panelY(6.2,j,1.49,1,.8,glass[2]);
      path3([[6.216,j+.14,1.68],[6.216,j+.53,2.2]],glass[0],.09);
    }
    box(-.06,-.05,2.48,6.30,2.64,.16,yellow,ink,.047);
    for(let j of [.18,2.05])box(6.22,j,2.37,.11,.26,.19,reds);
    box(1.52,.75,2.64,1.23,.92,.079,cream);
    box(7.36,-.06,.4,.25,2.65,.23,dark);
    panelY(7.48,.74,.67,1.04,.54,ink);
    for(let j=0;j<3;j++)panelY(7.5,.82,.74+.16*j,.87,.057,gray[2]);
    for(let j of [.34,2.17])spot(7.5,j,.94,.192,.174,paper,ink,.04);
    for(let j of [1.24,6.2]){
      spot(j,2.57,.5,.53,.56,ink,'#112034',.06);
      spot(j,2.59,.5,.277,.295,gray[1]);
      spot(j,2.6,.5,.111,.114,gray[2]);
    }
    const [u,b]=project(3.7,2.64,1.03);
    oval(u,b,.419,.42,roof[1],white,.045);
    poly([[u-.32,b],[u,b-.17],[u+.32,b],[u,b+.15]],white);
    c.restore();
  }
  const puddles=[[-6,8.27,1.15],[-9.6,6.2,1.73],[4.44,28.05,1.34],
    [17.42,32.11,1.62],[26.47,28.28,1.45],[33.5,7.19,1.32],[34.14,12.48,.89]];
  function yard(v){
    const rain=v.event==='rain';
    if(rain){
      for(const [x,y,r] of puddles){
        spot(x,y,-.64,r,.37*r,'#4d98bf91','#dcfaff99',.042);
        spot(x+.27,y+.23,-.64,r*.54,.23*r,'#9cd8ea73');
        const [a,b]=project(x,y,-.64);
        line([[a-.4*r,b-.09],[a+.12*r,b-.09]],'#f2ffffa3',.062);
      }
    }
    // A gentle outdoor colour wash. Indoor colours and HUD contrast stay intact.
    const washes=rain?['#4168a15e','#24558b77']:[
      ['#ffdc6514','#40bbab09'],['#9ce5f01b','#5274cf16'],
      ['#ffbd661d','#f2e67c08'],['#ffb87b23','#dc883008'],['#fff68124','#f6a9590b']
    ][v.dayIndex||0];
    c.fillStyle=g(-24,0,28,26,...washes);c.fillRect(-160,-130,320,260);
  }
  function entrance(wide){
    const w=wide?3.09:1.56;
    tile(15.99,11,w,3.12,.04,wide?'#a6ebe4':'#bfdae3',white,.04);
    for(const x of [15.92,15.99+w]){
      box(x,10.88,0,.24,3.31,.61,wide?aqua:chair);
      box(x-.02,10.86,.6,.28,3.34,.105,gray);
      box(x,13.98,.72,.24,.21,.54,dark);
      box(x,13.98,1.22,.24,.21,.19,wide?lime:cream);
    }
    for(let i=0;i<(wide?2:1);i++){
      const x=16.81+1.53*i;
      for(const y of [11.52,12.56,13.6])
        path3([[x-.39,y+.16,.08],[x,y-.16,.08],[x+.39,y+.16,.08]],white,.132);
    }
  }
  function flags(x,y,z,count){
    const wave=i=>z-.57*Math.abs(Math.sin(PI*i/count*2));
    path3(Array.from({length:count+1},(_,i)=>[x+i*.76,y,wave(i)]),ink,.044);
    for(let i=0;i<count;i++){
      const a=x+i*.76;
      poly([[a+.04,y,wave(i)],[a+.71,y,wave(i+1)],[a+.36,y,wave(i+.5)-.71]].map(p=>project(...p)),hue[i%6],white,.038);
    }
  }
  function reception(){
    flags(17.03,.26,3.28,17);
    for(let x of [15.27,19.06]){
      box(x,26.94,-.65,.31,.33,3.81,roof);
      box(x-.08,26.86,3.12,.47,.48,.14,cream);
    }
    flags(15.43,27.08,3.17,5);
    base(12.28,27.82,2.28,1.08,-.65);
    box(12.28,27.82,-.65,2.28,1.08,1,chair);
    box(12.21,27.75,.32,2.41,1.22,.14,cream);
    for(let i=0;i<4;i++)book(12.46+i*.48,28.14,.47,hue[i]);
  }
  function clubDisplay(lab){
    const [x,y]=lab?[36.75,17.96]:[6.33,1.85];
    box(x-.47,y-.3,1,.94,.59,.49,chair);
    box(x-.56,y-.34,1.48,1.12,.67,.75,gray);
    panelX(x-.48,y+.34,1.58,.96,.56,ink);
    for(let a of [-1,1]){
      spot(x+a*.21,y+.35,1.88,.099,.12,'#51f1e3');
      box(x+a*.68,y,1.17,.31,.27,.61,reds);
    }
    box(x-.045,y,2.2,.09,.1,.32,dark);
    spot(x,y,2.53,.157,.16,'#ff5666');
  }
  function campus(v,corridors){
    seed=3748;terrain(v.phase);
    if(v.phase)yard(v);
    for(let j=0;j<26;j++) for(let i=0;i<31;i++){
      if(i<16&&j%10<6) continue;
      const warm=i<16;
      tile(i,j,1.015,1.015,0,(warm?['#f8e2b6','#fff4cf']:['#f3f7ed','#d2e8ea'])[(i+j)%2],'#a7917920');
    }
    outer(0,0,26,true);outer(0,0,31,false);
    for(let i=0;i<6;i++)room(...lessons[i],i,v.phase,i>=6-2*corridors);
    kitchen(v.phase==='evening');
    if(v.registers!==2)tile(27,11.71,2.06,1.15,.01,'#75aab348','#5389a080',.055);
    dining(v.seats-(v.hall?12:0),v.dayIndex===2);
    for(let j of [7,16.5]){
      for(let i=0;i<4;i++){
        box(.15,j+.28+i*.55,.02,.58,.52,1.6,i%2===0?roof:chair);
        for(let k=0;k<3;k++)panelY(.74,j+.36+i*.55,1.18+k*.1,.33,.046,ink);
      }
      pot(1.34,j+.61);
    }
    for(let i of [6,13])pot(15.58,i+2);
    for(let j of [5.25,10.09,14.4])pot(30.45,j);
    for(let [x,y,w] of [[0,26,15.4],[18.72,26,12.5]]){
      box(x,y-.05,0,w,.24,.32,sky); box(x,y-.09,.31,w,.31,.11,gray);
    }
    for(let [x,y,d] of [[31,0,10.6],...(v.phase?[[31,13.85,.69],[31,20.22,5.78]]:[[31,13.85,12.15]])]){
      box(x-.05,y,0,.24,d,.32,sky); box(x-.09,y,.31,.31,d,.11,gray);
    }
    if(v.phase)annex(v);
    if(v.phase==='morning'||v.phase==='evening')schoolBus();
    if(v.phase&&v.dayIndex!=null)entrance(v.wide);
    if(v.dayIndex===4)reception();
    if(v.club)clubDisplay(v.room);
    if(v.phase==='evening')for(let i=0;i<v.registers;i++)till(24+i*3,11.7,false);
    if(v.phase==='morning'||v.phase==='evening')illumination(v.phase,v.event==='rain');
    if(v.club&&v.phase==='evening'){
      const [x,y]=v.room?[34.51,16.81]:[4.03,3.24];
      glow(x,y,1.24,6.38,'#ffe7a1b8');
      glow(x+1.4,y,1.12,3.11,'#ffdf8672');
    }
  }
  const teachers=['#2369ac','#269e89','#d44e4c','#5c954a','#9763b5','#cb7750','#285d83'];
  function child(id,group,step,seated,tray,back,staff,mood){
    const guest=group===6&&!staff;
    const col=staff==='teacher'?teachers[group]:staff?staff==='cook'?white:roof[1]:guest?'#fff4d5':hue[group];
    const hairs=['#50333a','#452938','#e88732','#382731','#59352d','#774536','#36334d','#703c2c'];
    const skin=id===0?'#c77f55':['#ffd29a','#ffbb85','#e59a62','#ffe0af','#c47b50','#f5b07f','#ffcb93'][id%7];
    const hair=id===0?'#462733':hairs[id%8];
    const shirt=id===0?'#2681e6':col;
    const k=seated?.37:0;
    c.save(); c.translate(0,k);
    if(!seated) for(let i of [-1,1]){
      const a=.149*i+step*i*.124,b=-.13+Math.min(step*i*.1,0);
      line([[i*.11,-.64],[a,b]],'#364263',.173);
      oval(a+.03,b,.138,.098,ink);oval(a+.04,b+.048,.143,.048,paper);
    }
    if(!staff&&!guest){
      oval(-.229,-.81,.251,.357,col,ink,.065);
      oval(-.284,-.82,.171,.245,'#ffffff3a');
      line([[-.429,-.8],[-.29,-.79]],'#fff9ca',.056);
    }
    oval(.024,-.769,.317,.38,shirt,ink,.065);
    if(id===0)poly([[-.23,-.834],[.25,-.84],[.42,-.379],[-.36,-.379]],shirt,ink,.05);
    if(back){
      oval(.06,-.75,.267,.3,col,ink,.045);
      line([[-.12,-.75],[.25,-.75]],'#fffbee',.061);
    }else{
      poly([[-.074,-1.08],[.12,-.858],[.272,-1.061]],paper);
      if(guest){
        line([[-.136,-1.06],[.066,-.714],[.273,-1.022]],roof[1],.054);
        poly([[-.062,-.791],[.209,-.791],[.209,-.58],[-.062,-.58]],reds[1],ink,.022);
      }else oval(.145,-.714,.06,.073,white);
    }
    line([[-.236,-.937],[-.257,-.704],[-.176+(tray?.17:step*.11),-.611]],ink,.205);
    line([[-.236,-.937],[-.257,-.704],[-.176+(tray?.17:step*.11),-.611]],shirt,.139);
    oval(-.169+(tray?.17:step*.11),-.601,.091,.113,skin,ink,.033);
    if(tray){
      poly([[-.079,-.6],[.339,-.825],[.824,-.658],[.41,-.402]],'#cee6e4',ink,.05);
      oval(.39,-.66,.184,.093,white);oval(.39,-.68,.131,.066,'#ff9852');
      oval(.59,-.653,.063,.09,'#da5947');
    }
    if(id===0){
      for(const a of [-1,1])oval(a*.502,-1.441,.229,.331,hair,ink,.058);
    }else if(id%3===0&&!staff){
      oval(-.42,-1.38,.24,.32,hair,ink,.062);
      oval(-.405,-1.53,.092,.081,col);
    }
    oval(0,-1.4,.481,.491,hair,ink,.071);
    if(!back){
      oval(.074,-1.317,.411,.395,skin,ink,.041);
      oval(-.302,-1.292,.102,.128,skin);
      if(mood==='happy'){
        for(const x of [.05,.335])line([[x-.065,-1.31],[x,-1.375],[x+.056,-1.32]],ink,.052);
        line([[.121,-1.187],[.21,-1.123],[.295,-1.196]],'#803d28',.045);
      }else{
        oval(.052,-1.326,.048,.074,ink);oval(.335,-1.341,.046,.069,ink);
        if(mood==='waiting'){
          line([[-.062,-1.434],[.116,-1.466]],ink,.05);
          line([[.129,-1.138],[.211,-1.185],[.301,-1.14]],'#803d28',.044);
        }else line([[.174,-1.166],[.219,-1.15],[.26,-1.182]],'#813a29',.034);
      }
      oval(.002,-1.205,.071,.038,'#ee725daa');
      oval(.003,-1.698,.426,.239,hair);
      oval(-.21,-1.54,.187,.194,hair);
      if(id%5===4){
        oval(.039,-1.338,.132,.139,'#edfaff25',ink,.044);
        oval(.358,-1.349,.124,.128,'#edfaff25',ink,.044);
        line([[.17,-1.36],[.213,-1.36]],ink,.037);
      }
    }
    oval(-.104,-1.781,.182,.062,'#ffffff29');
    if(id===0){
      for(const a of [-1,1]){
        oval(.461*a,-1.579,.101,.128,'#ffb222');
        oval(.412*a,-1.622,.082,.096,'#ffe960');
      }
    }
    if(guest||id%6===1&&staff!=='teacher') {
      oval(.018,-1.773,.485,.223,guest?roof[1]:col,ink,.048);
      oval(.25,-1.628,.358,.085,guest?roof[0]:col,ink,.04);
      if(guest)oval(.135,-1.799,.098,.087,paper);
    }
    if(staff==='cook'){
      for(let j of [-1,0,1])oval(j*.29,-1.994-.123*(1-Math.abs(j)),.244,.244,white,ink,.036);
      poly([[-.4,-2],[.4,-2],[.37,-1.639],[-.33,-1.628]],white);
    }
    c.restore();
  }
  function tableChild(st,v){
    const [x,y]=seatPos(st.seat,v);
    return [x,y];
  }
  const home=st=>{
    let i=st.order??st.id%20;
    const [x,y]=lessons[st.group];
    if(i>=16)return [x+.88+(i-16)*1.34,y+1.17];
    const n=Math.floor(i/2)+(i>=4?1:0);
    return [x+.86+n%3*2.55+(i%2)*1.02,y+2.62+Math.floor(n/3)*1.73];
  };
  const interpolate=(a,b,p)=>[mix(a[0],b[0],p),mix(a[1],b[1],p)];
  function along(pts,p){
    let sum=0,dist=[];
    for(let i=1;i<pts.length;i++)sum+=dist[i]=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);
    let m=sum*clamp(p);
    for(let i=1;i<pts.length;i++){
      if(m<dist[i])return interpolate(pts[i-1],pts[i],m/dist[i]);
      m-=dist[i];
    }
    return pts.at(-1);
  }
  const lane=(i,n)=>Math.floor(i/n)%2?n-1-i%n:i%n;
  function kitchenPos(i){
    i=Math.max(0,i);
    if(i<50)return [22.02-Math.floor(i/10)*1.24,4.89+lane(i,10)*1.017];
    if(i<55)return[16.83,14.95+(i-50)*.835];
    if(i<85)return[15.72-lane(i-55,15)*.99,18.04-Math.floor((i-55)/15)*.995];
    if(i<93)return[16.43,16-(i-85)*.95];
    if(i<123)return [15.51-lane(i-93,15),8.74-Math.floor((i-93)/15)];
    return[16.53+Math.floor((i-123)/9),7.65-lane(i-123,9)*.74];
  }
  function cashPos(i,n,l){
    i=Math.max(i,0);
    if(i<n)return [24.58+(l>=0?l:i)*3,13.17];
    i-=n;
    if(i<49)return[23.58+lane(i,7)*1.056,10.29-Math.floor(i/7)*.879];
    return [23.58+lane(i-49,7)*1.056,4.61-Math.floor((i-49)/7)*.65];
  }
  function waitPos(i){
    i=Math.max(0,i);
    if(i<26)return[17.75+lane(i,13),14.61-Math.floor(i/13)*.925];
    return [23.09-lane(i-26,6)*.95,12.75-Math.floor((i-26)/6)*.86];
  }
  const receptionSeat=i=>[16+i%5*1.045,27.26+Math.floor(i/5)*1.01];
  function position(st,v,staffed){
    const {stage,slot,lane,progress:p}=st;
    const guest=st.group===6;
    const [x,y]=lessons[st.group]||[0,0], exit=[x+6.27,y+6.96];
    const a=guest?receptionSeat(st.order):v.phase?lessonSeat(st):home(st);
    const kitchen=kitchenPos(slot),cash=cashPos(slot,staffed,lane);
    const door=st.group<4?[16.45,exit[1]+.94]:[16.62,23.36];
    const aisle=guest?[17.12,26.89]:st.group<4?exit:[x+6.4,y+4.16];
    switch(stage){
      case 'walk':{
        const crossing=v.wide&&kitchen[0]>17?[17.04+(st.id%2)*1.31,12.7]:[16.83,13.47];
        const path=kitchen[0]<16?[[16.4,kitchen[1]]]:v.phase&&door[1]>14&&kitchen[1]<13?[crossing]:[];
        return along([a,aisle,door,...path,kitchen],p);
      }
      case 'kitchen':return kitchen;
      case 'toCash':return along([kitchenPos(0),[23.1,4.72],cash],p);
      case 'cash':return cash;
      case 'wait':return waitPos(slot);
      case 'toSeat':{
        const b=tableChild(st,v);
        if(b[0]>31)return along([[lane===1?28:25,12.98],[30.74,13.89],[30.81,17.21],[31.55,17.29],b],p);
        return along([[lane===1?28:25,12.98],[b[0]-.97,14.66],[b[0]-.97,b[1]],b],p);
      }
      case 'eat':return tableChild(st,v);
      case 'return':{
        const b=tableChild(st,v);
        const exitHall=b[0]>31?[[30.83,17.32],[30.71,14.2],[16.6,14.2]]:[[16.6,b[1]]];
        return along([b,...exitHall,door,aisle,a],p);
      }
      default:return a;
    }
  }
  const roll=Array.from({length:120},(_,id)=>({
    id,group:Math.floor(id/20),order:id===0?11:id===11?0:id%20,stage:'class'
  }));
  const visitors=Array.from({length:20},(_,i)=>({id:120+i,group:6,order:i,stage:'class'}));
  const clubRoll=Array.from({length:10},(_,i)=>({id:i*11,group:Math.floor(i*11/20),order:i,stage:'class'}));
  function teacherAt(p,index,seconds,assistant){
    const t=seconds+index*1.378;
    c.save();c.translate(...project(...p));c.scale(1.18,1.18);
    oval(0,0,.55,.205,shadow);
    c.translate(0,.028*Math.cos(t*2));
    if(index%2) c.scale(-1,1);
    if(index===1||index===3||index===4){
      oval(-.31,-1.814,.294,.25,index===3?'#6b4734':'#3c2935',ink,.05);
      oval(-.3,-1.92,.165,.084,'#ffffff2d');
    }
    child([154,153,150,155,159,157,164][index],index,0,false,false,false,'teacher');
    if(!assistant){
      const a=.60+.12*Math.sin(t*2),b=-.93-.21*Math.sin(t*2);
      line([[.263,-.8],[a,b]],ink,.198);
      line([[.263,-.8],[a,b]],teachers[index],.125);
      const end=[a+.66,b-.72-.25*Math.sin(t*1.7)];
      line([[a-.07,b+.08],end],ink,.049);
      oval(...end,.065,.065,'#ffb127');
      oval(a,b,.125,.115,'#f2b182',ink,.036);
    }else{
      poly([[-.3,-.88],[.09,-.76],[.51,-.87],[.51,-.43],[.09,-.29],[-.3,-.42]],paper,ink,.051);
      line([[.09,-.76],[.09,-.29]],'#7d8ba3',.045);
    }
    c.restore();
  }
  function raisedHand(st,time){
    const a=.62+.068*Math.sin(time*7);
    const sleeve=st.id===0?'#2681e6':hue[st.group];
    line([[.29,-.47],[a,-.73],[a,-1.24]],ink,.24);
    line([[.29,-.47],[a,-.73],[a,-1.24]],sleeve,.158);
    oval(a,-1.33,.122,.166,st.id===0?'#c77f55':'#f9b97d',ink,.045);
    line([[a-.105,-1.61],[a-.22,-1.75]],'#fff4ba',.071);
    line([[a+.077,-1.63],[a+.128,-1.81]],'#fff4ba',.071);
  }
  function lessonEffects(t,practice){
    // Notes from the music room, bubbles above the laboratory flask,
    // small matching lights on the robotics benches.
    for(let i=0;i<3;i++){
      const step=(t*.62+i/3)%1;
      c.save(); c.globalAlpha=Math.sin(step*PI);
      const [u,b]=project(4.4+i*.36,20.21,2.08+step*1.52);
      oval(u,b,.123,.084,'#7345be',paper,.041);
      line([[u+.1,b],[u+.1,b-.46],[u+.31,b-.36]],'#7345be',.063);
      spot(3.21+.31*Math.sin(3*i+t),10.02,2+step*1.21,.135,.126,'#8beafa',paper);
      c.restore();
    }
    if(practice)for(let i=0;i<5;i++)spot(31.86+i*1.37,15.97,1.64,.082,.078,Math.cos(t*4+i)>0?'#feffb8':'#3b8ee0');
  }
  function shower(t){
    c.save();
    // Protect the cutaway, including the outer classroom walls and the annex.
    c.beginPath(); c.rect(-160,-120,320,260);
    for(const [i,point] of [[0,-3.6],[31.6,10.74],[31.6,15.01],[18.1,21.1],[24.6,24.13],
      [24.6,25.15],[18.17,27.88],[10.45,24.36],[5.01,26.91],[-26.7,12.51],[-26.7,8.62]].entries()){
      if(i===0)c.moveTo(...point);else c.lineTo(...point);
    }
    c.closePath();c.clip('evenodd');
    c.beginPath();
    for(let i=0;i<480;i++){
      const phase=(t*(.49+.04*(i%5))+i*.75488)%1;
      const x=91*((i*.61803)%1)-40-7*phase, y=-12+phase*52;
      c.moveTo(x,y);c.lineTo(x-.128,y+.49+.08*(i%4));
    }
    c.lineWidth=.056;c.strokeStyle='#ecfaff97';c.stroke();
    for(const [i,[x,y,r]] of puddles.entries()){
      const p=(t*1.46+i*.36)%1;
      c.globalAlpha=1-p;
      spot(x,y,-.64,.07+p*r*.64,.035+p*r*.216,'#fff0','#efffffeb',.052);
    }
    c.restore();
  }
  function sparrow(x,y,t,flip){
    const f=(t*.36)%1;
    const hop=Math.max(0,Math.sin(f*PI*5))*Number(f<.2);
    c.save();c.translate(...project(x,y,-.61)); c.scale(flip?-1:1,1);
    oval(0,0,.33,.094,shadow);
    c.translate(0,-.22*hop);
    for(const dx of [-.06,.075])line([[dx,-.24],[dx,-.04],[dx+.06,-.04]],ink,.046);
    poly([[-.23,-.22],[-.49,-.48],[-.09,-.34]],'#803e2d',ink,.03);
    oval(0,-.29,.304,.197,'#fff5c9',ink,.035);
    oval(-.07,-.35,.218,.128,'#b17045',ink,.024);
    if(f>.48&&f<.66)c.rotate(.68);
    oval(.166,-.493,.191,.188,'#bd7952',ink,.035);
    oval(.237,-.525,.048,.047,ink);
    poly([[.33,-.52],[.503,-.447],[.325,-.427]],'#ffbe37',ink,.02);
    c.restore();
  }
  function pennants(t){
    for(const x of [15.28,18.99]){
      const [a,b]=project(x,26.81,-.46);
      const k=x<16?-1:1;
      c.save();c.translate(a,b);c.scale(k,1);
      oval(0,0,.27,.115,'#35465c');
      line([[0,-.05],[0,-2.78]],ink,.105);
      line([[.022,-.09],[.022,-2.7]],white,.039);
      oval(0,-2.78,.134,.137,'#ffcc43',ink,.038);
      poly([[.07,-2.68],[1.58,-2.02+.16*Math.sin(t*2.5+k)],[.07,-1.6]],k===1?roof[1]:reds[1],white,.061);
      poly([[.25,-2.15],[.56,-2.31],[.92,-2.15],[.56,-1.98]],white);
      c.restore();
    }
  }
  function yardLife(v,t){
    if(v.dayIndex===0&&v.phase!=='evening')pennants(t);
    if(v.event==='rain'){shower(t);return;}
    if(v.phase==='evening'){
      c.save();
      for(let i=0;i<21;i++){
        const x=(i*5.873)%30,y=i%2?31.1:-4.6;
        const z=.38+.42*Math.sin(t+i*1.45);
        const a=x+Math.sin(.61*t+i);
        c.globalAlpha=.5+.44*Math.sin(i*1.87+1.58*t);
        spot(a,y,z,.166,.167,'#ffdc5b54');spot(a,y,z,.061,.06,'#fff7a0');
      }
      c.restore();return;
    }
    if(v.dayIndex===2||v.dayIndex===3){
      c.save();
      for(let i=0;i<24;i++){
        const p=(i*.673+t*(.102+i%3*.017))%1;
        const x=i%2?-7.85+p*3.2:((i*4.46)%23)+1.57*p;
        const y=i%2?i%19+Math.sin(t+i):32+1.11*Math.sin(t+i);
        const [u,b]=project(x,y,3.75-4.25*p);
        c.globalAlpha=Math.sin(p*PI);
        c.save();c.translate(u,b);c.rotate(Math.sin(2*t+i));
        oval(0,0,.157,.078,i%3?'#ffbb3b':'#f08039','#8c662d94',.022);
        c.restore();
      }
      c.restore();
    }
    if(v.dayIndex!==4){
      sparrow(19.99,29.72,t,false);
      sparrow(21.43,29.04,t+1.7,true);
      sparrow(33.94,10.66,t+1.1,true);
    }
  }
  function reaction([x,y],happy,opacity){
    c.save();c.translate(...project(x,y,2.72));c.globalAlpha=opacity;
    oval(0,0,.51,.485,white,ink,.058);
    poly([[-.11,.42],[.02,.658],[.19,.386]],white);
    if(happy){
      oval(-.127,-.066,.166,.172,'#ef4761');oval(.127,-.066,.166,.172,'#ef4761');
      poly([[-.252,.04],[0,.273],[.252,.04]],'#ef4761');
    }else{
      oval(0,0,.287,.288,'#ffe093',ink,.055);
      line([[0,-.193],[0,0],[.141,.072]],ink,.077);
    }
    c.restore();
  }
  function ambience(v,t){
    c.save();
    if(v.phase!=='evening'){
      for(let i=0;i<5;i++){
        const pulse=(t*.54+i*.41)%1;
        c.globalAlpha=Math.sin(pulse*PI)*.68;
        const [u,b]=project(22.9+i*.6,.82,1.78+1.03*pulse);
        const drift=.095*Math.sin(i+t*3);
        line([[u,b],[u+drift,b-.17],[u+.025,b-.36]],white,.092);
      }
    }
    c.globalAlpha=1;
    if(v.dayIndex===4){
      for(const x of [15.46,19.22]){
        const [u,b]=project(x,27.11,2.94);
        for(const j of [-1,1,0]){
          const a=u+j*.46+.17*Math.sin(t*1.82+j);
          const d=b-1.22+.43*Math.abs(j)+.093*Math.cos(t*2+j);
          line([[u,b],[a,d]],ink,.036);
          oval(a,d,.344,.426,hue[(j+1)+(x>16?3:0)],ink,.047);
          oval(a-.119,d-.16,.067,.122,'#ffffffa6');
        }
      }
    }
    if(v.phase==='morning'&&v.event!=='rain'){
      // Small movement on the edge of the yard, away from the counters.
      for(const [x,y,i] of [[7.9,30.79,0],[21.62,30.86,1],[36.54,3.03,2]]){
        const [u,b]=project(x+1.24*Math.sin(t*.94+i),y+.46*Math.cos(t+i),.38+.46*Math.sin(1.7*t+i));
        const wing=.089+.106*Math.abs(Math.cos(t*12));
        oval(u,b,.086,.124,ink);
        for(let j of [-1,1])oval(u+j*wing*.93,b-.061,wing,.17,i===1?'#fff9d1':'#ff9a35',ink,.029);
        oval(u,b-.021,.045,.134,ink);
      }
      for(let i=0;i<25;i++){
        const life=(i*.677+t*.33)%1;
        c.globalAlpha=.84*Math.sin(life*PI);
        spot(.58+3*(i%4)*.26+life,i%25,1.31+life,.044,.053,white);
      }
    }
    yardLife(v,t);c.restore();
  }
  class SchoolScene{
    constructor(canvas){
      this.canvas=canvas;this.layer=document.createElement('canvas');
      this.sprites=new Map();this.people=new Map();
    }
    point(name){
      if(!this.scale)return null;
      let p=({kitchen:[20.5,3.7,2.42],cash:[25.45,12.21,2.6],seats:[24.46,21.6,1.58],class:[4,13,1.68],amina:this.amina,room:[34.72,17.51,1.9],teacher:[3.8,1.14,2.48]})[name];
      if(/^class[0-5]$/.test(name)){
        const [x,y]=lessons[Number(name.at(-1))];p=[x+4,y+3.28,1.65];
      }
      if(!p)return null;
      const [a,b]=project(...p);
      return [this.ox+a*this.scale,this.oy+b*this.scale];
    }
    sprite(st,step,seated,tray,back,mood){
      const key=[st.id,step,seated,tray,back,mood].join('.');
      let s=this.sprites.get(key);
      if(!s){
        const size=44, r=document.createElement('canvas');
        r.width=size*2; r.height=size*3;
        const ctx=c;c=r.getContext('2d');c.lineJoin=c.lineCap='round';
        c.setTransform(size,0,0,size,size,size*2.55);
        child(st.id,st.group,step,seated,tray,back,null,mood);
        c=ctx;this.sprites.set(key,s=r);
      }
      return s;
    }
    draw(v){
      const el=this.canvas,w=el.clientWidth,h=el.clientHeight;
      if(!w||!h)return;
      const d=Math.min(2,window.devicePixelRatio||1), top=v.insets?.top||0, bottom=v.insets?.bottom||0;
      this.scale=Math.min(w/61.5,(h-top-bottom)/(v.phase?31.9:31.39));
      this.ox=w*.5-2.5*this.scale;this.oy=top+(h-top-bottom)*.5-(v.phase?11.99:11.53)*this.scale;
      const lineLength=v.phase==='lunch'?v.queues?.kitchen:0;
      const corridors=lineLength>88?2:lineLength>50?1:0;
      const key=[w,h,top,bottom,d,v.seats,v.registers,v.phase,v.room,v.hall,v.dayIndex,v.wide,v.club,v.event,corridors].join(',');
      const a=this.scale*d;let first=false;
      if(this.lastKey!==key){
        this.lastKey=key;
        const px=Math.round(w*d),py=Math.round(h*d);
        if(el.width!==px||this.layer.width!==px)el.width=this.layer.width=px;
        if(el.height!==py||this.layer.height!==py)el.height=this.layer.height=py;
        c=this.layer.getContext('2d',{alpha:false});
        c.setTransform(a,0,0,a,this.ox*d,this.oy*d); c.lineJoin=c.lineCap='round';
        campus(v,corridors);first=true;
      }
      c=el.getContext('2d',{alpha:false});c.resetTransform();c.drawImage(this.layer,0,0);
      c.setTransform(a,0,0,a,this.ox*d,this.oy*d);c.lineJoin=c.lineCap='round';
      const dt=v.time-this.lastTime;this.lastTime=v.time;
      const lesson=v.phase==='lessons',morning=v.phase==='morning',closed=v.phase==='evening';
      const motion=!v.reduced;
      const time=v.phaseTime||0;
      const seconds=!motion?0:morning||closed?v.idle||0:lesson?time/360:(v.time||0)/22.5;
      const club=closed&&v.club;
      const practice=lesson&&time>=9900&&time<12600;
      const split=practice&&v.room&&v.teacher&&v.method==='split';
      const staffed=closed?0:v.staffedRegisters??v.registers;
      let students=closed?club?clubRoll:[]:v.students?.length?v.students:roll;
      if(v.dayIndex===4&&(morning||lesson)&&students.length===120)students=students.concat(visitors);
      const rest=lesson&&time<9900&&time%3300>=2700;
      if(first||closed)this.people.clear();
      this.amina=null;
      const list=[];
      let heart,clock;
      for(let st of students){
        const guest=st.group===6;
        let p;
        if(club)p=v.room?labSeat(st.order):lessonSeat({group:0,order:st.order});
        else if(guest&&(morning||lesson))p=receptionSeat(st.order);
        else if(split&&st.group===0&&st.order>=10)p=labSeat(st.order-10);
        else p=lesson||morning?lessonSeat(st):position(st,v,staffed);
        const prev=this.people.get(st.id);
        const seated=guest?st.stage==='eat':morning||lesson||club||['eat','done','class'].includes(st.stage);
        if(!first&&prev&&dt>=0&&dt<6&&!seated)p=interpolate(prev,p,1-Math.exp(-dt*.54));
        this.people.set(st.id,p);
        if(st.id===0)this.amina=[...p,2.31];
        const walking=motion&&!seated&&prev&&(Math.abs(prev[0]-p[0])+Math.abs(prev[1]-p[1])>.01);
        list.push({st,p,seated,walking});
      }
      for(const {p,seated} of list)if(!seated)shade(...p,.02-clamp(p[1]-26)*.65,.559,.231);
      if(lesson||morning){
        lessons.forEach(([x,y],i)=>{
          // The same teacher supervises alternating groups when no
          // substitute has been hired for 6B.
          const absent=v.dayIndex===1&&i===1;
          const shared=v.dayIndex===1&&!v.teacher;
          const covering=lesson&&Math.floor(time/1650)%2===1;
          if(shared&&(i===0&&covering||i===1&&!covering))return;
          const drift=motion?(lesson?.62:.18)*Math.sin(seconds*1.36+i*4.48):0;
          list.push({p:[x+3.85+drift,y+1.17],teacher:absent?(shared?0:6):i,assistant:morning||rest});
        });
        if(v.teacher&&practice&&v.dayIndex!==1){
          if(split) list.push({p:[35.75,15.34],teacher:6,assistant:true});
          if(v.method==='assist')list.push({p:[6.48,3.13],teacher:6,assistant:true});
        }
      }
      if(club)list.push({p:v.room?[35.75,15.34]:[3.85,1.17],teacher:0,assistant:true});
      if(!closed)for(let j=0;j<v.registers;j++)list.push({p:[24+3*j,13],register:true,active:j<staffed});
      list.sort((a,b)=>a.p[0]+a.p[1]-b.p[0]-b.p[1]);
      for(const {p,st,seated,walking,register,active,teacher,assistant} of list){
        if(register){till(p[0],11.7,active);continue;}
        if(teacher!==undefined){teacherAt(p,teacher,seconds,assistant);continue;}
        const [x,y]=p,[u,b]=project(x,y,-.65*clamp(y-26));
        const tray=!lesson&&!morning&&['toCash','cash','wait','toSeat'].includes(st.stage);
        const eating=!lesson&&!morning&&st.stage==='eat';
        const turned=(morning&&st.id%4===1)||(rest&&st.id%3!==1);
        const back=eating?st.seat%4>1:!turned&&(seated||st.stage==='return');
        const pace=seconds*12.6+st.id;
        const step=walking?(Math.sin(pace)<0?-1:1):0;
        const s=lesson||morning?.812:seated?.87:1;
        const inLine=st.stage==='kitchen'||st.stage==='cash'||st.stage==='wait';
        const impatient=inLine&&st.slot>12&&(st.id%3===0||st.slot>26);
        const r=this.sprite(st,step,seated,tray,back,eating?'happy':impatient?'waiting':'');
        const bob=motion&&(lesson||morning||club||inLine)?.044*Math.cos(seconds*2.87+st.id*1.27):0;
        c.save();c.translate(u,b-(seated?.46:0)-(walking?.088*Math.abs(Math.cos(pace)):0)+bob);
        const flip=eating?!back:st.id%3===1&&!tray;
        c.scale(flip?-s:s,s);
        if(motion){
          if(lesson||morning||club)c.rotate(.056*Math.sin(seconds*2.4+st.id));
          else if(eating)c.rotate(.073*Math.max(0,Math.cos(3.14*seconds+st.id)));
          else if(impatient)c.rotate(.083*Math.sin(2.15*seconds+st.id));
        }
        c.drawImage(r,-1,-2.55,2,3);
        const cycle=seconds+st.group*.67;
        if(motion&&lesson&&!rest&&st.group!==6&&cycle%2.77<1.77&&st.order===(Math.floor(cycle/2.77)*7+3*st.group)%20)raisedHand(st,seconds);
        c.restore();
        if(eating){
          const a=y+(back?-.67:.67);
          tile(x-.38,a-.27,.76,.54,.994,'#83c1e1');
          spot(x,a,1.02,.312,.145,white,'#728694');
          const amount=1-.77*clamp(st.progress||0);
          spot(x,a,1.055,.188*amount,.086*amount,'#f18a34');
        }
        if(motion&&v.phase==='lunch'&&st.id!==0){
          if(!heart&&st.stage==='return'&&st.id%7===1&&st.progress<.73)
            heart=[p,Math.sin(st.progress/.73*PI)];
          const beat=(seconds+.137*st.id)%5.7;
          if(!clock&&impatient&&st.id%9===0&&beat<1.47)
            clock=[p,Math.sin(beat/1.47*PI)];
        }
      }
      if(heart)reaction(heart[0],true,heart[1]);
      if(clock)reaction(clock[0],false,clock[1]);
      if(motion&&lesson&&!rest)lessonEffects(seconds,split);
      if(v.phase)ambience(v,seconds);
    }
  }
  window.SchoolScene=SchoolScene;
})();

