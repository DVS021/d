(() => {
'use strict';
const DAY=86400000,KEY='rarus-smb-study-v1';
const roles=['general','employee','dispatcher','manager','controller'];
const ref=(standard,block)=>({standard,block:`std-${standard}-block-${String(block).padStart(3,'0')}`});
const q=(id,prompt,options,correct,why,refs)=>({id,prompt,options,correct,why,refs});
const modules=[
 {id:'basics',title:'Лид, Интерес и предмет продажи',standard:1,minutes:'10–15',lesson:'1',
  focus:{general:'Различайте основные понятия и самостоятельные покупки.',employee:'Поймите, что именно покупает клиент и где продолжать работу.',dispatcher:'Найдите действующий Лид или Интерес по запросу клиента.',controller:'Сопоставляйте предмет продажи, контакты и возможные дубли.',manager:'Организуйте единое понимание предмета продажи в команде.'},
  guide:[['Взаимодействие фиксирует фактическую или планируемую коммуникацию с клиентом.',ref(1,29)],['Самостоятельный предмет продажи — отдельная коммерческая задача, которая может независимо двигаться по воронке.',ref(1,60)],['Если по той же покупке уже есть активный Интерес, новое обращение связывают с ним без создания нового Лида.',ref(3,56)]],
  cases:{general:['two-bills-one-purchase','request-two-channels'],employee:['two-bills-one-purchase','request-two-channels'],dispatcher:['request-two-channels','consultation-with-existing-interest'],controller:['two-bills-one-purchase','request-two-channels'],manager:['two-bills-one-purchase','request-two-channels']},
  trainer:{general:'two-bills-one-purchase',employee:'two-bills-one-purchase',dispatcher:'consultation-with-existing-interest',controller:'two-bills-one-purchase',manager:'two-bills-one-purchase'},
  questions:[
   q('basics-interaction','Клиенту назначили демонстрацию на завтра. Может ли Взаимодействие отражать запланированную коммуникацию?',['Нет, только уже состоявшийся разговор','Да, фактическую или планируемую коммуникацию','Только если по ней уже выставлен счёт'],1,'В определении Взаимодействия предусмотрены фактические и планируемые коммуникации.',[ref(1,29)]),
   q('basics-contact','Один разговор относится к двум предметам продажи. Как сохранить факт контакта?',['Один раз, со связью с нужными объектами','Дважды, по одному разу на каждый предмет','Не сохранять до решения о покупке'],0,'Один фактический контакт регистрируется однократно и может быть связан с несколькими объектами.',[ref(3,79)]),
   q('basics-subject','У клиента две коммерческие задачи, по каждой он независимо решает, покупать или нет. Как их рассматривать?',['Обязательно как одну продажу: клиент один','Как один предмет, если услуги одинаковые','Как самостоятельные предметы продажи'],2,'Самостоятельность коммерческого результата определяет предмет продажи. Один клиент может одновременно иметь несколько таких предметов.',[ref(1,60)])
  ]},
 {id:'incoming',title:'Входящее обращение и первый ответ',standard:2,minutes:'10–15',lesson:'1',
  focus:{general:'Сохраняйте факты обращения, результат общения и продолжение работы.',employee:'Ответьте клиенту по существу и согласуйте следующий шаг.',dispatcher:'Сохраните запрос и доведите передачу до принятия исполнителем.',controller:'Восстановите фактическое общение и проверьте его отражение.',manager:'Разделяйте принятие обращения, первый ответ и дальнейшую работу.'},
  guide:[['Уже состоявшийся и зафиксированный первый отклик не повторяют формально после создания Лида.',ref(2,19)],['Фактическое время контакта сохраняется отдельно от времени редактирования записи.',ref(2,51)],['Для продолжения работы нужны ответственный, результат последнего взаимодействия и следующий шаг с датой.',ref(2,59)]],
  cases:{general:['training-call-interrupted','dispatcher-acceptance-versus-response'],employee:['training-call-interrupted','dispatcher-acceptance-versus-response'],dispatcher:['training-call-interrupted','dispatcher-acceptance-versus-response'],controller:['website-first-response','dispatcher-acceptance-versus-response'],manager:['website-first-response','dispatcher-acceptance-versus-response']},
  trainer:{general:'automatic-route-no-acceptance',employee:'automatic-route-no-acceptance',dispatcher:'automatic-route-no-acceptance',controller:'automatic-route-no-acceptance',manager:'automatic-route-no-acceptance'},
  questions:[
   q('incoming-one-response','Сотрудник уже ответил клиенту по существу, сохранил результат и связал контакт с созданным Лидом. Нужен ли ещё один звонок только ради первого отклика?',['Да, после создания Лида отсчёт начинается заново','Нет, состоявшийся отклик не нужно повторять формально','Да, если это потребует дополнительной отметки'],1,'Первый отклик, который уже состоялся и зафиксирован, формально не повторяют после создания Лида.',[ref(2,19)]),
   q('incoming-time','Сегодня уточнили результат вчерашнего разговора. Возник ли от этого новый факт общения с клиентом?',['Нет, редактирование не создаёт новый контакт','Да, любое изменение записи — новое общение','Да, если запись редактировал другой сотрудник'],0,'Фактическое время контакта не меняется из-за редактирования его результата. Редактирование не является новой коммуникацией.',[ref(2,51)]),
   q('incoming-next-step','У активного Лида есть ответственный и результат разговора. Следующее действие и дата не определены. Чего не хватает?',['Только ожидаемой выручки','Ничего: разговора достаточно','Следующего шага с датой'],2,'Управляемость активного объекта требует ответственного, результата последнего взаимодействия и следующего шага с датой.',[ref(2,59)])
  ]},
 {id:'routing',title:'Передача и принятие обращения',standard:3,minutes:'10–15',lesson:'2',
  focus:{general:'Сохраните содержание запроса и подтверждённое принятие.',employee:'Передавайте договорённости и принимайте назначенные вам обращения.',dispatcher:'Найдите получателя и проверьте принятие конкретным сотрудником.',controller:'Проверяйте маршрут и подтверждения принятия.',manager:'Организуйте ответственность и разрешайте спорные маршруты.'},
  guide:[['Роль владельца входа должна быть назначена. Отдельная должность диспетчера для этого не обязательна.',ref(3,74)],['Автоматическое назначение группе не заменяет принятия конкретным исполнителем.',ref(3,147)],['При спорном маршруте обращаются к непосредственному руководителю. До решения контроль сохраняет владелец входа.',ref(3,93)]],
  cases:{general:['office-without-dispatcher','automatic-route-no-acceptance'],employee:['consultation-becomes-new-sale','unclear-request-route-owner'],dispatcher:['office-without-dispatcher','automatic-route-no-acceptance'],controller:['automatic-route-no-acceptance','unclear-request-route-owner'],manager:['office-without-dispatcher','training-handoff-context']},
  trainer:{general:'office-without-dispatcher',employee:'consultation-becomes-new-sale',dispatcher:'office-without-dispatcher',controller:'automatic-route-no-acceptance',manager:'office-without-dispatcher'},
  questions:[
   q('routing-acceptance','Заявка автоматически направлена профильной группе. Кто-то из сотрудников ещё не подтвердил принятие. Передача завершена?',['Да, достаточно автоматического назначения','Да, если группа получила уведомление','Нет, нужно подтверждённое принятие конкретным сотрудником'],2,'При назначении группе владелец входа сохраняет контроль до принятия обращения конкретным сотрудником.',[ref(3,147),ref(3,140)]),
   q('routing-role','В офисе нет отдельной должности диспетчера. Что требуется по стандарту?',['Назначить исполнителя роли владельца входа с учётом ресурсов офиса','Отменить диспетчеризацию','Оставить обращения тем, кто первым увидит письмо'],0,'Стандарт задаёт роли и ответственность, допускает выбор конкретных исполнителей и требует назначения всех ролей.',[ref(3,74),ref(3,75)]),
   q('routing-unclear','После первичного уточнения пока непонятно, относится запрос к продаже или обслуживанию. Как поступить?',['Создать Лид на всякий случай','Передать вопрос непосредственному руководителю и сохранить контроль до решения','Исключить запрос как нецелевой'],1,'Спорный предмет и маршрут уточняют у непосредственного руководителя. Неопределённость сама по себе не является основанием для Лида.',[ref(3,50),ref(3,93)])
  ]},
 {id:'qualification',title:'Квалификация и завершение Лида',standard:4,minutes:'10–15',lesson:'3',roles:['general','employee','controller','manager'],
  focus:{general:'Разделяйте квалификацию, передачу и последующий исход продажи.',employee:'Проверьте условия квалификации и обоснуйте результат.',controller:'Сопоставляйте причины отклонения с фактической историей.',manager:'Обеспечьте обоснованные решения и исправление ошибок.'},
  guide:[['Для квалификации подтверждают потенциал продажи, достаточность данных, возможность общения и следующее действие.',ref(4,72)],['Неизвестные бюджет и ЛПР сами по себе не являются причинами отклонения.',ref(4,102)],['До отклонения из-за отсутствия связи нужны не менее двух попыток в разное время.',ref(4,100)],['Отказ после положительной квалификации отражают в связанном Интересe, сохраняя результат Лида.',ref(4,103)]],
  cases:{general:['two-entities-license-purchase','customer-refusal-after-qualification'],employee:['two-entities-license-purchase','reject-after-one-attempt'],controller:['reject-after-one-attempt','customer-refusal-after-qualification'],manager:['duplicate-found-during-qualification','reject-wrong-competence-review']},
  trainer:{general:'two-entities-license-purchase',employee:'two-entities-license-purchase',controller:'reject-after-one-attempt',manager:'duplicate-found-during-qualification'},
  questions:[
   q('qualification-budget','Потребность подтверждена, следующий разговор согласован. Бюджет пока не назван. Достаточно ли этого для отклонения?',['Нет: уточняйте сведения и проверяйте условия квалификации','Да: без бюджета продажа невозможна','Нужно сразу создать Интерес без проверки условий'],0,'Неизвестный бюджет сам по себе не является причиной отклонения и не заменяет проверку условий квалификации.',[ref(4,49),ref(4,102)]),
   q('qualification-competence','Текущий офис не оказывает нужную услугу, но в компании есть профильная команда. Квалификация ещё не завершена. Что требуется?',['Отклонить: офис не может выполнить запрос','Попросить клиента обратиться заново','Передать существующий Лид с контекстом и следующим шагом'],2,'Отсутствие компетенции текущего владельца не является основанием для отклонения, если запрос может выполнить другая команда компании.',[ref(4,97),ref(4,105),ref(4,108)]),
   q('qualification-late-refusal','Лид положительно квалифицирован и создан Интерес. Позже клиент отказался покупать. Нужно ли сделать Лид отклонённым?',['Да, любой последующий отказ меняет квалификацию','Нет: отказ отражают в связанном Интересe','Нужно создать ещё один Лид для отказа'],1,'Поздний отказ относится к связанному Интересу. Результат положительной квалификации Лида не меняется на «Отклонён».',[ref(4,103)])
  ]},
 {id:'interest-stages',title:'Интерес: 90%, 100% и закрытие',standard:5,minutes:'7–10',lesson:'4',
  roles:['general','employee','controller','manager'],video:'lesson-4-invoice-stage',
  focus:{
   general:'Выберите стадию по фактам сделки и определите, когда можно закрыть Интерес.',
   employee:'Отразите в ЕИС фактическую стадию и сохраните следующий шаг, пока сделка в работе.',
   controller:'Проверьте основания для смены стадии и закрытия Интереса.',
   manager:'Разберите с сотрудником, какие факты подтверждают стадию и когда ещё рано закрывать Интерес.'
  },
  guide:[
   ['На 90% клиент согласился на сделку, условия зафиксированы, необходимые документы подготовлены или направлены. Укажите ожидаемую дату оплаты и следующий шаг.',ref(5,180)],
   ['На 100% выполнены применимые условия начала исполнения либо исполнение уже начато.',ref(5,186)],
   ['Интерес закрывают, когда достигнут коммерческий результат, выполнены применимые обязательства и дальнейшая коммерческая работа по этому предмету не требуется.',ref(5,199)]
  ],
  cases:Object.fromEntries(['general','employee','controller','manager'].map(role=>[
   role,['invoice-agreed-not-paid','paid-but-interest-not-finished']
  ])),
  questions:[
   q('interest-stages-awaiting-payment','Клиент согласовал сделку, счёт отправлен. Обязательная предоплата ещё не поступила, работы не начаты. Что указать в ЕИС?',
    ['100% и план запуска работ','90%, ожидаемую дату оплаты и следующий шаг','Закрыть Интерес после отправки счёта'],1,
    'Согласие клиента и отправленный счёт подтверждают 90%. Пока обязательная предоплата не поступила, сохраните ожидаемую дату платежа и следующий шаг.',[ref(5,180),ref(5,185)]),
   q('interest-stages-postpayment','Договор с постоплатой подписан. Все условия начала исполнения выполнены, команда уже оказывает услуги. Какую стадию выбрать?',
    ['100% — Выполнение договора','90% до поступления оплаты','Закрыть Интерес сразу после начала работ'],0,
    'При постоплате отсутствие платежа не мешает поставить 100%, если применимые условия начала исполнения выполнены и исполнение началось.',[ref(5,186),ref(5,190)]),
   q('interest-stages-closing','Сделка на 100%, оплата получена. Согласованные работы ещё продолжаются. Что сделать с Интересом?',
    ['Закрыть: полная оплата подтверждает завершение','Вернуть на 90% до окончания работ','Оставить на 100% и продолжать работу до выполнения применимых обязательств'],2,
    '100% обозначает стадию исполнения. Для закрытия нужен достигнутый коммерческий результат и выполнение применимых обязательств.',[ref(5,141),ref(5,199)])
  ]}
];
// Resource URLs change in offline exports; only learning content versions progress.
const digest=value=>{let h=2166136261;for(const c of JSON.stringify(value,(key,v)=>['src','source','pdf','cover'].includes(key)?undefined:v)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return(h>>>0).toString(16)};
const uid=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
function create({data,materials,storage,now=()=>Date.now(),legacyRead={},legacyBookmarks=[]}){
 const byId=new Map(modules.map(m=>[m.id,m])),cases=new Map(data.cases.map(c=>[c.id,c]));
 const source=r=>materials.standards.find(s=>s.id===r.standard)?.blocks.find(b=>b.id===r.block);
 const versions=new Map(modules.map(m=>[m.id,digest([materials.standards.find(s=>s.id===m.standard)?.blocks,m.guide,m.questions,m.questions.flatMap(q=>q.refs.map(source))])]));
 const caseVersions=new Map(data.cases.map(c=>[c.id,digest([c.question,c.choices,c.correct,c.why,(c.ruleIds||[]).map(id=>{const r=data.practiceRules[id];return[r,r?.kind==='standard'?source(r):null]})])]));
 const version=m=>versions.get(m.id),caseVersion=c=>caseVersions.get(c.id);
 let persistent=!!storage,notice='';
 const blank=()=>({reads:{},caseLog:[],quizLog:[],questionLog:[],drafts:{},bookmarks:[],active:{},resume:{}});
 let state=blank();
 function validate(input){
  if(!input||typeof input!=='object'||Array.isArray(input))throw Error('В файле нет данных обучения.');
  const clean=blank(),stamp=n=>Number.isFinite(n)&&n>0&&n<4102444800000;
  const validVersion=v=>typeof v==='string'&&/^[a-f0-9]{1,16}$/.test(v);
  for(const m of modules){const r=input.reads?.[m.id];if(r&&stamp(r.at)&&validVersion(r.version))clean.reads[m.id]={at:r.at,version:r.version};}
  if(input.caseLog!==undefined&&!Array.isArray(input.caseLog))throw Error('Повреждена история кейсов.');
  for(const e of input.caseLog||[]){const c=cases.get(e?.caseId);if(!c||!stamp(e.at)||!validVersion(e.version)||!Number.isInteger(e.answer)||!c.choices[e.answer]||!roles.includes(e.role)||typeof e.id!=='string'||e.id.length>100)continue;
   clean.caseLog.push({id:e.id,caseId:c.id,answer:e.answer,correct:e.version===caseVersion(c)?e.answer===c.correct:!!e.correct,at:e.at,version:e.version,role:e.role});}
  for(const e of Array.isArray(input.quizLog)?input.quizLog:[]){const m=byId.get(e?.moduleId);if(!m||!stamp(e.at)||!validVersion(e.version)||typeof e.id!=='string'||e.id.length>100||!roles.includes(e.role)||!e.answers||typeof e.answers!=='object')continue;
   const answers={};for(const q of m.questions)if(Number.isInteger(e.answers[q.id])&&q.options[e.answers[q.id]])answers[q.id]=e.answers[q.id];
   if(Object.keys(answers).length!==m.questions.length)continue;
   const score=e.version===version(m)?m.questions.filter(q=>answers[q.id]===q.correct).length:Number.isInteger(e.score)&&e.score>=0&&e.score<=3?e.score:0;
   clean.quizLog.push({id:e.id,moduleId:m.id,version:e.version,answers,at:e.at,role:e.role,score});}
  for(const e of Array.isArray(input.questionLog)?input.questionLog:[]){const m=byId.get(e?.moduleId),q=m?.questions.find(q=>q.id===e.questionId);if(!q||!stamp(e.at)||!validVersion(e.version)||!Number.isInteger(e.answer)||!q.options[e.answer]||!roles.includes(e.role)||typeof e.id!=='string'||e.id.length>100)continue;clean.questionLog.push({id:e.id,moduleId:m.id,questionId:q.id,answer:e.answer,correct:e.version===version(m)?e.answer===q.correct:!!e.correct,version:e.version,at:e.at,role:e.role});}
  for(const m of modules){const d=input.drafts?.[m.id];if(!d||d.version!==version(m)||!stamp(d.at))continue;const answers={};for(const q of m.questions)if(Number.isInteger(d.answers?.[q.id])&&q.options[d.answers[q.id]])answers[q.id]=d.answers[q.id];clean.drafts[m.id]={version:d.version,answers,at:d.at,submittedId:clean.quizLog.some(e=>e.id===d.submittedId)?d.submittedId:null};}
  for(const key of Array.isArray(input.bookmarks)?input.bookmarks:[]){if(typeof key!=='string'||!/^(case\/[a-z0-9-]+|memo\/[1-6]|standard\/[1-5])$/.test(key))continue;const[k,id]=key.split('/');if(k==='case'&&cases.has(id)||k==='memo'&&/^[1-6]$/.test(id)||k==='standard'&&materials.standards.some(s=>String(s.id)===id))clean.bookmarks.push(k+'/'+id);}
  clean.bookmarks=[...new Set(clean.bookmarks)].slice(0,200);
  for(const role of roles){const m=byId.get(input.active?.[role]);if(m&&(!m.roles||m.roles.includes(role)))clean.active[role]=m.id;
   const r=input.resume?.[role];if(r&&typeof r.route==='string'&&r.route.length<200&&/^(standard\/[1-5](?:\/text\/std-[1-5]-block-\d{3})?|memo\/[1-6]|sources\/lessons\/[1-4](?:-advanced)?(?:\/\d{1,2})?)$/.test(r.route)&&stamp(r.at))clean.resume[role]={route:r.route,at:r.at};}
  clean.caseLog=prune(clean.caseLog,5000,e=>e.caseId);clean.quizLog=prune(clean.quizLog,500,e=>e.moduleId);clean.questionLog=prune(clean.questionLog,5000,e=>e.questionId);return clean;
 }
 function prune(log,limit,key){const unique=[...new Map(log.map(e=>[e.id,e])).values()].sort((a,b)=>a.at-b.at);if(unique.length<=limit)return unique;const latest=new Map(unique.map(e=>[key(e),e]));return[...new Map([...unique.slice(-(limit-latest.size)),...latest.values()].map(e=>[e.id,e])).values()].sort((a,b)=>a.at-b.at);}
 function save(){try{if(!storage)throw Error();storage.setItem(KEY,JSON.stringify(state));persistent=true}catch{persistent=false}return state;}
 try{const raw=storage?.getItem(KEY);if(raw)state=validate(JSON.parse(raw));else{for(const m of modules)if(legacyRead[m.standard])state.reads[m.id]={at:now(),version:version(m)};state.bookmarks=validate({...blank(),bookmarks:legacyBookmarks}).bookmarks;}}catch{notice='Не удалось прочитать сохранённый прогресс. Можно восстановить его из файла.';}
 function route(role){return modules.filter(m=>!m.roles||m.roles.includes(role));}
 function practice(m,role){return(m.cases[role]||[]).map(id=>cases.get(id)).filter(Boolean);}
 const latest=(log,predicate)=>log.reduce((last,e)=>predicate(e)&&(!last||e.at>=last.at)?e:last,undefined);
 function passedCase(id){const c=cases.get(id);return!!c&&!!latest(state.caseLog,e=>e.caseId===id&&e.version===caseVersion(c))?.correct;}
 function status(m,role){const read=state.reads[m.id]?.version===version(m),list=practice(m,role),done=list.filter(c=>passedCase(c.id)).length,last=latest(state.quizLog,e=>e.moduleId===m.id&&e.version===version(m));const checked=last?.score===m.questions.length;return{read,done,total:list.length,checked,last,complete:read&&done===list.length&&checked,updated:!!state.reads[m.id]&&!read};}
 function begin(id,role){const m=byId.get(id);if(!m||!route(role).includes(m))return;state.active[role]=id;delete state.resume[role];save();}
 function acknowledge(id){const m=byId.get(id);if(m){state.reads[id]={version:version(m),at:now()};save();}}
 function next(m,role){const s=status(m,role);if(!s.read)return{route:'study/'+m.id,title:'Прочитать ключевые правила'};const c=practice(m,role).find(c=>!passedCase(c.id));if(c)return{route:'case/'+c.id,title:c.title};if(!s.checked)return{route:'study/'+m.id+'/check',title:'Проверить понимание'};return null;}
 function continuation(role){const current=byId.get(state.active[role]),m=current&&route(role).includes(current)&&!status(current,role).complete?current:route(role).find(m=>!status(m,role).complete);if(!m)return null;const resume=current===m&&!status(m,role).read?state.resume[role]:null;return{module:m,...(resume?{route:resume.route,title:'Продолжить чтение'}:next(m,role))};}
 function visit(path,role){const m=byId.get(state.active[role]);if(!m)return;if((path.startsWith('standard/'+m.standard)||path==='memo/'+m.standard||path.startsWith('sources/lessons/'+m.lesson))&&!status(m,role).read){if(state.resume[role]?.route!==path){state.resume[role]={route:path,at:now()};save();}}}
 function recordCase(id,answer,role){const c=cases.get(id);if(!c||!Number.isInteger(answer)||!c.choices[answer])return;const e={id:uid(),caseId:id,answer,correct:answer===c.correct,role,at:now(),version:caseVersion(c)};state.caseLog.push(e);state.caseLog=prune(state.caseLog,5000,x=>x.caseId);save();return e;}
 function draft(id){const m=byId.get(id);if(!m)return null;const d=state.drafts[id];return d?.version===version(m)?d:{version:version(m),answers:{},at:now(),submittedId:null};}
 function answerCheck(id,qid,answer){const m=byId.get(id),q=m?.questions.find(q=>q.id===qid),d=draft(id);if(!q||!q.options[answer]||d.submittedId)return false;state.drafts[id]={...d,answers:{...d.answers,[qid]:answer},at:now()};save();return true;}
 function submit(id,role){const m=byId.get(id),d=draft(id);if(!m||!d||d.submittedId)return null;if(m.questions.some(q=>!Number.isInteger(d.answers[q.id])))return null;const e={id:uid(),moduleId:id,version:version(m),answers:{...d.answers},at:now(),role,score:m.questions.filter(q=>d.answers[q.id]===q.correct).length};state.quizLog.push(e);state.quizLog=prune(state.quizLog,500,x=>x.moduleId);for(const q of m.questions)state.questionLog.push({id:e.id+'-'+q.id,moduleId:id,questionId:q.id,answer:d.answers[q.id],correct:d.answers[q.id]===q.correct,version:e.version,at:e.at,role});state.questionLog=prune(state.questionLog,5000,x=>x.questionId);state.drafts[id]={...d,submittedId:e.id,at:e.at};delete state.resume[role];save();return e;}
 function retry(id){if(byId.has(id)){delete state.drafts[id];save();}}
 function mistakes(){
  const result=[];
  function schedule(events,item){let due=null,streak=0,lastAt=0;for(const e of events.sort((a,b)=>a.at-b.at)){if(!e.correct){due=e.at;streak=0}else if(due!==null&&e.at>=due){streak++;due=streak>=3?null:e.at+DAY*(streak===1?1:3)}lastAt=e.at;}if(due!==null)result.push({...item,dueAt:due,streak,lastAt,due:due<=now()});}
  for(const c of cases.values()){const events=state.caseLog.filter(e=>e.caseId===c.id&&e.version===caseVersion(c));schedule(events,{kind:'case',id:c.id,title:c.title,case:c,moduleId:modules.find(m=>Object.values(m.cases).some(ids=>ids.includes(c.id)))?.id});}
  for(const m of modules)for(const q of m.questions){const events=state.questionLog.filter(e=>e.questionId===q.id&&e.version===version(m));schedule(events,{kind:'check',id:q.id,title:q.prompt,question:q,moduleId:m.id});}
  return result.sort((a,b)=>a.dueAt-b.dueAt);
 }
 function reviewCheck(qid,answer,role){const m=modules.find(m=>m.questions.some(q=>q.id===qid));if(!m)return;const q=m.questions.find(q=>q.id===qid);if(!q.options[answer])return;state.questionLog.push({id:uid(),moduleId:m.id,questionId:qid,version:version(m),answer,correct:answer===q.correct,at:now(),role});state.questionLog=prune(state.questionLog,5000,x=>x.questionId);save();}
 function toggleBookmark(key){const test=validate({...blank(),bookmarks:[key]});if(!test.bookmarks.length)return;state.bookmarks=state.bookmarks.includes(key)?state.bookmarks.filter(x=>x!==key):[...state.bookmarks,key];save();}
 function exportData(){return{format:'rarus-smb-learning',schema:1,exportedAt:new Date(now()).toISOString(),learning:state};}
 function importData(text){if(typeof text!=='string'||text.length>5242880)throw Error('Выберите файл прогресса размером до 5 МБ.');let bundle;try{bundle=JSON.parse(text)}catch{throw Error('Файл не удалось прочитать. Нужен JSON-файл прогресса.');}if(bundle?.format!=='rarus-smb-learning'||bundle.schema!==1)throw Error('Это не файл прогресса этого сайта.');const imported=validate(bundle.learning);const merged={...state,reads:{...state.reads},drafts:{...state.drafts},active:{...state.active},resume:{...state.resume},bookmarks:[...new Set([...state.bookmarks,...imported.bookmarks])],caseLog:[...imported.caseLog,...state.caseLog],quizLog:[...imported.quizLog,...state.quizLog],questionLog:[...imported.questionLog,...state.questionLog]};for(const m of modules){if((imported.reads[m.id]?.at||0)>(merged.reads[m.id]?.at||0))merged.reads[m.id]=imported.reads[m.id];if((imported.drafts[m.id]?.at||0)>(merged.drafts[m.id]?.at||0))merged.drafts[m.id]=imported.drafts[m.id];}for(const role of roles)if(!merged.active[role]&&imported.active[role]){merged.active[role]=imported.active[role];merged.resume[role]=imported.resume[role];}state=validate(merged);save();return{cases:state.caseLog.length,checks:state.quizLog.length};}
 if(!notice)save();
 return{modules,roles,route,practice,status,begin,acknowledge,next,continuation,visit,recordCase,passedCase,draft,answerCheck,submit,retry,mistakes,reviewCheck,toggleBookmark,exportData,importData,source,version,caseVersion,byId,cases,snapshot:()=>state,persistent:()=>persistent,notice:()=>notice,now};
}
window.PORTAL_STUDY={create,modules,KEY};
})();
