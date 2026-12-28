// Independent planning tool. Only numeric settings are stored locally.
function openSchoolLab(root,t,icon){
 const storageKey='school.lab.v1';
 const field=(label,initial,min,max)=>({label,initial,min,max});
 const fields={
  students:field(t('Ученики','Students'),450,1,3000),minutes:field(t('Обед, мин','Break, min'),20,5,60),
  seats:field(t('Места','Seats'),100,1,1500),eat:field(t('На еду, мин','Eating, min'),7,1,30),
  tills:field(t('Кассы','Tills'),2,1,20),rate:field(t('На кассу / мин','Per till / min'),8,1,60),
  kitchen:field(t('Кухня / мин','Kitchen / min'),20,1,200),waves:field(t('Волны','Waves'),1,1,5),
  gap:field(t('Интервал, мин','Gap, min'),5,1,20),target:field(t('Цель, %','Target, %'),80,1,100),
  tillCost:field(t('Ещё касса','Extra till'),700,0,100000),seatCost:field(t('Одно место','One seat'),30,0,100000)
 };
 const labels=Object.keys(fields);
 const defaults=Object.fromEntries(labels.map(k=>[k,fields[k].initial]));
 let saved;
 try{saved=JSON.parse(localStorage.getItem(storageKey))}catch{}
 const valid=(k,n)=>Number.isInteger(n)&&n>=fields[k].min&&n<=fields[k].max;
 const initial=labels.every(k=>valid(k,saved?.[k]))?saved:defaults;
 const title=t('Моя настоящая школа','My real school');
 const input=k=>{
   const {label,min,max}=fields[k];
   return '<label>'+label+'<input name="'+k+'" type="number" inputmode="numeric" min="'+min+'" max="'+max+'" step="1" required value="'+initial[k]+'" title="'+min+'–'+max+'"></label>';
 };
 const assumptions=t('Упрощённая модель. Ученики каждой волны приходят вместе и уходят по своему звонку. Порций хватает, ходьба не учитывается. Это расчёт для обсуждения, а не прогноз для конкретной школы.',
 'A simplified model. Students arrive together in each wave and leave at their own bell. It assumes enough meals and no walking time. Use these estimates for discussion, not as a forecast.');
 const costNote=t('Условные цены. Изменение расписания без закупок требует согласования уроков.','Illustrative costs. Staggering arrivals requires timetable changes even when purchases cost nothing.');
 const heading='<header class="labhead"><div>'+icon('tray')+'<h2 id="lab-title">'+title+'</h2></div><div><button type="button" id="labPrint">'+t('Печать / PDF','Print / PDF')+'</button><button type="button" id="labCsv">CSV ↓</button><button id="labExit" aria-label="'+t('Закрыть','Close')+'">'+icon('close')+'</button></div></header>';
 root.innerHTML=heading+'<div class="labgrid"><section class="labform"><h3>'+t('Параметры столовой','Your cafeteria')+'</h3><p>'+t('Введи данные своей школы. Скорость — человек в минуту.','Enter your school’s numbers. Rates are students per minute.')+'</p><form id="labFields">'+labels.slice(0,10).map(input).join('')+
 '<details><summary>'+t('Цены для сравнения','Compare costs')+'</summary><div>'+labels.slice(10).map(input).join('')+'</div><p>'+costNote+'</p></details></form><p id="labError" role="alert"></p><button class="resetlab" id="labReset">'+icon('again')+t('Вернуть пример','Restore example')+'</button></section>'+
 '<section class="labresults"><div id="labOutput"></div><p class="labnote">'+assumptions+'</p></section></div>';
 const get=id=>root.querySelector('#'+id);
 const form=get('labFields'),out=get('labOutput');
 const fmt=n=>n.toLocaleString(t('ru-RU','en-US'),{maximumFractionDigits:1});
 const text={kitchen:t('Раздача','Serving'),cash:t('Кассы','Tills'),seats:t('Места','Seats'),time:t('Время','Time'),none:t('Все успели','All finished')};
 const chartTitle=t('Очередь по минутам','Queue by minute');
 const keyNames=['kitchen','cash','seats'];
 const curves=['#2759bd','#ce5729','#058466'];
 const head=t(['Вариант','Поели','Мин¹','Цена'],['Scenario','Finished','Min¹','Cost']);
 const axis=t('мин','min');
 const titleNow=t('Как сейчас','As entered');
 let c,rows=[],selected=0,timer;
 function chart(r){
   const W=580,H=92,max=Math.max(1,...keyNames.map(k=>r.peak[k]));
   const x=m=>38+m/r.duration*(W-58), y=n=>H-18-n/max*(H-30);
   let svg='<svg role="img" aria-label="'+chartTitle+'" viewBox="0 0 '+W+' '+H+'">';
   for(const n of [...new Set([0,Math.round(max/2),max])])svg+='<path d="M38 '+y(n)+' H560" stroke="#d4dfeb"/><text x="31" y="'+(y(n)+4)+'" text-anchor="end">'+n+'</text>';
   for(const m of [0,Math.floor(r.duration/2),r.duration])svg+='<text x="'+x(m)+'" y="90" text-anchor="middle">'+m+'</text>';
   keyNames.forEach((k,i)=>{svg+='<polyline fill="none" stroke="'+curves[i]+'" stroke-width="3" stroke-linejoin="round" points="'+r.timeline.map(s=>x(s.minute)+','+y(s[k])).join(' ')+'"/>'});
   return '<div class="plot"><div class="legend"><b>'+chartTitle+'</b>'+keyNames.map((k,i)=>'<span style="color:'+curves[i]+'">'+text[k]+' · '+r.peak[k]+'</span>').join('')+'</div>'+svg+'</svg></div>';
 }
 function render(){
   const {r,name,config}=rows[selected],base=rows[0].r;
   const more=r.eaten-base.eaten;
   const min=SchoolLab.minSeats(config,c.target);
   const meets=r.eaten*100>=c.target*c.students;
   const metric=(label,value,cls='')=>'<div class="'+cls+'"><small>'+label+'</small><b>'+value+'</b></div>';
   const caption=t('Выбери строку для разбора','Select a row to inspect');
   const best=rows.filter(x=>x.r.eaten*100>=c.students*c.target).sort((a,b)=>a.cost-b.cost||a.r.duration-b.r.duration)[0];
   out.innerHTML='<div class="labmetrics" aria-live="polite">'+metric(t('Успели','Finished'),r.eaten+' / '+c.students)+metric(t('Доля','Share'),fmt(r.percent)+'%',meets?'hit':'low')+
    metric(t('Ждали в среднем','Avg. wait'),fmt(r.avgWait)+' '+axis)+metric(t('Ограничение','Bottleneck'),text[r.bottleneck])+'</div>'+
    '<div class="labcap"><h3>'+t('Что изменится?','What changes?')+'</h3><small>'+caption+'</small></div>'+
    '<div class="scenario headings">'+head.map(x=>'<span>'+x+'</span>').join('')+'</div>'+
    rows.map(({name,r,cost},i)=>'<button class="scenario" data-row="'+i+'" aria-pressed="'+(selected===i)+'"><b>'+name+'</b><span><i style="width:'+100*r.eaten/c.students+'%"></i><strong>'+r.eaten+'</strong></span><span>'+r.duration+'</span><span>'+fmt(cost)+'</span></button>').join('')+
    '<p class="labnote">¹ '+t('От прихода первой волны до последнего звонка.','From the first arrival to the last bell.')+' '+(best?t('Цель с минимумом затрат среди вариантов — ','Lowest cost shown meeting target — ')+best.name+'.':t('Ни один вариант не достигает цели.','None of these options reaches the target.'))+'</p>'+
    '<div class="labcap"><h3>'+name+'</h3><b>'+(more>0?'+':'')+more+t(' к исходному',' vs. baseline')+'</b></div>'+chart(r)+
    '<div class="lab-insight">'+(min===null?t('Для цели '+c.target+'% одних мест недостаточно. Проверь время и скорость обслуживания.','Seats alone cannot reach '+c.target+'%. Check time and service rates.'):t('Для цели '+c.target+'% нужно минимум '+min+' мест при этих условиях.','At least '+min+' seats are needed for '+c.target+'% under these conditions.'))+
    '<div>'+t('Не оплатили','Not checked out')+' '+r.unserved+' · '+t('Не сели','Not seated')+' '+r.noSeat+' · '+t('Не доели','Unfinished')+' '+r.unfinished+'</div></div>';
   out.querySelectorAll('[data-row]').forEach(btn=>btn.onclick=()=>{selected=Number(btn.dataset.row);render();out.querySelector('[aria-pressed=true]').focus({preventScroll:true})});
 }
 function calculate(){
   clearTimeout(timer);
   const obj=Object.fromEntries(labels.map(k=>[k,form.elements[k].valueAsNumber]));
   const bad=labels.find(k=>!valid(k,obj[k]));
   const error=bad?fields[bad].label+' · '+fields[bad].min+'–'+fields[bad].max:obj.waves>obj.students?t('Волн больше, чем учеников.','More waves than students.'):'';
   get('labError').textContent=error;
   get('labPrint').disabled=get('labCsv').disabled=!!error;
   if(error){out.hidden=true;return}
   out.hidden=false;
   c=obj;
   try{localStorage.setItem(storageKey,JSON.stringify(c))}catch{}
   rows=[];
   function add(name,change,cost){
    const config={...c,...change},r=SchoolLab.run(config);
    rows.push({name,config,r,cost});
   }
   add(titleNow,{},0);
   if(c.tills<20)add(t('+1 касса','+1 staffed till'),{tills:c.tills+1},c.tillCost);
   const delta=Math.min(1500-c.seats,Math.ceil(c.seats/4));
   if(delta)add('+'+delta+t(' мест',' seats'),{seats:c.seats+delta},delta*c.seatCost);
   for(const waves of [1,2,3,4,5]){
     if(waves===c.waves||waves>c.students)continue;
     add(t('Волны · ','Waves · ')+waves,{waves},0);
   }
   selected=0;render();
 }
 function download(){
   const cols=['students','minutes','seats','eat','tills','rate','kitchen','waves','gap','target','tillCost','seatCost'];
   const csv=[['scenario',...cols,'cost','total_minutes','finished','percent','avg_wait_minutes','unserved','no_seat','unfinished','peak_kitchen','peak_cash','peak_seats','bottleneck','min_seats_target'],...rows.map(({name,r,config,cost})=>[name.replace(/^\+/,'Add '),...cols.map(k=>config[k]),cost,r.duration,r.eaten,r.percent,r.avgWait,r.unserved,r.noSeat,r.unfinished,r.peak.kitchen,r.peak.cash,r.peak.seats,r.bottleneck,SchoolLab.minSeats(config,c.target)??'unreachable'])];
   const a=document.createElement('a');a.download='school-lunch.csv';
   a.href=URL.createObjectURL(new Blob(['\uFEFF'+csv.map(line=>line.map(v=>'"'+v+'"').join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
   a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
 }
 function print(){
   const paper=document.getElementById('paper');
   paper.innerHTML='<h1>School Tycoon · '+title+'</h1><p>'+labels.map(k=>fields[k].label+' '+c[k]).join(' · ')+'</p>'+out.innerHTML+'<p>'+assumptions+' '+costNote+'</p>';
   window.print();
 }
 form.onsubmit=e=>{e.preventDefault();calculate()};
 form.oninput=()=>{get('labPrint').disabled=get('labCsv').disabled=true;clearTimeout(timer);timer=setTimeout(calculate,140)};
 get('labReset').onclick=()=>{for(const k of labels)form.elements[k].value=defaults[k];calculate()};
 get('labCsv').onclick=download;get('labPrint').onclick=print;
 get('labExit').onclick=()=>root.close();
 root.onclose=()=>{clearTimeout(timer);document.body.classList.remove('lab-open')};
 document.body.classList.add('lab-open');calculate();root.showModal();root.scrollTop=0;
}
