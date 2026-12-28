(() => {
'use strict';
const $ = id => document.getElementById(id);
const modal=$('modal'),canvas=$('world'),scene=new SchoolScene(canvas);
const key='school-tycoon.v1';
let saved={};
try { saved=JSON.parse(localStorage.getItem(key)) || {}; } catch {}
const params=new URLSearchParams(location.search);
const lab=$('lab');
let en=saved.en??(params.has('lang')?params.get('lang')==='en':location.protocol!=='file:'), muted=saved.muted===true, speed=[1,2,4].includes(saved.speed)?saved.speed:1;
const actions=['cash','tables','early'];
const choiceLabels=()=>({base:t('Без изменений','Original'),cash:t('Вторая касса','Second till'),tables:t('Ещё столы','More tables'),early:t('Ранний обед','Early lunch')});
const cost={base:0,cash:700,tables:350,early:0};
const t=(r,e)=>en?e:r;
const icon=art;
const money=n=>String(n).replace(/(\d)(\d{3})$/,'$1 $2');
const time=s=>String(Math.floor(s/60)).padStart(2,'0')+':'+String(Math.floor(s%60)).padStart(2,'0');
const clock=(choice,s)=>time((choice==='early'?715:720)+s/60);
const at=(choice,s)=>s==null?'—':clock(choice,s)+':'+time(s).slice(-2);
const portrait='<img src="assets/amina.svg" alt="">';
const smile='<img src="assets/happy.svg" alt="">';
const base=new LunchSim('base').advance(900).report();
const snapshot=460;
let sim,mode='choose',choice='base',paused=true,showAmina=false,zoom=1,pan=[0,0],view;
let last=0,dirty=true,carry=0,drag=null,director,previousSave=0;
const isDay=()=>mode==='day';
const hall=new Audio('assets/hall.wav');
hall.loop=true;hall.volume=.21;
let audio;
function cue(ring=false){
 if(muted || !window.AudioContext) return;
 audio??=new AudioContext();
 if(audio.state==='suspended') audio.resume().catch(()=>{});
 // One short mechanical strike. Inharmonic partials decay independently.
 const now=audio.currentTime;
 for(const [hz,level,len] of (ring?[[1030,.061,.65],[1610,.02,.42],[2870,.026,.23],[4325,.012,.13]]:[[640,.025,.055],[1120,.012,.038]])){
  const osc=audio.createOscillator(),g=audio.createGain();
  osc.frequency.value=hz;
  g.gain.setValueAtTime(0,now);g.gain.linearRampToValueAtTime(level,now+.004);
  g.gain.exponentialRampToValueAtTime(.0001,now+len);
  osc.connect(g).connect(audio.destination);osc.start(now);osc.stop(now+len);
 }
}
function running(){return (mode==='watch'||isDay())&&!paused&&!dragSeek&&!modal.open&&!lab.open&&!document.hidden}
function sound(){if(running()&&!muted&&(!isDay()||director.phase()==='lunch'))hall.play().catch(()=>{});else hall.pause()}
function save(){
 try {localStorage.setItem(key,JSON.stringify({choice,mode,time:sim?.time,speed,en,muted,monday:director?.save()}))} catch {}
}
function button(action,content,cls='',title=''){
 return '<button data-act="'+action+'" class="'+cls+'" '+(title?'title="'+title+'" aria-label="'+title+'"':'')+'>'+content+'</button>';
}
const round=(action,symbol,label)=>button(action,icon(symbol),'round',label);
const row=(label,value)=>'<div class="line"><span>'+label+'</span><b>'+value+'</b></div>';
const metric=(sprite,id,label)=>'<div class="row" id="r-'+id+'">'+icon(sprite)+label+'<b id="'+id+'"></b></div>';
function top(){
 $('labEntry').innerHTML=icon('tray')+t('Моя настоящая школа','My real school');
 document.documentElement.lang=en?'en':'ru';
 canvas.setAttribute('aria-label',t('Школа в разрезе. Перетащите для перемещения.','School floor plan. Drag to move.'));
 $('header').innerHTML='<div class="pill">'+icon('calendar')+t('Понедельник','Monday')+'</div><div class="pill">'+icon('clock')+'<b id="clock"></b></div><div class="pill">'+icon('coin')+'<b>'+money(2000-cost[choice])+'</b></div>';
 $('tools').innerHTML=round('mute',muted?'muted':'sound',muted?t('Включить звук','Sound on'):t('Выключить звук','Sound off'))+round('settings','gear',t('Настройки','Settings'));
 $('zoom').innerHTML=round('plus','plus',t('Приблизить','Zoom in'))+round('minus','minus',t('Отдалить','Zoom out'));
 $('info').innerHTML='<div class="title">'+icon('bell')+'<div>Lunch <strong>Rush</strong></div></div>'+
 '<div class="stats">'+t('До звонка','Bell in')+'<b id="timer"></b></div><div class="track"><i id="bar"></i></div>'+
 metric('food','eaten',t('Пообедали','Finished'))+metric('people','queue',t('К кассе','Till queue'))+metric('chair','free',t('Свободно','Free seats'))+metric('tray','stock',t('Порции','Portions'))+
 button(mode==='choose'?'base':'reset',icon('again')+ (mode==='choose'?t('Смотреть с начала','Watch from start'):t('К выбору','Change plan')),'replay');
 $('markers').innerHTML=['kitchen','cash','seats','amina'].map((id,i)=>'<div id="pin-'+id+'" class="pin '+(i===3?'ami':'')+'">'+button(id,'', 'tag',i===3?t('Амина','Amina'):'')+'</div>').join('');
 if(isDay())director.mount();
 else{
   $('game').dataset.phase='tutorial';
   $('info').insertAdjacentHTML('beforeend',button('monday',icon('calendar')+t('К школе','Back to school'),'replay'));
   bottom();
 }
 dirty=true;
}
function bottom(){
 if(mode==='choose'){
  $('bottom').innerHTML='<div class="hint">'+t('Как <span>спасти</span> перемену?','How can you <span>fix</span> lunch?')+'</div><div class="actions">'+actions.map((id,i)=>
   button('pick-'+id,'<span class="tile">'+icon(id)+'</span><span><b>'+choiceLabels()[id]+'</b><span class="price">'+(i===2?icon('clock')+t('На 5 мин раньше','5 min earlier'):icon('coin')+money(cost[id])+(i===1?t(' · +12 мест',' · +12 seats'):t(' с кассиром',' · staffed')))+'</span></span><span class="go">'+icon('arrow')+'</span>','action '+id)).join('')+'</div>';
 }else{
  $('bottom').innerHTML='<div class="hint">'+choiceLabels()[choice]+'</div><div class="control panel">'+
  button('play',icon(paused?'play':'pause'),'round primary',paused?t('Продолжить','Resume'):t('Пауза','Pause'))+
  '<input id="seek" type="range" min="0" max="'+sim.duration+'" value="'+Math.floor(sim.time)+'" aria-label="'+t('Время перемены','Lunch timeline')+'">'+
  '<div class="speed">'+[1,2,4].map(n=>button('speed-'+n,'×'+n,speed===n?'on':'')).join('')+'</div>'+
  button('finish',t('Итоги','Results')+icon('arrow'),'btn primary')+'</div>';
 }
 dirty=true;
}
function changeText(id,value){const el=$(id); if(el.textContent!==String(value))el.textContent=value;}
function syncHud(v){
 changeText('clock',clock(choice,v.time));changeText('timer',time(v.duration-v.time));
 $('bar').style.width=100*(1-v.time/v.duration)+'%';
 changeText('eaten',v.eaten+' / 120');changeText('queue',v.queues.cash);
 changeText('free',v.free+' / '+v.seats);changeText('stock',v.stock);
 $('r-queue').classList.toggle('hot',v.queues.cash>=15);
 if($('seek') && !dragSeek) $('seek').value=Math.floor(v.time);
 const stage=v.students[0].stage;
 const quote=stage==='cash'&&v.queues.cash>10?t('Я опять не успею поесть!','I’ll miss lunch again!'):
 stage==='wait'?t('А где мне сесть?','Where can I sit?'):
 stage==='eat'?t('Надеюсь, успею до звонка!','Hope I finish in time!'):
 stage==='return'||stage==='done'&&sim.report().amina.finished!=null?t('Успела! Можно на урок.','I made it! Back to class.'):null;
 const msg=$('message');
 if(msg.dataset.text!==String(quote)){
   msg.innerHTML=quote?button('amina',((stage==='return'||stage==='done')?smile:portrait)+'<span><em>'+t('Амина','Amina')+'</em>'+quote+'</span>','quote'):'';
   msg.dataset.text=String(quote);
 }
}
function clamp(a,min,max){return Math.max(min,Math.min(max,a))}
function project(){
 const w=innerWidth,h=innerHeight;
 if(showAmina){
   const pt=scene.point('amina');
   if(pt)pan=[(w/2-pt[0])*zoom,(h/2-pt[1])*zoom];
 }
 const m=zoom===1?0:1;
 pan=[clamp(pan[0],-w*(zoom-1)/2,w*(zoom-1)/2),clamp(pan[1],-h*(zoom-1)/2,h*(zoom-1)/2)];
 canvas.style.transform='translate('+pan[0]+'px,'+pan[1]+'px) scale('+zoom+')';
 canvas.style.cursor=m?'grab':'zoom-in';
 const rem=parseFloat(getComputedStyle(document.documentElement).fontSize);
 const bottomY=$('bottom').getBoundingClientRect().top;
 const placed=[$('info').getBoundingClientRect(),$('message').getBoundingClientRect(),$('zoom').getBoundingClientRect()];
 const qs=view.queues||{};
 const pins=(isDay()?director.markerData():null)??[
   ['amina','',portrait,-.6],
   ['cash','cash',t('Касса','Till')+' · '+qs.cash,-.8],
   ['kitchen','tray',t('Раздача','Serving')+' · '+qs.kitchen,-1.9],
   ['seats','chair',t('Места','Seats')+' · '+(view.seats-view.free)+'/'+view.seats,.5]];
 for(const [name,key,value,offset] of pins){
  const pin=$('pin-'+name),pt=scene.point(name);
  const tag=pin.firstElementChild;
  const html=key?icon(key)+value:value;
  if(tag.dataset.value!==value){tag.innerHTML=html;tag.dataset.value=value}
  tag.classList.toggle('hot',qs[name]>=15&&qs[name]===Math.max(...Object.values(qs)));
  pin.hidden=!pt || (showAmina && name!=='amina');
  if(pin.hidden)continue;
  const x=(pt[0]-w/2)*zoom+w/2+pan[0],y=(pt[1]-h/2)*zoom+h/2+pan[1]+offset*rem;
  if(x<rem*3||x>w-rem*3||y<rem*8||y>bottomY+rem){pin.hidden=true;continue}
  pin.style.left=x+'px';pin.style.top=y+'px';
  const r=pin.getBoundingClientRect();
  if(placed.some(p=>r.left<p.right&&p.left<r.right&&r.top<p.bottom&&p.top<r.bottom))pin.hidden=true;
  else placed.push(r);
 }
}
function render(){
 const h=innerHeight,rem=parseFloat(getComputedStyle(document.documentElement).fontSize);
 const compact=innerWidth<=680 && innerHeight>=innerWidth;
 const top=$(compact?'info':'header').getBoundingClientRect().bottom;
 view=isDay()?director.scene():sim.view();
 view.insets={top,bottom:compact?rem*(h<=730?18:22):Math.max(h-$('bottom').getBoundingClientRect().top-rem,rem*9.1)};
 view.reduced=reduced;
 if(view.phase==='morning'||view.phase==='evening')view.idle=idleFrame/1000;
 scene.draw(view);
 if(!isDay()||director.phase()==='lunch')syncHud(view);
 if(isDay())director.sync();
 project();dirty=false;
}
function refreshDay(stop=true,ring=false){
 const prev=$('game').dataset.phase;
 if(modal.open)modal.close();
 mode='day';paused=stop;carry=0;last=0;dragSeek=false;
 const s=director.state();
 if(prev!==s.phase){zoom=1;pan=[0,0];showAmina=false}
 choice=s.early?'early':'base';sim=s.sim;
 top();render();sound();save();
 if(ring)cue(true);
}
function init(which='base',atSec=snapshot,phase='choose',stop=true){
 choice=which;mode=phase;paused=stop;carry=0;last=0;dragSeek=false;
 showAmina=false;zoom=1;pan=[0,0];
 sim=new LunchSim(choice).advance(atSec);
 delete $('message').dataset.text;
 top();render();sound();save();
}
function finish(){
 sim.advance(sim.duration-sim.time);paused=true;mode='report';bottom();render();cue(true);save();report();
}
let idleFrame=0;const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
function tick(now){
 const elapsed=last?Math.max(0,Math.min(.4,(now-last)/1000)):0;last=now;
 if(running()){
  carry+=elapsed*(isDay()&&director.phase()!=='lunch'?360:22.5)*speed;
  const n=Math.floor(carry);
  if(n>0){
    carry-=n;dirty=true;
    if(isDay()){
      director.advance(n);
      if(now-previousSave>2000){save();previousSave=now}
    }else{sim.advance(n);if(sim.done)finish()}
  }
 }
 if(isDay() && ['morning','report'].includes(director.phase()) && !lab.open && !modal.open && !document.hidden && !reduced && now-idleFrame>90){dirty=true;idleFrame=now}
 if(dirty)render();
 requestAnimationFrame(tick);
}
function popup(title,content,wide=false){
 modal.className=wide?'wide':'';
 modal.innerHTML=button('close',icon('close'),'round x',t('Закрыть','Close'))+'<h2>'+title+'</h2>'+content;
 if(!modal.open)modal.showModal();
 modal.scrollTop=0;sound();
}
function dismiss(){
 modal.close();
 if(mode==='report'){mode='watch';paused=true;bottom();save()}
 last=0;sound();
}
function settings(){
 if(isDay())return director.menu();
 popup(t('Настройки','Settings'),
 row(t('Язык','Language'),button('language',en?'Русский':'English','btn minor'))+
 row(t('Звук','Sound'),button('sound',icon(muted?'muted':'sound')+(muted?t('Выкл','Off'):t('Вкл','On')),'btn minor'))+
 '<p>'+t('Успеют ли 120 учеников поесть за 15 минут? Выбери одно изменение и сравни его с исходной переменой. На еду за столом нужно 5 минут.','Can 120 students eat in 15 minutes? Make one change and compare it with the original lunch. Eating takes 5 minutes.')+'</p>'+
 '<p>'+t('1, 2, 3 — выбрать решение. Пробел — старт или пауза. + и − меняют масштаб. Мышью можно сдвигать увеличенную карту.','1, 2, 3 — choose an option. Space — start or pause. + and − zoom. Drag the enlarged map to move it.')+'</p>'+
 '<div class="next">'+button('reset',t('Сбросить опыт','Start over'),'btn')+button('close',t('В игру','Back to game'),'btn primary')+'</div>');
}
function pick(id){
 const detail={
 cash:t('Купим кассу за 600 и наймём кассира за 100 на сегодня. Две кассы смогут обслужить 12 учеников в минуту. Уроки идут по расписанию.','Buy a till for 600 and hire a cashier for 100 today. Two tills can serve 12 students per minute. Lessons stay on schedule.'),
 tables:t('В столовой станет 48 мест вместо 36. За кассой останется один сотрудник. Расписание уроков не изменится.','Increase capacity from 36 seats to 48. One cashier stays on duty. No lessons change.'),
 early:t('6А начнёт обед в 11:55 и вернётся в 12:10. Класс потеряет 5 минут робототехники. Остальные придут в 12:00.','6A starts lunch at 11:55 and returns at 12:10, losing 5 minutes of robotics. Everyone else comes at 12:00.')
 }[id];
 popup(choiceLabels()[id],'<div class="wrap"><div class="tile '+id+'">'+icon(id)+'</div><p>'+detail+'</p></div>'+
 row(t('Расходы','Cost'),icon('coin')+money(cost[id]))+row(t('Останется','Remaining'),icon('coin')+money(2000-cost[id]))+
 '<p>'+t('Учебная перемена. Повторим с теми же учениками. После опыта бюджет восстановится.','Practice lunch with the same students. The budget resets after the trial.')+'</p>'+
 '<div class="next">'+button('close',t('Назад','Back'),'btn')+button('start-'+id,icon('play')+t('Повторить','Run trial'),'btn primary')+'</div>');
}
function station(id){
 const v=view;
 const options={
  cash:[t('Касса','Checkout'),(v.staffedRegisters??v.registers)*6,t('После оплаты ученик ищет свободный стул.','Students look for a free seat after paying.')],
  kitchen:[t('Раздача','Serving counter'),v.event==='delivery'?10:12,(v.event==='delivery'?t('Поставка задержалась. Осталось порций','Late delivery. Portions left'):t('Повар выдаёт одну порцию каждые 5 секунд. Осталось порций','The cook serves a meal every 5 seconds. Portions left'))+' — '+v.stock+'.'],
  seats:[t('Обеденный зал','Dining hall'),null,t('Стул закрепляется за учеником, пока тот идёт к столу и ест. Обед занимает 5 минут.','Seats are reserved while students walk to them and eat. Eating takes 5 minutes.')]
 };
 const [label,rate,description]=options[id],r=sim.report();
 popup(label,'<p>'+description+'</p>'+ (rate?row(t('В минуту','Per minute'),rate):row(t('Свободно','Available'),v.free+' / '+v.seats))+
 row(t('В очереди','In line'),v.queues[id])+row(t('Обслужено','Served'),r.served[id])+row(t('Среднее ожидание','Mean wait'),time(r.wait[id]))+
 '<div class="next">'+button('close',t('В игру','Back to game'),'btn primary')+'</div>');
}
function amina(){
 const a=sim.report().amina;
 const ids=['depart','arrive','food','paid','seated','finished','back','deadline'];
 const labels=en?['Left class','Joined serving line','Got a tray','Paid','Sat down','Finished eating','Back in class','Next bell']:['Вышла из класса','Встала за едой','Получила поднос','Оплатила','Села за стол','Доела','Вернулась в класс','Следующий звонок'];
 popup(t('Путь Амины · 6А','Amina’s route · 6A'),'<table class="compare"><thead><tr><th>'+t('Этап','Stage')+'</th><th>'+choiceLabels().base+'</th><th>'+t('Сейчас','Now')+'</th></tr></thead><tbody>'+
 ids.map((id,i)=>'<tr><td>'+labels[i]+'</td><td>'+at('base',base.amina[id])+'</td><td>'+at(choice,a[id])+'</td></tr>').join('')+'</tbody></table>'+
 '<p>'+t('Слева вся перемена без изменений. Справа события до выбранного момента. Прочерк означает, что событие ещё не произошло.','The left side shows the full original lunch. The right side shows events up to this point. A dash means it hasn’t happened.')+'</p>'+
 '<div class="next">'+button('follow',t('Следить за Аминой','Follow Amina'),'btn primary')+button(mode==='report'?'result':'close',mode==='report'?t('Итоги','Results'):t('Назад','Back'),'btn')+'</div>');
}
function report(){
 mode='report';
 const r=sim.report(),diff=r.eaten-base.eaten;
 const tr=(label,a,b,cls='')=>'<tr class="'+cls+'"><td>'+label+'</td><td>'+a+'</td><td>'+b+'</td></tr>';
 const advice={
  base:t('Одна касса пропускает 6 учеников в минуту, а кухня выдаёт 12 порций. У последних в очереди остаётся меньше пяти минут на еду.','One till processes 6 students a minute while the kitchen serves 12. The last students have less than five minutes left to eat.'),
  cash:t('Обслуживание ускорилось, а столы заполнились. В пиковый момент свободного места ждали '+r.peak.seats+' учеников.','Checkout was faster, but the tables filled up. At the peak, '+r.peak.seats+' students were waiting for seats.'),
  tables:t('Даже в исходной столовой никто не ждал стула. Через одну кассу по-прежнему проходят только 6 учеников в минуту.','Even in the original hall, no one waited for a seat. The till still processes only 6 students a minute.'),
  early:t('6А освободил кассу для других классов раньше. Ради этого 20 учеников пропустили по 5 минут робототехники.','6A freed up the till earlier for the other classes. Each of the 20 students missed 5 minutes of robotics.')
 };
 const improved=choice!=='base';
 const a=r.amina;
 const aminaNote=a.finished!=null?t('Амина успела поесть и вернуться на урок.','Amina finished and got back to class on time.'):
  a.seated==null?t('Амине не хватило времени дойти до стола.','Amina never made it to a table.'):
  t('Амина села за стол в '+at(choice,a.seated)+'. До звонка оставалось '+time(a.deadline-a.seated)+' из нужных 5 минут.','Amina sat down at '+at(choice,a.seated)+'. She had '+time(a.deadline-a.seated)+' left and needed 5 minutes.');
 const line=(label,key,fmt=n=>n)=>tr(label,fmt(base[key]),fmt(r[key]));
 popup(t('Итоги перемены','Lunch results')+(diff?' · +'+diff:''),'<table class="compare"><thead><tr><th>'+t('Из 120 учеников','Out of 120')+'</th><th>'+t('Было','Before')+'</th><th>'+choiceLabels()[choice]+'</th></tr></thead><tbody>'+
 tr(t('Пообедали','Finished eating'),base.eaten,r.eaten,'main')+
 line(t('Не прошли кассу','Didn’t pay in time'),'unserved')+line(t('Оплатили, но не доели','Paid but didn’t finish'),'unfinished')+line(t('Поели, но опоздали','Finished but late to class'),'late')+
 tr(t('Пик очереди к кассе','Peak till queue'),base.peak.cash,r.peak.cash)+tr(t('Пик очереди за местом','Peak seat queue'),base.peak.seats,r.peak.seats)+
 tr(t('Потрачено','Spent'),0,cost[choice])+'</tbody></table><p>'+advice[choice]+'</p>'+
 '<details><summary>'+t('Сколько учеников пообедало в каждом классе','Meals finished by class')+'</summary><table class="compare">'+r.groups.map((n,i)=>tr('6'+(en?'ABCDEF':'АБВГДЕ')[i],base.groups[i]+' / 20',n+' / 20')).join('')+'</table></details>'+
 '<div class="wrap">'+(a.finished!=null?smile:portrait)+'<p>'+aminaNote+'</p></div>'+
 '<div class="next">'+button('monday',t('К школе','To school'),'btn minor')+button('amina',t('Путь Амины','Amina’s route'),'btn minor')+button('restart',icon('again')+t('Повтор','Replay'),'btn')+button('reset',improved?t('Другой вариант','Try another'):t('Изменить обед','Make a change'),'btn primary')+'</div>',true);
 save();
}
function setZoom(n,x=innerWidth/2,y=innerHeight/2){
 showAmina=false;
 n=clamp(n,1,2.5);
 pan=pan.map((v,i)=>v*n/zoom+((i?y:x)-(i?innerHeight:innerWidth)/2)*(1-n/zoom));
 zoom=n;project();
}
function play(){
 if(isDay())return director.play();
 if(mode==='choose')init('base',0,'watch',false);
 else if(sim.done)init(choice,0,'watch',false);
 else{paused=!paused;bottom();last=0;sound();save()}
}
function act(action){
 if(action==='lab'){
   openSchoolLab(lab,t,icon);sound();return;
 }
 if(action==='monday'){refreshDay(true);director.restoreWindow();return}
 if(isDay()&&action.startsWith('d-'))return director.act(action.slice(2));
 if(isDay()&&action==='amina')return director.act('pupil-0');
 if(action==='mute'||action==='sound'){
   muted=!muted;cue();top();if(modal.open)settings();sound();save();return;
 }
 if(action==='quicklang'){
   en=!en;top();render();save();return;
 }
 if(action==='language'){
   en=!en;top();render();settings();save();return;
 }
 if(action==='settings')return settings();
 if(action==='close')return dismiss();
 if(action==='amina')return amina();
 if(action==='result')return report();
 if(['cash','kitchen','seats'].includes(action))return station(action);
 if(action.startsWith('pick-'))return pick(action.slice(5));
 if(action==='follow'){
  const restart=sim.done||mode==='choose';dismiss();
  if(restart)init(choice,0,'watch',false);
  else if(paused)play();
  showAmina=true;zoom=1.7;dirty=true;return;
 }
 if(action==='plus'||action==='minus')return setZoom(zoom+(action==='plus' ? .35 : -.35));
 if(action.startsWith('speed-')){speed=Number(action.slice(-1));bottom();save();return}
 if(action==='reset'){dismiss();return init()}
 if(action.startsWith('start-')||action==='restart'||action==='base'){
   const id=action==='restart'?choice:action==='base'?'base':action.slice(6);
   dismiss();init(id,0,'watch',false);cue(true);return;
 }
 if(action==='play')return play();
 if(action==='finish')return finish();
}
document.addEventListener('click',e=>{
 const btn=e.target.closest('button[data-act]');if(!btn)return;
 const id=btn.dataset.act;
 if(!['mute','sound','restart','base','finish'].includes(id)&&!id.startsWith('start-'))cue();
 act(id);
});
modal.addEventListener('cancel',e=>{e.preventDefault();dismiss()});
modal.addEventListener('click',e=>{
 const r=modal.getBoundingClientRect();
 if(e.target===modal&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dismiss();
});
lab.addEventListener('close',()=>{last=0;sound()});
let dragSeek=false;
document.addEventListener('input',e=>{
 if(e.target.id!=='seek')return;
 dragSeek=true;sound();
 sim=new LunchSim(choice).advance(+e.target.value);
 dirty=true;last=0;save();
});
document.addEventListener('change',e=>{
 if(e.target.id!=='seek')return;
 dragSeek=false;last=0;if(sim.done)finish();else sound();
});
canvas.addEventListener('wheel',e=>{e.preventDefault();setZoom(zoom-Math.sign(e.deltaY)*.22,e.clientX,e.clientY)},{passive:false});
canvas.addEventListener('pointerdown',e=>{
 drag=[e.clientX,e.clientY,...pan];canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove',e=>{
 if(!drag||zoom===1)return;
 showAmina=false;pan=[drag[2]+e.clientX-drag[0],drag[3]+e.clientY-drag[1]];project();
});
canvas.addEventListener('pointerup',e=>{
 if(drag&&Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<5)setZoom(zoom===1?1.55:1,e.clientX,e.clientY);
 drag=null;
});
canvas.addEventListener('pointercancel',()=>drag=null);
document.addEventListener('keydown',e=>{
 if(lab.open||modal.open||e.ctrlKey||e.altKey||e.metaKey)return;
 if(e.code==='Space' && e.target.tagName==='BUTTON' && e.target.matches(':focus-visible') && e.target.closest('#tools,#markers,#message'))return;
 if(e.code==='Space'){e.preventDefault();if(!e.repeat){cue();play()}}
 else if(e.key==='Escape'){if(zoom>1)setZoom(1);else settings()}
 else if(e.key==='+'||e.key==='=')act('plus');
 else if(e.key==='-')act('minus');
 else if(e.key==='m'||e.key==='ь')act('mute');
 else if(['1','2','3'].includes(e.key)){
   if(isDay()){
    if(director.phase()==='morning')director.act(['build','hire','schedule'][+e.key-1]);
    else director.act('speed-'+[1,2,4][+e.key-1]);
   }else act(mode==='choose'?'pick-'+actions[+e.key-1]:'speed-'+[1,2,4][+e.key-1]);
 }
});
window.addEventListener('resize',()=>{dirty=true});
document.addEventListener('visibilitychange',()=>{last=0;save();sound()});
window.addEventListener('pagehide',save);
director=createDirector({$,t,icon,button,metric,row,time,money,portrait,smile,popup,dismiss,
 refresh:refreshDay,training:()=>{dismiss();init()},paused:()=>paused,speed:()=>speed,storage:saved.monday,
 chooseSpeed:n=>{speed=n;refreshDay(paused)}});
if(['watch','report'].includes(saved.mode)&&['base',...actions].includes(saved.choice)&&Number.isFinite(saved.time)){
 init(saved.choice,saved.time,saved.mode,true);if(saved.mode==='report')report();
}else if(saved.mode==='choose'&&saved.monday)init();
else{refreshDay(true);director.restoreWindow()}
if(params.get('mode')==='school')act('lab');
requestAnimationFrame(tick);
})();
