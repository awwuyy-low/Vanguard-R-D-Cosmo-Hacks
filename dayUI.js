// School-day interface. The SchoolDay model owns all money, assignments and outcomes.
function createDirector({$,t,icon,button,metric,row,time,money,portrait,popup,dismiss,
                         refresh,training,paused,speed,storage,chooseSpeed}) {
 let day=new SchoolDay({seed:2026}),lastLesson=0,history=[],admin;
 const days=()=>t(['Понедельник','Вторник','Среда','Четверг','Пятница'],['Monday','Tuesday','Wednesday','Thursday','Friday']);
 const titleDay=()=>days()[day.index];
 const events=()=>t(['Первая перемена','Учитель заболел','Ремонт столовой','Кружок роботов','Открытые двери'],['Lunch rush','Teacher out sick','Cafeteria repairs','Robotics club','Open house']);
 const eventText=()=>t([
 'Успеют ли все поесть за 15 минут? Сравните расписания, наймите сотрудников или измените столовую.',
 'Учитель 6Б заболел. Без замены Данияр ведёт два класса. Наймите педагога до звонка, чтобы сохранить все занятия. При найме в 10:10 первые два урока уже не вернуть.',
 'Сегодня ремонт. Закрыто 12 мест. Добавьте столы или оставьте свободную комнату для обеда и откройте её приказом.',
 'Ученики просят организовать кружок робототехники. Он стоит 220 и требует ещё часа работы Данияра. Проверьте запас сил.',
 'На обед придут ещё 20 гостей. На 140 порций уже выделено 280. Гости занимают места, в оценку питания входят только ученики.'
 ],['Can everyone finish lunch in 15 minutes? Try a different schedule, hire staff or upgrade the cafeteria.',
 'The 6B teacher is sick. Without a substitute Daniyar covers two classes. Hire before class to save all lessons. Hiring at 10:10 cannot undo the first two periods.',
 'Repairs close 12 seats today. Buy tables or keep the spare room free and open it at lunch.',
 'Students want a robotics club. It costs 220 and an extra hour of Daniyar’s time. Check his energy.',
 '20 visitors join lunch. Funding for 140 portions (280) is reserved. Guests take seats but only students count toward your food score.'])[day.index];
 const end=2700;
 if(storage?.state){
   try{
     day=SchoolDay.restore(storage.state);
     history=(storage.history||[]).map(s=>SchoolDay.restore(s));
     if(history.length!==day.index)throw Error('History mismatch');
     lastLesson=Math.min(end,Math.max(0,Number(storage.lastLesson)||0));
   }catch{ history=[];day=new SchoolDay({seed:2026}) }
 }
 const save=()=>({state:day.save(),history:history.map(d=>d.save()),lastLesson});
 const get=()=>day.view();
 const phase=()=>day.phase==='report'&&lastLesson<end?'last':day.phase;
 const price=key=>SchoolDay.prices[key];
 const state=()=>({phase:phase(),sim:day.sim,early:get().items.early});
 const flag=(v,k)=>v.orders.some(x=>x.key===k);
 const actBtn=(id,label,css='btn',disabled=false)=>button('d-'+id,label,css).replace('<button',disabled?'<button disabled':'<button');
 const next=(...actions)=>'<div class="next">'+actions.join('')+'</div>';
 const def=(label,val)=>'<div class="detail"><span>'+label+'</span><b>'+val+'</b></div>';
 const plus=n=>n>0?'+'+n:String(n);
 const group=id=>'6'+t('АБВГДЕ','ABCDEF')[id];
 const subject=(i,period)=> i===0&&period===4?t('Робототехника','Robotics'):
   t(['Математика','География','Химия','Биология','Музыка','Астрономия'],
     ['Math','Geography','Chemistry','Biology','Music','Astronomy'])[(i+period-1)%6];
 const subjectAt=subject;
 const clockAt=s=>time(Math.floor(s/60));
 const names=()=>({
   club:t('Кружок','Club'),room:t('Лаборатория','Robotics lab'),tables:t('Ещё 12 мест','12 extra seats'),till:t('Вторая касса','Second till'),
   teacher:t('Педагог','Teacher'),cashier:t('Кассир','Cashier'),early:t('Ранний обед 6А','Early lunch for 6A'),
   hall:t('Открыть зал','Open spare hall'),extend:t('Продлить обед','Extend lunch'),
   share:t('Работа в парах','Pair work'),assist:t('Второй педагог','Co-teaching'),split:t('Две группы','Split class')
 });
 const tasks=()=>({
   absent:t('Болеет','Sick'),free:t('Отдых','Rest'),prep:t('Подготовка','Preparation'),teach:t('Уроки','Teaching'),
   assist:t('Помощь 6А','Helping 6A'),split:t('Лаборатория','Lab'),cash:t('Касса','Till'),
   cook:t('Кухня','Kitchen'),clean:t('Уборка','Cleanup')
 });
 const staffName=id=>({
   t1:t('Данияр · 6А','Daniyar · 6A'),cook:t('Айгуль · повар','Aigul · cook'),keeper:t('Завхоз','Caretaker'),
   cashier:t('Кассир','Cashier'),extraCashier:t('Кассир на смену','Temp. cashier'),
   extraTeacher:t('Второй педагог 6А','Extra teacher for 6A')
 })[id]||t('Учитель ','Teacher ')+group(+id.slice(1)-1);
 function details(){
  return {
   club:eventText(),till:t('Нужен кассир. Можно поручить вторую кассу завхозу во время обеда за счёт его отдыха.','Needs a cashier. The caretaker can cover the till at lunch by giving up a break.'),
   tables:t('Ещё 12 мест до конца недели. Скорость кассы останется прежней.','Add 12 seats for the rest of the week. Checkout speed stays the same.'),
   room:t('10 комплектов для робототехники. Для двух групп нужен второй педагог. Свободного зала для обеда не останется.','10 robotics kits. Splitting the class requires a second teacher. The spare lunch hall will no longer be available.')+(day.seed?t(' Выставка двух групп даёт +8 к настроению.',' A split-class showcase adds 8 wellbeing points.'):''),
   cashier:t('Одна смена. Откроет вторую кассу с начала обеда, если куплено оборудование.','One shift. Opens the second till from the start of lunch if it is installed.'),
   teacher:day.index===1?eventText():t('Одна смена. Поможет на практике или возьмёт половину 6А в лабораторию.','One shift. Can assist in class or take half of 6A to the lab.'),
   early:t('6А обедает с 11:55 до 12:10. Каждый из 20 учеников пропустит 5 минут робототехники. Остальные обедают с 12:00 до 12:15.','6A eats from 11:55 to 12:10. Each of the 20 students misses 5 minutes of robotics. Everyone else eats from 12:00 to 12:15.')
  };
 }
 function scene(){
   const v=get(),p=phase(),a=v.items,sim=p==='lunch'?v.sim:null;
   const assigned=a.till&&(a.cashier||flag(v,'till'));
   return {...sim,event:day.event,dayIndex:day.index,wide:day.owned.passage,club:a.club,phase:p==='report'?'evening':p==='last'?'lessons':p,
     phaseTime:p==='lessons'?v.lesson.time:p==='last'?13500+lastLesson:sim?.time||0,
     seats:sim?.seats||day.seats,registers:1+Number(a.till),staffedRegisters:1+Number(!!assigned),
     room:a.room,teacher:a.teacher,method:p==='lessons'?v.lesson.method:null,hall:p==='lunch'&&flag(v,'hall')};
 }
 function period(v){
   if(phase()==='last'||phase()==='report')return 5;
   return Math.min(4,1+Math.floor(v.lesson.time/3300));
 }
 function date(v){
   const p=phase(),l=v.lesson;
   if(p==='morning')return '08:00';
   if(p==='lessons')return clockAt(30600+l.time);
   if(p==='lunch')return clockAt((v.items.early?42900:43200)+v.sim.time);
   return p==='last'?clockAt(44100+Math.max(lastLesson,flag(v,'extend')?180:0)):'13:00';
 }
 function tile(id,key,title,sub,css){
   return actBtn(id,'<span class="tile">'+icon(key)+'</span><span><b>'+title+'</b><span class="price">'+sub+'</span></span>','action '+css);
 }
 function markerData(){
   const v=get(),p=phase(),a=v.items;
   if(p==='lunch')return null;
   if(p==='report')return [];
   if(p==='morning')return [
    ['class0','people',t('6А · 20 учеников','6A · 20 students'),0],
    ['kitchen','food',t('Столовая · ','Dining · ')+(day.seats),-1.1],
    ['room',a.room?'gear':'plus',a.room?names().room:t('Свободно','Spare room'),-.7]
   ];
   return Array.from({length:6},(_,i)=>['class'+i,'',group(i)+' · '+subjectAt(i,period(v)),.3]);
 }
 function mount(){
   const v=get(),p=phase(),a=v.items;
   $('game').dataset.phase=p;
   $('header').firstElementChild.innerHTML=icon('calendar')+titleDay()+' · '+(day.index+1)+'/5';
   $('tools').insertAdjacentHTML('afterbegin',button('quicklang',t('EN','RU'),'round language'));
   const title=s=>'<div class="title">'+icon('bell')+s+'</div>';
   $('header').lastElementChild.outerHTML=button('d-budget',icon('coin')+'<b>'+money(v.cash)+'</b>','pill',t('Бюджет','Budget'));
   $('clock').textContent=date(v);
   $('message').innerHTML='';delete $('message').dataset.text;
   const pins=markerData();
   if(pins)$('markers').innerHTML=pins.map(([name])=>'<div id="pin-'+name+'" class="pin">'+actBtn('pin-'+name,'','tag')+'</div>').join('');
   if(p==='morning'){
    $('info').innerHTML=title(t('До звонка','Before class'))+
     '<div class="stats">'+t('Начало уроков','First class')+'<b>08:30</b></div>'+
     metric('people','headcount',t('Сотрудники','Staff'))+metric('chair','seats',t('Места','Seats'))+
     metric('cash','registers',t('Кассы','Tills'))+metric('tray','stock',t('Порции','Portions'))+
     actBtn('guide',icon('calendar')+t('Как играть','How to play'),'replay')+actBtn('board',icon('people')+t('Моя неделя','My week'),'replay');
    $('headcount').textContent=v.staff.length;$('seats').textContent=day.seats;
    $('registers').textContent=a.till&&!a.cashier?'1 / 2':a.till?2:1;
    $('stock').textContent=day.stock;
    $('message').innerHTML=day.index?actBtn('request',portrait+'<span><em>'+events()[day.index]+'</em>'+t('Что изменилось?','What changed?')+'</span>','quote'):actBtn('request',portrait+'<span><em>'+t('Амина · 6А','Amina · 6A')+'</em>'+t('Хочу и робота собрать, и пообедать!','Can I build a robot and still have lunch?')+'</span>','quote');
    $('bottom').innerHTML='<div class="hint">'+t('Подготовь школу <span>к звонку</span>','Get ready for <span>class</span>')+'</div><div class="actions">'+
     tile('build','tables',t('Постройки','Facilities'),t('Кабинет и зал','Lab & cafeteria'),'cash')+
     tile('hire','people',t('Персонал','Staff'),v.staff.length+t(' в штате',' on duty'),'early')+
     tile('schedule','early',t('Расписание','Timetable'),a.early?t('6А в 11:55','6A at 11:55'):t('Все в 12:00','All at 12:00'),'tables')+
     actBtn('start',icon('play')+t('Начать день','Start day'),'btn primary begin')+'</div>';
   }else if(p==='report'){
    const r=day.report();
    $('info').innerHTML=title(t('После звонка','After class'))+
     metric('calendar','learn',t('Учёба','Learning'))+metric('food','meals',t('Поели','Finished'))+
     metric('people','strength',t('Силы','Energy'))+metric('coin','balance',t('Остаток','Cash'))+
     actBtn('budget',t('Смета на день','Daily budget'),'replay');
    $('learn').textContent=r.learning.toFixed(1)+'%';$('meals').textContent=r.eaten+' / 120';
    $('strength').textContent=Math.round(r.energy)+'%';$('balance').textContent=money(r.cash);
    $('bottom').innerHTML='<div class="control panel">'+actBtn('report',t('Итоги дня','Day report'),'btn primary')+actBtn('trial',t('Что, если…','What if…'),'btn minor')+advanceButton()+'</div>';
   }else{
    const lunch=p==='lunch',post=p==='last',decision=v.lesson.decision&&!post,ready=!lunch&&!post&&day.canStartLunch();
    if(!lunch){
     $('info').innerHTML=title(t('Занятия','Lessons'))+
      '<div class="stats"><span id="current"></span><b id="period"></b></div><div class="track"><i id="bar"></i></div>'+
      metric('people','students',t('Ученики','Students'))+metric('calendar','teachers',t('Учителя','Teachers'))+
      metric('clock','lunchTime',post?t('Конец','Dismissal'):t('Обед','Lunch'))+
      actBtn('roster',t('Кто на смене','Staff roster'),'replay');
     $('students').textContent=120;$('teachers').textContent=6+Number(a.teacher);$('lunchTime').textContent=post?'13:00':a.early?'11:55':'12:00';
    }else $('info').lastElementChild.outerHTML=actBtn('roster',icon('people')+t('Кто на смене','Staff roster'),'replay');
    const speeds='<div class="speed">'+[1,2,4].map(n=>actBtn('speed-'+n,'×'+n,speed()===n?'on':'')).join('')+'</div>';
    const timer=button('d-pause',icon(paused()?'play':'pause'),'round primary',paused()?t('Продолжить','Resume'):t('Пауза','Pause'));
    const nav=decision?actBtn('decision',t('Выбрать план урока','Plan the lesson'),'btn primary'):
     ready?actBtn('lunch',icon('food')+t('Открыть столовую','Open cafeteria'),'btn primary'):
     timer+speeds+(lunch?actBtn('orders',t('Приказы','Orders')+' · '+v.remaining,'btn primary'):actBtn('schedule',t('Расписание','Timetable'),'btn minor'))+
     actBtn('skip',(lunch?t('К звонку','To bell'):post?t('Итоги','Results'):v.lesson.method?t('К обеду','To lunch'):t('К событию','Next event'))+icon('arrow'),'btn');
    $('bottom').innerHTML='<div class="hint">'+(lunch?'Lunch <span>Rush</span>':post?t('Последний урок','Final lesson'):decision?events()[day.index]:ready?t('Время обеда','Lunch time'):t('Идут уроки','School in session'))+'</div><div class="control panel">'+nav+'</div>';
   }
 }
 function sync(){
   const p=phase(),v=get();
   $('clock').textContent=date(v);
   if(p!=='lessons'&&p!=='last')return;
   const n=period(v),brk=n<4&&v.lesson.time%3300>=2700;
   $('period').textContent=n+' / 5';
   $('current').textContent=brk?t('Перемена','Break'):t('Урок','Period');
   const limit=n===4&&v.items.early?2400:2700;
   $('bar').style.width=100*(n===5?lastLesson/2700:brk?(v.lesson.time%3300-2700)/600:Math.min(1,(v.lesson.time%3300)/limit))+'%';
 }

 function guide(){
  popup(t('Пять дней в школе','Five days as principal'),
   '<div class="wrap">'+portrait+'<p>'+t('Помоги всем шести классам пообедать за 15 минут и обойди администрацию по итогам недели.','Help six classes finish lunch in 15 minutes and outscore the school administration by Friday.')+'</p></div>'+
   [['coin',t('Утром','Morning'),t('Обязательные расходы уже оплачены. Нажми на монеты, чтобы сверить смету. Покупки остаются, временный персонал надо нанимать заново.','Essentials are paid. Click the coins to inspect costs. Equipment stays, temporary staff need a new contract each day.')],
    ['calendar',t('В классе','In class'),t('В 10:10 время остановится. Помоги учителю. Ранний обед разгружает очередь, но стоит 6А пяти минут практики.','At 10:10 the clock stops for a decision. Early lunch spreads arrivals but costs 6A five minutes of robotics.')],
    ['food',t('За обедом','At lunch'),t('Нажимай на метки очередей. На еду нужно пять минут. Можно дать два приказа. Вечером сравни результаты через «Что, если…».','Inspect each queue. Eating takes five minutes. Issue up to two orders. Try a different schedule in the evening with What if…')]]
    .map(([key,label,msg])=>'<div class="offer">'+icon(key)+'<div><b>'+label+'</b><p>'+msg+'</p></div></div>').join('')+
   '<p>'+goal()+'</p>'+next(actBtn('training',t('Попробовать обед','Practice lunch'),'btn minor'),actBtn('back',t('К школе','Back to school'),'btn primary')),true);
 }
 function goal(){
   return t('Для победы набери больше баллов, чем администрация, сохрани бюджет и доведи долю завершённых обедов до 80% в каждом классе за неделю.','Win by beating the administration’s score, staying within budget and finishing at least 80% of lunches in every class over the week.');
 }
 function extraEvent(){
   const line={
     none:'',
     rain:day.owned.passage?t('Ливень. Широкий проход защищает от задержки.','Heavy rain. The wider passage avoids the delay.'):t('Ливень. Обход добавляет 15 секунд в каждую сторону.','Heavy rain adds 15 seconds each way.'),
     grant:t('Школа получила грант. В бюджете уже есть дополнительные 180.','A grant added 180 to today’s budget.'),
     delivery:t('Поставка задержалась. Кухня выдаёт 10 порций в минуту вместо 12.','A late delivery cuts kitchen service from 12 to 10 meals per minute.'),
     mentor:t('Визит наставника. Наём педагога даст +8 к настроению.','A visiting mentor adds 8 wellbeing points if you hire a teacher.')
   }[day.event];
   return line?'<div class="lab-insight">'+line+'</div>':'';
 }
 function briefing(inClass=false){
   const v=get();
   const options=[[],['teacher'],['tables','till','cashier'],['club','teacher'],['cashier','till','tables']][day.index];
   popup(titleDay()+' · '+events()[day.index],
    '<p>'+eventText()+'</p>'+extraEvent()+def(t('Остаток','Cash'),money(day.cash))+def(t('Мест','Seats'),day.seats)+
    def(t('Усталость Данияра утром','Daniyar’s morning fatigue'),day.fatigue+'%')+
    options.map(k=>'<div class="offer"><b>'+names()[k]+'</b>'+actBtn('buy-'+k,v.items[k]?'✓':icon('coin')+price(k),'btn minor',v.items[k]||!day.canToggle(k))+'</div>').join('')+
    (inClass?'<p class="note">'+t('На практике 6А учителя выберут лучший доступный вариант. Во вторник нанятый педагог нужен для 6Б.','Teachers use the best available setup for robotics. On Tuesday a hired teacher covers 6B.')+'</p>':'')+
    next(inClass?actBtn('choose-auto',t('Продолжить уроки','Continue lessons'),'btn primary'):actBtn('back',t('К школе','Back to school'),'btn primary')));
 }
 function advanceButton(){
   return actBtn(day.index===4?'final':'proceed',day.index===4?t('Итог недели','Final score'):days()[day.index+1]+ ' →','btn primary');
 }
 function proceed(){
   if(phase()!=='report'||day.index>=4)return;
   const nextDay=SchoolWeek.next(day);
   history.push(day);day=nextDay;lastLesson=0;refresh(true,true);briefing();
 }
 const pair=(name,a,b,unit='%',max=100)=>{
    const bar=(n,cls)=>'<div><i class="'+cls+'" style="width:'+Math.min(100,100*n/max)+'%"></i></div>';
    return '<div class="pair"><b>'+name+'</b><span>'+bar(a,'mine')+bar(b,'rival')+'</span><strong>'+a+unit+'</strong><strong>'+b+unit+'</strong></div>';
 };
 function board(){
   const done=phase()==='report',played=done?[...history,day]:history;
   const count=played.length,final=count===5;
   let html='';
   if(count){
     admin??=SchoolWeek.admin(day.seed);
     const x=SchoolWeek.score(played),y=SchoolWeek.score(admin.slice(0,count));
     const won=x.eligible&&x.total>y.total;
     const worst=x.groups.indexOf(Math.min(...x.groups));
     html+='<div class="duel '+(final&&won?'victory':'')+'"><b>'+t('Вы','You')+' '+x.total+'</b><b>'+t('Школа','Admin')+' '+y.total+'</b></div>'+
       '<p>'+ (final?(won?t('Победа! Все классы преодолели порог.','You win! Every class met the target.'):t('Неделя завершена. ','Week complete. ')+(x.total<=y.total?t('Для победы нужно больше баллов. ','You need a higher score. '):'')+(x.groups[worst]<80?group(worst)+t(' ниже порога в 80%.',' fell below 80%.') :'')):goal())+'</p>'+
       pair(t('Учёба','Learning')+' · 35%',x.learning,y.learning)+pair(t('Питание','Meals')+' · 30%',x.food,y.food)+
       pair(t('Настроение','Wellbeing')+' · 20%',x.wellbeing,y.wellbeing)+pair(t('Силы','Energy')+' · 15%',x.energy,y.energy)+
       def(t('Бюджет · вы / школа','Funds · you / admin'),money(x.cash)+' / '+money(y.cash))+
       '<details '+(final?'open':'')+'><summary>'+t('Обеды по классам · цель 80%','Lunch by class · target 80%')+'</summary>'+
       x.groups.map((n,i)=>pair(group(i)+(n<80?' ↓':''),n,y.groups[i])).join('')+'</details>'+
       '<details open><summary>'+t('Кто пообедал · из 120','Finished lunch · out of 120')+'</summary>'+
       played.map((d,i)=>pair(days()[i],d.report().eaten,admin[i].report().eaten,'',120)).join('')+'</details>';
   }else html='<p>'+goal()+'</p>';
   popup((final?t('Финал','Final'):t('Дни','Days'))+' · '+count+' / 5',html+
    '<details '+(!count?'open':'')+'><summary>'+t('Как играет администрация','How the administration plays')+'</summary><p>'+
    t('Одинаковые условия и события. Школа оставляет общий обед и обходится без приказов. После очереди к кассе покупает кассу и нанимает кассира, после нехватки мест ставит столы. Затем может расширить проход.','Both schools face the same events. The administration keeps a single lunch and issues no orders. Yesterday’s checkout line triggers a staffed till, a seating shortage triggers tables. It may then widen the corridor.')+'</p></details>'+
    next(actBtn(done?'report':'back',t('Назад','Back')),final?actBtn('reset',t('Новая неделя','New week'),'btn primary'):done?advanceButton():actBtn('guide',t('Как играть','How to play'),'btn primary')),true);
 }

 function budget(){
   const v=get(),a=v.items;
   const entries=Object.keys(a).filter(k=>a[k]&&!day.owned[k]&&price(k));
   popup(titleDay()+' · '+t('Бюджет','Budget'),
    def(t('На начало дня','Opening funds'),money(day.opening))+def(t('Финансирование','Funding'),'+1 200')+(day.grant?def(t('Грант','Grant'),'+'+day.grant):'')+
    def(t('Зарплаты · 9 человек','Payroll · 9 staff'),'−650')+def(t('Содержание школы','Maintenance'),'−150')+
    def(t('Еда · ','Meals · ')+day.stock+' × 2','−'+day.foodCost)+
    entries.map(k=>def(names()[k],'−'+money(price(k)))).join('')+
    (flag(v,'hall')?def(t('Уборка','Cleaning'),'−80'):'')+
    (v.corridor?def(t('Расширение прохода','Wider corridor'),'−800'):'')+
    row(t('Остаток сегодня','Cash today'),icon('coin')+money(v.cash))+def(t('Прогноз на пятницу','Friday estimate'),money(v.friday))+
    '<p class="note">'+t('Прогноз учитывает по +160 за каждый оставшийся день. Новые покупки и продление найма в него не входят.','The estimate adds 160 per remaining day. No extra purchases or extended contracts.')+'</p>'+
    next(actBtn(phase()==='report'?'report':'back',t('Назад','Back'),'btn primary')));
 }
 const shopFor=k=>k==='early'?'schedule':['teacher','cashier','club'].includes(k)?'hire':'build';
 function shop(area){
   const v=get(),a=v.items,isHire=area==='hire';
   const items=isHire?['cashier','teacher',...(day.index===3?['club']:[])]:['till','tables','room'];
   const html=items.map(k=>{
     const label=day.owned[k]?t('Уже есть','Installed'):a[k]?t('Отменить','Undo'):icon('coin')+money(price(k));
     return '<div class="offer"><div><b>'+names()[k]+'</b><p>'+details()[k]+'</p></div>'+
     actBtn('buy-'+k,label,'btn '+(a[k]?'minor':'primary'),!day.canToggle(k))+'</div>';
   }).join('');
   popup(isHire?t('Найм на один день','Hire for a day'):t('Постройки','Facilities'),
     def(t('Доступно','Available'),icon('coin')+money(v.cash))+html+
     (items.some(k=>!a[k]&&price(k)>v.cash)?'<p class="warn">'+t('Не хватает денег. До звонка можно отменить другую покупку.','Low funds. You can undo other purchases before the bell.')+'</p>':'')+
     next(isHire?actBtn('roster',t('Состав смены','Staff roster')):actBtn('budget',t('Смета','Budget')),actBtn('back',t('Готово','Done'),'btn primary')),true);
 }
 function buy(k){
   const v=get(),undo=v.items[k],delta=(undo?1:-1)*price(k);
   const newval=undo?t('Отменить','Undo'):k==='early'?t('Перенести','Reschedule'):t('Подтвердить','Confirm');
   popup(names()[k],'<p>'+(undo?t('Отменить решение до начала занятий?','Undo this choice before class?'):details()[k])+'</p>'+
    def(t('Изменение бюджета','Budget change'),plus(delta))+
    row(t('Остаток сегодня','Cash today'),money(v.cash+delta))+def(t('К пятнице без новых трат','Friday, no new purchases'),money(v.friday+delta))+
    next(actBtn(v.lesson.decision?'decision':shopFor(k),t('Назад','Back')),actBtn('apply-'+k,newval,'btn primary',!day.canToggle(k))));
 }
 function roster(){
   const v=get(),job=tasks();
   popup(t('Кто на смене','Staff roster'),
    '<table class="compare"><thead><tr>'+t('<th>Сотрудник</th><th>Уроки</th><th>Обед</th><th>Силы</th>','<th>Staff</th><th>In class</th><th>Lunch</th><th>Energy</th>')+'</tr></thead><tbody>'+
    v.staff.map(s=>'<tr><td>'+staffName(s.id)+'</td><td>'+job[s.lesson]+'</td><td>'+job[s.lunch]+'</td><td>'+Math.round(s.energy)+'%</td></tr>').join('')+'</tbody></table>'+
    next(actBtn(phase()==='morning'?'hire':phase()==='report'?'report':'back',t('Назад','Back'),'btn primary')),true);
 }
 function schedule(i=0){
   const v=get(),early=v.items.early;
   const rows=['08:30','09:25','10:20','11:15',early?'11:55':'12:00',flag(v,'extend')?'12:18':'12:15'];
   popup(t('Расписание · ','Timetable · ')+group(i),
    '<div class="groups">'+Array.from({length:6},(_,n)=>actBtn('class-'+n,group(n),n===i?'selected':'')).join('')+'</div>'+
    rows.map((s,n)=>def(n===4&&i!==0?'12:00':n===5&&i===0&&early?(flag(v,'extend')?'12:13':'12:10'):s,n===4?t('Обед','Lunch'):subjectAt(i,Math.min(n+1,5)))).join('')+
    '<p>'+ (early?details().early:t('Вся школа идёт в столовую одновременно.','Everyone eats together.'))+
    (flag(v,'extend')?t(' Обед дополнительно продлён на 3 минуты.',' Lunch extended by 3 more minutes.'):'')+'</p>'+
    next(actBtn('back',t('Готово','Done')),phase()==='morning'?actBtn('buy-early',early?t('Общий обед','Lunch together'):names().early,'btn primary'):''));
 }
 function request(){
   if(day.index)return briefing();
   popup(t('Заявка 6А','Request from 6A'),'<div class="wrap">'+portrait+'<p>'+t('У нас на двадцать человек только десять наборов для роботов. А если пойдём обедать раньше, потеряем ещё пять минут занятия. Как всё успеть?','We have ten robotics kits for twenty students. If we go to lunch early, we lose another five minutes of class. How can we do both?')+'</p></div>'+
    '<p>'+t('На второй перемене Данияр предложит варианты. Сейчас можно нанять второго педагога и оборудовать второй кабинет.','Daniyar will bring options during the second break. You can hire help and set up a lab now.')+'</p>'+
    next(actBtn('hire',t('Персонал','Staff')),actBtn('build',t('Постройки','Facilities'),'btn primary')));
 }
 function start(){
   const v=get(),a=v.items;
   const warning=a.cashier&&!a.till?t('У нанятого кассира нет кассы. Смена всё равно оплачивается.','Your extra cashier has no till. You still pay for this shift.'):
    a.till&&!a.cashier?t('Вторая касса без кассира. На обеде можно позвать завхоза.','The second till is unstaffed. You can call in the caretaker at lunch.'):'';
   popup(t('Первый звонок','First bell'),
    def(t('В штате','Staff'),v.staff.length)+def(t('Кассы с сотрудником','Staffed tills'),1+Number(a.cashier&&a.till))+
    def(t('Мест в столовой','Cafeteria seats'),day.seats)+def(t('Обед','Lunch'),a.early?t('6А в 11:55, остальные в 12:00','6A at 11:55, others at 12:00'):'12:00')+
    row(t('Остаток','Cash left'),money(v.cash))+(warning?'<p class="warn">'+warning+'</p>':'')+
    '<p>'+t('После звонка отменить покупки и найм нельзя. В 10:10 будет остановка для решения.','Purchases and staffing are final after the bell. At 10:10 you will make a decision.')+'</p>'+
    next(actBtn('back',t('Назад','Back')),actBtn('ring',t('Дать звонок','Ring bell'),'btn primary')));
 }
 function decision(){
   if(day.index)return briefing(true);
   const v=get(),a=v.items;
   const loss={share:15,assist:5,split:0};
   popup(t('Данияр · Практика 6А','Daniyar · Robotics lab'),
    '<p>'+t('На 20 учеников есть 10 наборов. Как проведём четвёртый урок?','We have 10 kits for 20 students. How should we run fourth period?')+'</p>'+
    ['share','assist','split'].map(k=>{
     const desc=k==='share'?t('Один набор на двоих','One kit per pair'):k==='assist'?t('Два учителя в одном классе','Two teachers in one room'):t('Нужны лаборатория и второй учитель','Requires lab and second teacher');
     return '<div class="offer"><div><b>'+names()[k]+'</b><p>'+desc+'</p></div>'+
      actBtn('choose-'+k,(45-loss[k]-5*a.early)+t(' мин',' min'),'btn primary',!day.canDecide(k))+'</div>';
    }).join('')+
    '<p class="note">'+t('На кнопках указано время практики каждого ученика из 45 минут. Из него уже вычтены потери из-за расписания.','Buttons show hands-on time per student out of 45 minutes, including timetable changes.')+'</p>'+
    next(...['teacher','room'].filter(k=>!a[k]).map(k=>actBtn('buy-'+k,names()[k]+' · '+money(price(k)),'btn minor',!day.canToggle(k))))+
    (['teacher','room'].some(k=>!a[k]&&price(k)>v.cash)?'<p class="warn">'+t('Остаток меньше стоимости покупки.','Insufficient funds.')+'</p>':''),true);
 }
 function orders(){
   const v=get();
   const info={
    till:v.items.cashier&&v.items.till?t('Касса уже работает.','Already staffed.'):!v.items.till?t('Сначала нужно было купить кассу.','A second till was required this morning.'):t('Завхоз займёт кассу до звонка. Его запас сил снизится на 25 пунктов.','Caretaker runs the till until the bell. Costs 25 energy.'),
    hall:v.items.room?t('Комната занята лабораторией.','The lab occupies the room.'):t('Ещё 12 мест до звонка. Уборка стоит 80. Остаток ','12 extra seats until the bell. Cleaning costs 80. Balance ')+money(v.cash-80)+'.',
    extend:t('Ещё 3 минуты на обед. Каждый ученик потеряет 3 минуты следующего урока.','Add 3 minutes to lunch. Every student loses 3 minutes of the next lesson.')+(day.extensions?t(' Повторное продление. Настроение −'+day.extensions*5+', силы преподавателей −'+day.extensions*4+'.',' Repeated extension. Wellbeing −'+day.extensions*5+', teaching staff energy −'+day.extensions*4+'.'):t(' Повторение в другие дни снизит настроение и силы учителей.',' Repeating this on later days costs wellbeing and teacher energy.'))
   };
   popup(t('Приказы · осталось ','Orders left · ')+v.remaining,['till','hall','extend'].map(k=>
    '<div class="offer"><div><b>'+names()[k]+'</b><p>'+info[k]+'</p></div>'+
    actBtn('order-'+k,flag(v,k)?'✓':day.canOrder(k)?t('Дать приказ','Give order'):t('Недоступно','Unavailable'),'btn primary',!day.canOrder(k))+'</div>').join('')+
    '<p class="note">'+t('На время выбора часы остановлены. Приказы действуют с момента выдачи.','Time is paused. Each order applies from now on.')+'</p>'+next(actBtn('back',t('Вернуться','Back'),'btn minor')),true);
 }

 function report(){
   const r=day.report(),lost=r.lost;
   const takeaway=r.peak.seats>0?t('Мест не хватало. Самая длинная очередь к столам — ','Peak queue for seats reached ')+r.peak.seats+'.':
    t('Никто не ждал свободного места. Самая длинная очередь у кассы — ','Nobody waited for a seat. Peak checkout queue reached ')+r.peak.cash+'.';
   popup(titleDay()+' · '+t('Итоги','Report'),
    '<div class="results">'+[
      ['calendar',t('Учёба','Learning'),r.learning.toFixed(1)+'%'],['food',t('Пообедали','Finished'),r.eaten+' / 120'],
      ['people',t('Силы команды','Staff energy'),r.energy+'%'],['coin',t('Остаток','Cash'),money(r.cash)]
    ].map(([key,title,value])=>'<div>'+icon(key)+'<b>'+value+'</b>'+title+'</div>').join('')+'</div>'+
    '<p><b>'+t('Пять уроков. ','Five lessons. ')+'</b>'+t('Проведено ','Delivered ')+money(r.actual)+t(' из ',' of ')+money(r.planned)+t(' ученико-минут.',' student-minutes.')+'</p>'+
    (lost.absence?def(t('Замещение','Covering 6B'),'−'+lost.absence):'')+(lost.fatigue?def(t('Усталость','Fatigue'),'−'+lost.fatigue):'')+
    (r.guestCount?def(t('Поели гости','Visitors fed'),r.guests+' / 20'):'')+
    def(t('Практика 6А','6A robotics')+' · '+names()[get().lesson.method],'−'+lost.practice)+
    def(t('Ранний обед','Early lunch'),'−'+lost.early)+def(t('Продление обеда','Longer lunch'),'−'+lost.extend)+def(t('Опоздания','Late returns'),'−'+lost.late)+
    (r.extensionMood?def(t('Повторные продления · настроение / силы','Repeat extensions · mood / energy'),'−'+r.extensionMood+' / −'+r.extensionEnergy):'')+
    (r.labBonus?def(t('Выставка проектов · настроение','Lab showcase · wellbeing'),'+'+r.labBonus):'')+
    (r.mentorBonus?def(t('Наставник · настроение','Mentor · wellbeing'),'+'+r.mentorBonus):'')+
    '<p>'+takeaway+'</p>'+def(t('Не прошли кассу','Missed checkout'),r.unserved)+def(t('Оплатили, но не доели','Paid but didn’t finish'),r.unfinished)+def(t('Поели, но опоздали','Finished but late'),r.late)+
    next(actBtn('budget',t('Бюджет','Budget')),actBtn('roster',t('Персонал','Staff')),actBtn('pupils-0',t('Все ученики','All students'),'btn minor'))+
    next(actBtn('board',t('Графики','Charts'),'btn minor'),actBtn('trial',t('Что, если…','What if…'),'btn minor'),day.index<4&&!day.owned.passage?actBtn('tomorrow',r.corridor?t('Ремонт ✓','Renovation ✓'):t('Ремонт','Renovate')):'',advanceButton()),true);
 }
 function tomorrow(){
   const v=get(),cost=price('corridor');
   const before=v.cash+(v.corridor?cost:0);
   popup(t('Расширение прохода','Wider corridor'),
    '<p>'+t('Сегодня у раздачи одновременно ждали до ','The longest serving line today was ')+day.report().peak.kitchen+
    t(' человек. Расширение даст больше места очереди. Скорость касс останется прежней.',' students. A wider corridor gives them more standing room. Checkout speed stays the same.')+'</p>'+
    def(t('Сохранить деньги','Keep the funds'),money(before))+
    def(t('Расходы на ремонт','Renovation cost'),'−'+money(cost))+
    row(t('Остаток с ремонтом','Cash after renovation'),money(before-cost))+
    def(t('К пятнице с ремонтом','Friday with renovation'),money(before-cost+(4-day.index)*160))+
    '<p class="note">'+t('Проход станет шире завтра. Покупка останется до конца недели.','The wider corridor opens tomorrow and stays for the week.')+'</p>'+
    (before<cost?'<p class="warn">'+t('Денег на ремонт не хватает.','Insufficient funds.')+'</p>':'')+
    next(actBtn('keep',t('Оставить деньги','Keep funds')),actBtn('invest',t('Заказать ремонт','Order work'),'btn primary',before<cost||v.corridor)));
 }
 function reason(id){
   return ({class:t('Ещё в классе','In class'),kitchen:t('Не получил поднос','No tray'),cash:t('Не прошёл кассу','Missed checkout'),
     seats:t('Не успел сесть','No time to sit'),eat:t('Не доел','Didn’t finish'),late:t('Поел, опоздал','Finished, late'),
     ok:t('Успел','On time')})[id]||t('В пути','On the way');
 }
 function pupils(i){
   const r=day.report();
   popup(group(i)+' · '+r.groups[i]+' / 20',
    '<div class="groups">'+r.groups.map((_,n)=>actBtn('pupils-'+n,group(n),n===i?'selected':'')).join('')+'</div>'+
    '<div class="pupils">'+r.students.filter(s=>s.group===i).map(s=>actBtn('pupil-'+s.id,'<b>'+(s.id===0?t('Амина','Amina'):'№ '+(s.id+1))+'</b><span>'+reason(s.reason)+'</span>','person '+(s.finished!=null?'fed':''))).join('')+'</div>'+
    next(actBtn('report',t('К итогам','Report'),'btn primary')),true);
 }
 function pupil(i){
   const v=get(),live=phase()==='lunch',s=(live?day.sim.report():day.report()).students.find(k=>k.id===i);
   const fmt=n=>n==null?'—':clockAt((v.items.early?42900:43200)+n)+':'+time(n).slice(-2);
   const labels=t(['Выход из класса','У раздачи','Получение еды','Оплата','За столом','Конец обеда','Обратно в классе','Звонок'],['Left class','Joined line','Got a meal','Paid','Sat down','Finished eating','Back in class','Bell']);
   popup((i===0?t('Амина','Amina'):'№ '+(i+1))+' · '+group(s.group),
    (live?'':row(t('Итог','Outcome'),reason(s.reason)))+
    ['depart','arrive','food','paid','seated','finished','back','deadline'].map((k,n)=>def(labels[n],fmt(s[k]))).join('')+
    next(live?actBtn('back',t('К обеду','Back'),'btn primary'):actBtn('pupils-'+s.group,t('К классу','Class list'),'btn primary')));
 }
 function trial(){
   const r=day.report(),copy=structuredClone(day.save()),a=copy.items;
   a.early=!a.early;
   copy.lesson.time=a.early?12300:12600;
   copy.lesson.duration=copy.lesson.time;
   copy.time=(a.early?1200:900)+(copy.orders.some(o=>o.key==='extend')?180:0);
   // Keep the exact order times. If the other schedule has already rung, the trial is invalid.
   let comparison;
   try{comparison=SchoolDay.restore(copy).report()}catch{}
   const result=comparison||r;
   const tr=(label,a,b)=>'<tr><td>'+label+'</td><td>'+a+'</td><td>'+b+'</td></tr>';
   popup(t('Пробный повтор','Trial replay'),'<p>'+t('Изменим только время выхода 6А. Покупки, состав классов и приказы остаются прежними. Итог дня сохранён.','Change only the lunch time of 6A. Purchases, classes and orders stay the same. Your saved report is safe.')+'</p>'+
    (comparison?'<div class="duel"><b>'+t('Сейчас','Actual')+'</b><b>'+(a.early?'11:55':'12:00')+'</b></div>'+pair(t('Поели','Finished'),r.eaten,result.eaten,'',120)+pair(t('Пик у кассы','Peak checkout'),r.peak.cash,result.peak.cash,'',140)+pair(t('Ждали стул','Peak seat queue'),r.peak.seats,result.peak.seats,'',140)+'<table class="compare"><thead>'+tr(t('Показатель','Metric'),t('Ваш день','Your day'),a.early?'11:55':'12:00')+'</thead><tbody>'+
     tr(t('Пообедали','Finished'),r.eaten,result.eaten)+tr(t('Пообедали в 6А','6A finished'),r.groups[0],result.groups[0])+
     tr(t('Пик у кассы','Peak till queue'),r.peak.cash,result.peak.cash)+tr(t('Ученико-минут','Student-minutes'),r.actual,result.actual)+
     tr(t('Учёба','Learning'),r.learning+'%',result.learning+'%')+'</tbody></table>':
     '<p>'+t('В другом расписании звонок был бы раньше одного из приказов.','An order was issued after the bell on the other schedule.')+'</p>')+
     next(actBtn('report',t('К итогам','Back to report'),'btn primary')),true);
 }
 function startLunch(){
   day.startLunch();refresh(false,true);
 }
 function advance(seconds){
   const p=phase();
   if(p==='last'){
     lastLesson=Math.min(end,lastLesson+seconds);
     if(lastLesson===end){refresh(true,true);report()}
   }else if(p==='lessons'){
     day.advance(seconds);
     if(day.lesson.decision){refresh(true,true);decision()}
     else if(day.canStartLunch()){refresh(true,true)}
   }else if(p==='lunch'){
     day.advance(seconds);
     if(day.phase==='report'){
       lastLesson=day.orders.some(o=>o.key==='extend')?180:0;
       refresh(false,true);
     }
   }
 }
 function restart(seed){
   history=[];admin=null;day=new SchoolDay({seed});lastLesson=0;refresh(true,true);
 }
 function reset(){
   popup(t('Сыграть заново?','Restart week?'),'<p>'+t('Начнётся новая неделя. Прогресс будет сброшен. Снова доступны 2 160 и базовая команда.','This resets your entire week. Start with 2,160 and the original staff.')+'</p>'+
    '<p class="note">'+t('Сохрани порядок событий или попробуй один из 24 вариантов. Для обеих школ условия совпадут.','Replay the same events or try a different one of 24 calendars. Both schools face the same events.')+'</p>'+
    next(actBtn('back',t('Отмена','Cancel')),actBtn('fresh',t('Те же события','Same events'),'btn minor'),actBtn('shuffle',t('Другие события','New events'),'btn primary')));
 }
 function menu(){
   popup(t('Настройки','Settings'),
    row(t('Язык','Language'),button('language',t('English','Русский'),'btn minor'))+
    row(t('Звук','Sound'),button('sound',$('tools').firstElementChild.innerHTML,'btn minor'))+
    '<p>'+t('Пробел ставит время на паузу. Клавиши 1, 2 и 3 утром открывают разделы управления, во время занятий меняют скорость. Нажми на класс, чтобы увидеть расписание.','Space pauses the clock. Keys 1, 2 and 3 open morning panels or change speed during class. Select a classroom to see its timetable.')+'</p>'+
    next(actBtn('training',t('Учебная перемена','Lunch tutorial'),'btn minor'),actBtn('reset',t('Начать заново','Restart')))+
    next(actBtn('back',t('К школе','Return to school'),'btn primary')));
 }
 function play(){
   if(phase()==='morning')return start();
   if(phase()==='report')return report();
   if(phase()==='lessons'&&day.lesson.decision)return decision();
   if(day.canStartLunch())return startLunch();
   refresh(!paused());
 }
 function act(id){
   const [cmd,key]=id.split('-'),p=phase();
   const actions={
    guide,board,final:board,proceed,brief:briefing,back:dismiss,build:()=>shop('build'),hire:()=>shop('hire'),schedule,request,start,budget,funds:budget,roster,decision,lunch:startLunch,
    orders,report,trial,reset,training,tomorrow,pause:play,skip:()=>advance(20000),
    keep:()=>{day.planCorridor(false);refresh(true);report()},
    invest:()=>{if(day.planCorridor(true)){refresh(true);report()}},
    ring:()=>{day.startLessons();refresh(false,true)},
    fresh:()=>restart(day.seed),
    shuffle:()=>restart(1+(day.seed+Math.floor(Math.random()*23))%24),
    pin:()=>key==='room'?shop('build'):key==='kitchen'?shop('build'):schedule(+key.slice(-1)),
    class:()=>schedule(+key),pupils:()=>pupils(+key),pupil:()=>pupil(+key),
    buy:()=>buy(key),
    apply:()=>{if(day.toggle(key)){refresh(true);if(day.lesson.decision)decision()}},
    choose:()=>{if(day.decide(key))refresh(false,true)},
    order:()=>{if(day.order(key))refresh(paused())},
    speed:()=>chooseSpeed(+key)
   };
   actions[cmd]?.();
 }
 function restoreWindow(){
   if(phase()==='report')report();
   if(phase()==='lessons'&&day.lesson.decision)decision();
 }
 return {mount,scene,sync,save,state,markerData,advance,act,play,menu,restoreWindow,phase};
}

