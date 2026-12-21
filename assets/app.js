(() => {
'use strict';
const D=window.PORTAL_DATA;
const T=window.PORTAL_TESTS;
const L=window.PORTAL_LEARNING;
const LU=window.PORTAL_LEARNING_UI;
const MU=window.PORTAL_MATERIALS_UI;
const trainerVersion=new URL(document.currentScript?.src||location.href,location.href).searchParams.get('v')||'draft';
const {canonicalRoute,parentRoute}=window.PORTAL_NAVIGATION;
D.glossary=L.glossary.terms;
Object.assign(D.standards[0],{source:L.glossary.source,edition:'18.09.2026'});
for(const doc of window.PORTAL_MATERIALS.standards)Object.assign(D.standards[doc.id-1],{title:doc.title.replace(/^Стандарт\s*№\s*\d+\.\s*/,''),source:doc.source,edition:doc.edition.replace(/^Редакция \d+ от /,''),finalDocument:true});
const fullStandards=D.standards.filter(s=>MU.standard(s.id));
const standardScheme=id=>({1:'visuals',2:'visuals/route-visual',3:'visuals/route-visual',4:'visuals/lead-visual',5:'visuals/stages-visual',6:'visuals/cycle-visual'})[id];
const referenceNav=id=>MU.standard(id)?'standard/'+id:'memo/'+id;
const referenceLabel=id=>MU.standard(id)?'№'+id:'Памятка №'+id;
const normalizeSearch=value=>String(value).toLocaleLowerCase('ru-RU').replace(/ё/g,'е').trim();
const caseHelpers={repeat:'incoming',handoff:'handoff',many:'duplicate',outbound:'outgoing',sla:'response','duplicate-or-independent':'duplicate','website-first-response':'response'};
const caseTrainingLabel=c=>c.training?'Урок '+String(c.training.lesson).split('-')[0]+' · кейс '+c.training.caseNumber:'';
function caseTrainingSource(c){
 const links=[],t=c.training,lessons=window.PORTAL_MATERIALS.lessons;
 const lesson=t&&lessons.find(l=>String(l.id)===String(t.lesson));
 if(lesson)links.push(!lesson.pdf?button('Разбор · '+caseTrainingLabel(c),'sources/lessons/'+lesson.id+'/'+(t.reviewSlide||t.slide),'secondary small','book'):`<a class="button secondary small" href="${esc(lesson.pdf)}#page=${t.reviewSlide||t.slide}" target="_blank" rel="noopener">${esc(caseTrainingLabel(c))} ${icon('external')}</a>`);
 for(const reference of c.lessonRefs||[]){const source=lessons.find(l=>String(l.id)===String(reference.lesson));if(source?.slides.some(s=>s.number===reference.slide))links.push(button(reference.label,'sources/lessons/'+source.id+'/'+reference.slide,'secondary small','book'));}
 return links.join('');
}
const {validVideo,durationLabel,parseDriveLink,driveURL}=window.PORTAL_VIDEO_UTILS;
const videos=(window.PORTAL_VIDEOS||[]).filter(validVideo);
let videoSearch='',videoCategory='all';
let selectedVideoId=videos[0]?.id||null,inlineVideoOverride=null;
const $=(sel,root=document)=>root.querySelector(sel);
const $$=(sel,root=document)=>Array.from(root.querySelectorAll(sel));
const esc=x=>String(x??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const state={page:'home',catalogFilter:'all',catalogSearch:'',caseFilter:'all',caseSearch:'',scenarioPath:[],scenarioId:null,caseAnswers:{},quizIndex:0,quizAnswers:{},search:''};
const icons={
 video:'<rect x="3" y="4" width="18" height="16" rx="3"/><path d="m10 8 6 4-6 4V8Z"/>',
 house:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/><path d="M9 21v-7h6v7"/>',
 book:'<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
 route:'<circle cx="6" cy="19" r="2"/><path d="M9 19h6a4 4 0 0 0 0-8h-6a4 4 0 0 1 0-8h8"/><path d="m14 1 3 2-3 2"/>',
 puzzle:'<path d="M20 13v7a1 1 0 0 1-1 1h-7v-2a2 2 0 0 0-4 0v2H4a1 1 0 0 1-1-1v-7h2a2 2 0 0 0 0-4H3V4a1 1 0 0 1 1-1h4v2a2 2 0 0 0 4 0V3h7a1 1 0 0 1 1 1v5h-2a2 2 0 0 0 0 4z"/>',
 layers:'<path d="m12 2 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 17l9 5 9-5"/>',
 graduation:'<path d="m2 10 10-5 10 5-10 5-10-5Z"/><path d="M6 12v5c3.5 3 8.5 3 12 0v-5M22 10v7"/>',
 shield:'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/>',
 search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
 menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
 arrow:'<path d="M5 12h14m-6-6 6 6-6 6"/>',
 chevron:'<path d="m9 18 6-6-6-6"/>',
 back:'<path d="m15 18-6-6 6-6M9 12h12"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/>',
 check:'<path d="m4 12 5 5L20 6"/>',
 checkcircle:'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 phone:'<path d="M22 16.9v3a2 2 0 0 1-2.2 2A20 20 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7l.5 3a2 2 0 0 1-.6 1.7L7 10a16 16 0 0 0 7 7l1.6-2a2 2 0 0 1 1.7-.6l3 .5a2 2 0 0 1 1.7 2Z"/>',
 filter:'<path d="M4 4h16l-6 7v8l-4 2V11L4 4Z"/>',
 trending:'<path d="m3 17 6-6 4 4 8-8M15 7h6v6"/>',
 send:'<path d="m22 2-7 20-4-9-9-4 20-7ZM22 2 11 13"/>',
 refresh:'<path d="M20 7v5h-5M4 17v-5h5"/><path d="M5 9a8 8 0 0 1 14-2l1 5M4 12l1 5a8 8 0 0 0 14-2"/>',
 clipboard:'<rect x="5" y="4" width="14" height="18" rx="2"/><path d="M9 4V2h6v2M9 11h6M9 15h6"/>',
 lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
 external:'<path d="M13 4h7v7M20 4l-9 9"/><path d="M20 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h5"/>',
 info:'<circle cx="12" cy="12" r="10"/><path d="M12 11v6M12 7h.01"/>',
 sparkles:'<path d="m12 3 2 6 6 2-6 2-2 6-2-6-6-2 6-2 2-6ZM19 17l1 2 2 1-2 1-1 2-1-2-2-1 2-1 1-2"/>',
 target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
 users:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
 alert:'<path d="m12 3 10 18H2L12 3Z"/><path d="M12 9v5M12 17h.01"/>',
 bookmark:'<path d="M5 3h14v19l-7-5-7 5V3Z"/>',
 trophy:'<path d="M8 21h8M12 17v4M7 4h10v6a5 5 0 0 1-10 0V4ZM7 6H3v3a4 4 0 0 0 4 4M17 6h4v3a4 4 0 0 1-4 4"/>',
 copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
 x:'<path d="M5 5 19 19M19 5 5 19"/>'
};
const icon=(name,cl='')=>`<span class="ico ${cl}"><svg viewBox="0 0 24 24" aria-hidden="true">${icons[name]||icons.info}</svg></span>`;
$$('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
const store={get(k,def){try{const x=localStorage.getItem('dvis-'+k);return x?JSON.parse(x):def}catch{return def}},set(k,v){try{localStorage.setItem('dvis-'+k,JSON.stringify(v))}catch{}}};
const roleProfiles={
 general:{label:'Общее',focus:'Все направления работы: входящие обращения, продажи, управление и контроль.',standards:[1,2,3,4,5,6],cases:null,tasks:[
  ['Входящие и маршрутизация','Отклик на обращение, поиск активного объекта и передача ответственному.','scenario/incoming'],
  ['Квалификация и продажа','Лид, подтверждение потребности, Интерес и следующий шаг.','memo/4'],
  ['Управление командой','Управляемость сделок, отклонения и организация исправлений.','control'],
  ['Проверка качества','История контактов, SLA и доказательства результатов.','case/result']
 ]},
 employee:{label:'Сотрудник ОП',focus:'Квалифицируйте Лид. По Интересу ведите сделку и фиксируйте следующий шаг.',standards:[1,4,5,6],cases:['repeat','many','outbound','stage','result'],tasks:[
  ['Квалифицировать Лид','Пройдите путь от Лида к подтверждённой возможности продажи.','memo/4'],
  ['Вести Интерес по фактам','Сверьте стадию с достигнутым результатом и запланируйте следующий шаг.','visuals/stages-visual'],
  ['Зафиксировать исходящий контакт','Запишите результат; новый Лид нужен при новой коммерческой потребности.','memo/6']
 ]},
 dispatcher:{label:'Диспетчер',focus:'Зарегистрируйте и направьте обращение. Убедитесь, что его принял конкретный исполнитель.',standards:[1,2,3],cases:['repeat','handoff','training-handoff-context'],tasks:[
  ['Обработать входящее обращение','Определите запрос, проверьте активный след и выберите маршрут.','scenario/incoming'],
  ['Передать без потери истории','Сохраните контекст и проверьте принятие конкретным сотрудником.','scenario/handoff'],
  ['Убедиться в принятии обращения','Проверьте принятие конкретным исполнителем. До принятия контролируйте передачу; при задержке обратитесь к руководителю.','practice/cases/question/acceptance']
 ]},
 manager:{label:'РОП',focus:'Следите за движением сделок, разбирайте отклонения и организуйте исправления.',standards:[2,3,4,5,6],cases:['handoff','stage','result','sla','many','outbound','repeat'],tasks:[
  ['Разобрать отклонения команды','Определите, где потеряна управляемость, и договоритесь о действиях владельца.','control'],
  ['Проверить движение Интересов','Сопоставьте стадии с подтверждёнными результатами работы.','visuals/stages-visual'],
  ['Отработать передачу ответственности','Разберите передачу Лида с сохранением истории и контролем принятия.','case/handoff']
 ]},
 controller:{label:'Контролёр',focus:'Проверяйте историю и доказательства, фиксируйте расхождения и передавайте их РОПу.',standards:[1,2,3,5,6],cases:['sla','result','stage'],tasks:[
  ['Проверить доказательства','Сверьте события, записи и фактические результаты по направлениям контроля.','control'],
  ['Восстановить отсчёт SLA','Сопоставьте время поступления обращения и первого отклика.','case/sla'],
  ['Зафиксировать расхождение','Сравните запись с коммуникацией и передайте расхождение РОПу.','case/result']
 ]}
};
let learned=store.get('learned',{}),checks=store.get('checks',{}),favorites=store.get('favorites',{}),role=store.get('role','general');
if(!Object.hasOwn(roleProfiles,role))role='general';
state.caseFilter=role==='general'?'all':'role';
$('#role-select').value=role;
let studyStorage;try{studyStorage=window.localStorage}catch{}
const study=window.PORTAL_STUDY.create({data:D,materials:window.PORTAL_MATERIALS,storage:studyStorage,legacyRead:learned,legacyBookmarks:Object.keys(favorites).filter(id=>favorites[id]).map(id=>'standard/'+id)});
const SU=window.PORTAL_STUDY_UI;

const std=id=>D.standards.find(s=>s.id===+id);
const showRefs=(ids)=>`<div class="tag-list">${(ids||[]).map(id=>`<button class="tag purple" data-nav="${referenceNav(id)}">${referenceLabel(id)}</button>`).join('')}</div>`;
const publicRole=Object.fromEntries(Object.entries(roleProfiles).map(([key,profile])=>[key,profile.label]));
const heading=(eyebrow,title,subtitle='',actions='')=>`<div class="page-head"><div><div class="eyebrow">${eyebrow}</div><h1>${title}</h1>${subtitle?`<p>${subtitle}</p>`:''}</div>${actions?`<div class="head-actions">${actions}</div>`:''}</div>`;
const button=(label,nav,mode='secondary',i='arrow')=>`<button class="button ${mode}" data-nav="${nav}">${label}${i?icon(i):''}</button>`;
const standardsMini=(arr)=>arr.map(s=>`<button class="standard-preview" data-nav="${referenceNav(s.id)}"><span class="std-number">${String(s.id).padStart(2,'0')}</span><span class="std-description"><strong>${MU.standard(s.id)?'':'Памятка · '}${esc(s.title)}</strong><small>${esc(s.subtitle)}</small></span><span class="std-right">${icon('chevron')}</span></button>`).join('');
LU.init({esc,icon,heading,button,showRefs,std,hasStandard:id=>!!MU.standard(id)});
MU.init({esc,icon,heading,button,showRefs,std});
SU.init({model:study,esc,icon,heading,button,exportLegacy,restoreLegacy,role:()=>role,roleLabel:(r=role)=>publicRole[r],navigate,render,toast,ruleLinks,standardTitle:id=>std(id)?.title||'Стандарт №'+id,
 openCase:(id,moduleId)=>{study.begin(moduleId,role);delete state.caseAnswers[id];navigate('case/'+id)},
 syncFavorites:()=>{for(const s of fullStandards)favorites[s.id]=study.snapshot().bookmarks.includes('standard/'+s.id);store.set('favorites',favorites)}
});

function roleTasks(){const profile=roleProfiles[role];return `<section class="role-workspace" aria-label="Рабочие задачи"><div class="section-title"><div><h2>${role==='general'?'Все направления работы':'Задачи: '+esc(profile.label)}</h2><p>${esc(profile.focus)}</p></div></div><div class="role-task-grid">${profile.tasks.map(([title,body,nav])=>`<button class="role-task card" data-nav="${nav}"><strong>${esc(title)}</strong><span>${esc(body)}</span>${icon('arrow')}</button>`).join('')}</div><div class="role-materials"><strong>${role==='general'?'Материалы №1–6':'Приоритетные материалы'}</strong>${showRefs(profile.standards)}</div></section>`}
const manifestMaterials={
 responsibility:{title:'Определять ответственность за обращение',items:[
  ['Полный стандарт №3','Диспетчеризация и регистрация в ЕИС','standard/3','book'],
  ['Схема','Маршрут входящего обращения','visuals/route-visual','route'],
  ['Памятка №3','Передача обращения и принятие исполнителем','memo/3','clipboard'],
  ['Практика','Когда назначение на группу считается принятием','practice/cases/question/acceptance','puzzle']
 ]},
 response:{title:'Отвечать клиенту по существу',items:[
  ['Полный стандарт №2','Единый порядок обработки входящих обращений','standard/2','book'],
  ['Схема','От входящего обращения к дальнейшей работе','visuals/route-visual','route'],
  ['Памятка №2','Входящее обращение и скорость реакции','memo/2','clipboard'],
  ['Практика','Кейсы по входящим обращениям и первому отклику','practice/cases/standard/2','puzzle']
 ]},
 development:{title:'Развивать действующих клиентов',items:[
  ['Каталог · стандарты №14–15','Продления, удержание и развитие клиентской базы','catalog/14-15','book'],
  ['Схема','Рабочий цикл и следующий шаг','visuals/cycle-visual','route'],
  ['Памятка №6','Исходящие взаимодействия с клиентом','memo/6','clipboard'],
  ['Практика','Когда исходящий контакт становится новой продажей','practice/cases/question/outgoing','puzzle']
 ]},
 facts:{title:'Управлять на фактах',items:[
  ['Полный стандарт №2 · приложение','Правила работы контролёра','standard/2/text/std-2-block-368','book'],
  ['Критерии контроля','Проверки, доказательства и исправление отклонений','control','shield'],
  ['Схема','Стадии Интереса и подтверждение движения','visuals/stages-visual','route'],
  ['Памятки №5','Ведение Интереса и контроль','memo/5','clipboard'],
  ['Практика','Кто исправляет выявленное отклонение','practice/cases/question/controller','puzzle']
 ]},
 qualification:{title:'Подтверждать основания для продажи',items:[
  ['Полный стандарт №4','Лид и квалификация Лида','standard/4','book'],
  ['Схема','От квалификации Лида к Интересу','visuals/lead-visual','route'],
  ['Памятка №4','Проверка коммерческого потенциала','memo/4','clipboard'],
  ['Практика','Когда данных достаточно для квалификации','practice/cases/question/qualification','puzzle']
 ]},
 nextStep:{title:'Планировать следующий шаг и срок',items:[
  ['Схема','Рабочий цикл и следующий шаг','visuals/cycle-visual','route'],
  ['Памятки №5','Ежедневное ведение Интереса','memo/5','clipboard'],
  ['Практика','Просрочка и отсутствие следующего шага','practice/cases/question/overdue','puzzle']
 ]}
};
function openManifestMaterials(id){const topic=manifestMaterials[id];if(!topic)return;modalTrigger=document.activeElement;$('#overlay-root').innerHTML=`<div class="modal-shade" id="modal-shade"><section class="search-modal manifest-materials-modal" role="dialog" aria-modal="true" aria-labelledby="manifest-materials-title"><div class="modal-top"><h2 id="manifest-materials-title">${esc(topic.title)}</h2><button type="button" class="icon-button" id="modal-close" aria-label="Закрыть подборку">${icon('x')}</button></div><div class="manifest-material-list">${topic.items.map(([kind,title,nav,i])=>`<button type="button" data-nav="${nav}">${icon(i)}<span><small>${esc(kind)}</small><strong>${esc(title)}</strong></span>${icon('arrow')}</button>`).join('')}</div></section></div>`;$('.manifest-material-list button')?.focus();}

function renderHome(){
 const entries=[['practice/cases','Применить в работе','Рабочие ситуации, решения и видеокейсы.','puzzle'],['study','Пройти обучение','Учебный маршрут, уроки, проверки и тренер.','graduation'],['reference','Найти правило и определение','Глоссарий, наглядные схемы и памятки.','layers']];
 return `<section class="portal-intro card"><div class="portal-intro-main"><span class="eyebrow">СТАНДАРТЫ ПРОДАЖ СМБ · 1С-РАРУС</span><h1>Единые правила<br>работы с клиентом</h1><p>Общий порядок обработки обращений, квалификации, ведения продаж и контроля качества для сотрудников СМБ.</p>${button('Открыть стандарты','catalog','primary','book')}</div><aside class="portal-principles" aria-label="Общие принципы стандартов"><h2>Что объединяет стандарты</h2><ul><li>${icon('check')}<span>Сохранять каждое целевое обращение</span></li><li>${icon('check')}<span>Определять ответственного и следующий шаг</span></li><li>${icon('check')}<span>Подтверждать движение сделки фактами</span></li></ul></aside></section>
 <section class="home-project card" aria-labelledby="project-overview-title"><span class="eyebrow" id="project-overview-title">ГЛАВНЫЕ МЫСЛИ ПРОЕКТА</span><div class="project-perspectives"><section class="project-perspective project-perspective-company" aria-labelledby="project-title"><span class="project-perspective-label">ОРГАНИЗАЦИЯ ПРОДАЖ</span><h2 id="project-title">То, как мы организуем наши продажи, должно стать преимуществом компании</h2></section><section class="project-perspective project-perspective-client" aria-labelledby="project-client-title"><span class="project-perspective-label">КЛИЕНТСКИЙ ОПЫТ</span><h2 id="project-client-title">Для клиента мы — одна компания</h2><p>Быстрый содержательный ответ, сохранённый контекст, понятный следующий шаг и результат — общий минимум надёжной работы с клиентом.</p></section></div><div class="manifest-principles"><article><button type="button" class="manifest-topic" data-manifest-topic="facts"><span class="manifest-principle-icon">${icon('target')}</span><h3>Управлять на фактах</h3><p>Разбирать причины отклонений, отличать ошибки от ограничений инструментов и проверять результат исправлений.</p><span class="manifest-material-label">Материалы по теме ${icon('arrow')}</span></button></article><article><button type="button" class="manifest-topic" data-manifest-topic="response"><span class="manifest-principle-icon">${icon('phone')}</span><h3>Отвечать клиенту по существу</h3><p>Клиент своевременно получает помощь в решении вопроса. Подтверждение получения и попытка связи сами по себе не заменяют содержательный ответ.</p><span class="manifest-material-label">Материалы по теме ${icon('arrow')}</span></button></article><article><button type="button" class="manifest-topic" data-manifest-topic="development"><span class="manifest-principle-icon">${icon('trending')}</span><h3>Развивать действующих клиентов</h3><p>Планировать продления, повторные покупки и работу с новыми потребностями.</p><span class="manifest-material-label">Материалы по теме ${icon('arrow')}</span></button></article><article><button type="button" class="manifest-topic" data-manifest-topic="responsibility"><span class="manifest-principle-icon">${icon('users')}</span><h3>Определять ответственность за обращение</h3><p>История и договорённости сохраняются при передаче, а получатель понимает, какую работу принимает.</p><span class="manifest-material-label">Материалы по теме ${icon('arrow')}</span></button></article><article><button type="button" class="manifest-topic" data-manifest-topic="qualification"><span class="manifest-principle-icon">${icon('check')}</span><h3>Подтверждать основания для продажи</h3><p>Проверять новый запрос и действующую работу по тому же предмету. Квалификация Лида подтверждает основания для начала продажи.</p><span class="manifest-material-label">Материалы по теме ${icon('arrow')}</span></button></article><article><button type="button" class="manifest-topic" data-manifest-topic="nextStep"><span class="manifest-principle-icon">${icon('route')}</span><h3>Планировать следующий шаг и срок</h3><p>По каждому активному Интересу понимать, что делать дальше, кто отвечает за действие и к какому сроку оно должно дать результат.</p><span class="manifest-material-label">Материалы по теме ${icon('arrow')}</span></button></article></div></section>
 <section class="portal-entry-section" aria-label="Как использовать сайт"><div class="portal-entries">${entries.map(([nav,title,body,i])=>`<button class="card portal-entry" data-nav="${nav}">${icon(i)}<span><strong>${title}</strong><span>${body}</span></span>${icon('arrow')}</button>`).join('')}</div></section>`;
}

function referenceNavigation(){
 const path=parseRoute(),page=path.split('/')[0];
 return sectionNavigation('Справочник',[
  ['reference','Обзор',path==='reference'],['glossary','Глоссарий',page==='glossary'],
  ['visuals','Схемы',page==='visuals'],['memos','Памятки',['memos','memo'].includes(page)],
  ['reference/eis-tools','Инструменты ЕИС',path==='reference/eis-tools']
 ]);
}
function renderEisTools(){
 return `${heading('СПРАВОЧНИК','Инструменты ЕИС','Практические инструкции по работе в ЕИС.')}
 <div class="reference-grid">
  <article class="card reference-entry">
   <h2>Телемаркетинг</h2>
   <p>Как подготовить обзвон участников кампании и зафиксировать результат по каждому участнику.</p>
   <div class="reference-documents">
    ${button('Как провести обзвон','video/lesson-5-telemarketing')}
    ${button('Как зафиксировать результат','video/standard-6-telemarketing-result')}
   </div>
  </article>
  <article class="card reference-entry">
   <h2>Поручение</h2>
   <p>Как поставить индивидуальную задачу по клиенту, назначить исполнителя и срок.</p>
   <div class="reference-documents">
    ${button('Как создать Поручение','video/standard-6-client-task')}
   </div>
  </article>
 </div>
 <section class="section-card">
  <h2>Как настроить доску Интересов в АРМ «Канбан»</h2>
  <p>Посмотри, как меняется доска после отбора по исполнителю и как настроить такой отбор в ЕИС.</p>
  <div class="video-player-wrap"><video id="case-video" controls playsinline preload="metadata" aria-label="Настройка доски Интересов в АРМ Канбан" src="media/guides/arm-kanban-eis.mp4?v=41d6c7b9"><a href="media/guides/arm-kanban-eis.mp4?v=41d6c7b9">Открыть видео</a></video></div>
  <p id="video-error" class="note-panel" role="status" hidden>Не удалось воспроизвести видео. <a href="media/guides/arm-kanban-eis.mp4?v=41d6c7b9">Открыть отдельно</a></p>
  <h3>Коротко по шагам</h3>
  <ol>
   <li>На вкладке «Фильтры» выбери «Интерес (Документ)», укажи воронку, при необходимости — филиал и состояния.</li>
   <li>На вкладке «Быстрые отборы» добавь нужное поле, например «Исполнитель», и выбери сравнение «Равно».</li>
   <li>На вкладке «Колонки» открой нужную колонку и укажи состояния Интересов, которые в неё попадут.</li>
   <li>Сохрани настройки. Если нужно, обнови карточки и проверь отбор на доске.</li>
  </ol>
 </section>`;
}
function renderReference(){return `${heading('БЫСТРАЯ СПРАВКА','Справочник','Определения, наглядные схемы и памятки для ежедневной работы.')}<div class="reference-grid">${[['glossary','Глоссарий','Найдите точное определение термина.','layers'],['visuals','Схемы','Посмотрите маршрут обращения, движение Лида и Интереса.','route'],['memos','Памятки','Откройте краткие правила стандартов №1–6.','clipboard'],['reference/eis-tools','Инструменты ЕИС','Канбан, Телемаркетинг и Поручения — короткие инструкции.','video']].map(([nav,title,body,i])=>`<button class="card reference-entry" data-nav="${nav}">${icon(i)}<h2>${title}</h2><p>${body}</p><span>Открыть ${icon('arrow')}</span></button>`).join('')}</div><div class="reference-documents">${button('Полные стандарты','catalog')}${button('Скачать документы','sources')}</div>`;}
function learningNavigation(){const route=parseRoute(),page=route.split('/')[0],assessment=page==='quiz'||/^study\/(assessment|checks)$/.test(route)||/^study\/[^/]+\/check$/.test(route);return sectionNavigation('Моё обучение',[['study','Маршрут',page==='study'&&!assessment],['study/assessment','Проверь себя',assessment],['trainer','Тренер',page==='trainer'],['sources/lessons','Уроки',route.startsWith('sources/lessons')]]);}
function renderAssessments(){return `${heading('МОЁ ОБУЧЕНИЕ','Проверь себя','Выберите проверку по действующим правилам или прежний учебный вариант.')}<section class="assessment-current"><h2>По действующим стандартам</h2><p>Короткие проверки входят в ваш учебный маршрут.</p><div class="assessment-grid">${study.route(role).map(m=>{const s=study.status(m,role);return `<article class="card"><h3>${esc(m.title)}</h3><p>Три вопроса · ${s.last?s.last.score+' из 3':'ещё не пройдено'}</p>${button('Открыть проверку','study/'+m.id+'/check')}</article>`}).join('')}</div></section><section class="assessment-previous"><h2>Прежние учебные тесты · редакция 1</h2><p>Здесь собраны вопросы из прежних вариантов по действующим правилам.</p>${renderQuiz(null,null,true)}</section>`;}
function caseVisible(c){return !c.managerOnly||role==='manager';}
function answerCase(id){return D.cases.find(c=>c.id===id&&caseVisible(c));}
function renderAnswer(id){const c=answerCase(id);if(!c)return renderNotFound();return `<button class="back-link" data-nav="practice/cases">${icon('back')} Рабочие ситуации</button>${heading('БЫСТРЫЙ ОТВЕТ',esc(c.title))}<section class="quick-answer card"><h2>Как действовать</h2><p class="answer-decision">${esc(c.choices[c.correct])}</p>${c.why!==c.choices[c.correct]?`<p>${esc(c.why)}</p>`:''}${c.clarify?.length?`<h3>От чего зависит решение</h3><ul>${c.clarify.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:''}<h3>Что сохранить</h3><p>${esc(c.next)}</p><h3>Основание</h3>${ruleLinks(c.ruleIds)}<div class="answer-actions">${button('Проверить себя на кейсе','case/'+c.id,'primary','puzzle')}<button class="button secondary" data-feedback="inaccuracy">Есть неточность</button></div></section>${c.videoIds?.length?`<div class="answer-videos">${relatedCaseLinks(D.cases.filter(x=>x.id!==c.id&&x.videoIds?.some(id=>c.videoIds.includes(id))))}${c.videoIds.filter(id=>videos.some(v=>v.id===id)).map(id=>button('Смотреть видеокейс','video/'+id,'secondary','video')).join('')}</div>`:''}`;}
function quickSearchResults(query){const tokens=normalizeSearch(query).match(/[\p{L}\p{N}]+/gu)||[];if(!tokens.length)return [];return D.cases.filter(c=>caseVisible(c)&&(role==='general'||c.roles.includes(role))&&tokens.every(t=>normalizeSearch([c.title,c.question,c.quickTags||'',c.tag].join(' ')).includes(t))).slice(0,4).map(c=>({type:'Быстрый ответ',title:c.title,desc:c.choices[c.correct],nav:'answer/'+c.id}));}
function currentRuleNotice(video){return video?.id==='reopen-lead'?`<div class="current-rule-note"><strong>Возврат к Лиду по действующему стандарту №4</strong><p>После корректного завершения проверьте активный объект; если его нет, создайте новый связанный Лид. Восстановление ошибочно или автоматически закрытого до квалификации Лида оформляется по решению руководителя.</p>${button('Правило и разбор','answer/lead-return-after-close','secondary small','book')}</div>`:'';}
const feedbackTypes={question:'Не нашёл ответа',inaccuracy:'Есть неточность',suggestion:'Предложить рабочую ситуацию'};
let feedbackContext=null,modalTrigger=null;
function openFeedback(kind='question'){modalTrigger=document.activeElement;feedbackContext={route:parseRoute(),title:document.querySelector('#view h1')?.textContent||'Портал',role:publicRole[role]};const draft=store.get('feedbackDraft',{});$('#overlay-root').innerHTML=`<div class="modal-shade" id="modal-shade"><section class="search-modal feedback-modal" role="dialog" aria-modal="true" aria-labelledby="feedback-title"><div class="modal-top"><h2 id="feedback-title">Обратная связь</h2><button class="icon-button" id="modal-close" type="button" aria-label="Закрыть">${icon('x')}</button></div><form id="feedback-form"><label for="feedback-type">Тема</label><select id="feedback-type">${Object.entries(feedbackTypes).map(([id,title])=>`<option value="${id}" ${kind===id?'selected':''}>${title}</option>`).join('')}</select><label for="feedback-message">Ваш вопрос или описание ситуации</label><textarea id="feedback-message" required maxlength="3000" rows="6">${esc(draft.context===feedbackContext.route?draft.message||'':'')}</textarea><p>Кому: <a href="mailto:vladov@rarus.ru">vladov@rarus.ru</a>. Ссылка на материал будет добавлена в письмо.</p><div class="head-actions"><button class="button primary" type="submit">Подготовить письмо ${icon('send')}</button><button class="button secondary" type="button" data-feedback-download>Скачать текст</button></div><div id="feedback-prepared"></div><p id="feedback-status" role="status">Письмо нужно отправить в вашей почтовой программе.</p></form></section></div>`;$('#feedback-message').focus();}
function feedbackText(){const type=$('#feedback-type').value,message=$('#feedback-message').value.trim();return{subject:'Стандарты СМБ · '+feedbackTypes[type],body:`${feedbackTypes[type]}\n\n${message}\n\nМатериал: ${feedbackContext.title}\nСсылка: https://dvs021.github.io/d/#${feedbackContext.route}\nРоль: ${feedbackContext.role}`};}
function downloadFeedback(){if(!$('#feedback-form').reportValidity())return;const text=feedbackText(),url=URL.createObjectURL(new Blob([text.subject+'\n\n'+text.body],{type:'text/plain;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download='vopros-po-standartam.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);$('#feedback-status').textContent='Отправьте скачанный текст на vladov@rarus.ru.';}
function feedbackSubmit(e){e.preventDefault();const text=feedbackText();store.set('feedbackDraft',{context:feedbackContext.route,message:$('#feedback-message').value});const href='mailto:vladov@rarus.ru?subject='+encodeURIComponent(text.subject)+'&body='+encodeURIComponent(text.body);$('#feedback-prepared').innerHTML=`<a class="button primary" href="${esc(href)}">Открыть подготовленное письмо ${icon('external')}</a>`;$('#feedback-status').textContent='Откройте подготовленное письмо и отправьте его в вашей почтовой программе. Можно также скачать текст и отправить его на vladov@rarus.ru.';}
function clearPreparedFeedback(){const target=$('#feedback-prepared');if(target)target.innerHTML='';const status=$('#feedback-status');if(status)status.textContent='Письмо нужно отправить в вашей почтовой программе.';}

function updateNavigation(){const management=['general','manager','controller'].includes(role);$('#management-nav').hidden=!management;$('#management-label').hidden=!management;}
function contentContext(){return `<div class="content-feedback"><span>Не нашли подходящий ответ?</span><button type="button" class="link-button" data-feedback="question">Задать вопрос</button><button type="button" class="link-button" data-feedback="suggestion">Предложить ситуацию</button></div>`;}
function catalogCard(s){const doc=MU.standard(s.id),scheme=standardScheme(s.id),memo=L.memos.some(m=>m.standard===s.id);return `<article class="catalog-card" data-standard="${s.id}"><div class="catalog-top"><span class="catalog-badge">СТАНДАРТ ${String(s.id).padStart(2,'0')}</span>${doc?'<span class="status">Полный текст · ред. 2</span>':''}</div><h3>${esc(s.title)}</h3><p>${esc(s.subtitle)}</p>${role!=='general'&&roleProfiles[role].standards.includes(s.id)?'<span class="role-priority">Для вашей роли</span>':''}${doc||scheme||memo?`<div class="catalog-bottom catalog-resources">${doc?button('Читать стандарт','standard/'+s.id,'secondary small','book'):''}${scheme?button('Схемы',scheme,'secondary small','route'):''}${memo?button('Памятки','memo/'+s.id,'secondary small','clipboard'):''}</div>`:''}</article>`;}
const catalogWaves=[
 {id:1,standards:[1,2,3,4,5,6]},
 {id:2,standards:[9,10,11,14,15]},
 {id:3,standards:[7,8,12,13,16,17,18,19]}
];
function catalogHTML(){const q=normalizeSearch(state.catalogSearch),items=D.standards.filter(s=>(!q||normalizeSearch(`${s.id} ${s.title} ${s.subtitle} ${(s.tags||[]).join(' ')}`).includes(q))&&(state.catalogFilter!=='favorites'||favorites[s.id])&&(state.catalogFilter!=='role'||role==='general'||roleProfiles[role].standards.includes(s.id)));return{html:items.length?catalogWaves.map(wave=>{const group=items.filter(s=>wave.standards.includes(s.id));return group.length?`<section class="catalog-wave" aria-labelledby="catalog-wave-${wave.id}"><div class="catalog-wave-heading"><h2 id="catalog-wave-${wave.id}">Волна ${wave.id}</h2><span>${group.length} из ${wave.standards.length}</span></div><div class="catalog-grid">${group.map(catalogCard).join('')}</div></section>`:''}).join(''):`<div class="search-empty"><h3>Ничего не найдено</h3><p>Попробуйте другое слово или сбросьте фильтр.</p></div>`,count:`Показано: ${items.length} из ${D.standards.length}`};}

function renderVideos(embedded=false){
 const categories=[...new Set(videos.map(v=>v.category).filter(Boolean))];
 return `${embedded?'':heading('ОБУЧЕНИЕ ПО СТАНДАРТАМ СМБ','Видеокейсы','Рабочие ситуации, действия сотрудников и разбор решений по стандартам продаж СМБ «1С-Рарус».')}
 <section class="video-intro card"><div><span class="video-kicker">СМОТРИТЕ · РАЗБИРАЙТЕ · ПРИМЕНЯЙТЕ</span><h2>Практика, которую можно увидеть</h2><p>От первого контакта до следующего шага. Смотрите разборы и возвращайтесь к связанным стандартам, чтобы применять правила в ежедневной работе.</p><div class="tag-list"><span class="tag purple">Для всех подразделений</span><span class="tag">Работа с клиентом</span><span class="tag">Обмен опытом</span></div></div><div class="video-intro-art" aria-hidden="true">${icon('video')}<span>КЕЙС → РАЗБОР → РЕШЕНИЕ</span></div></section>
 ${renderInlinePlayer()}
 ${videos.length?`<div class="section-title"><h2>Библиотека видеокейсов</h2><span class="video-result-count" id="video-count" aria-live="polite"></span></div><div class="filter-bar"><label class="search-field">${icon('search')}<input id="video-search" type="search" aria-label="Поиск видеокейсов" placeholder="Название, тема или ситуация…" value="${esc(videoSearch)}"></label><div class="chips"><button class="chip" data-video-category="all">Все темы</button>${categories.map(c=>`<button class="chip" data-video-category="${esc(c)}">${esc(c)}</button>`).join('')}</div></div><div class="video-grid" id="video-cards"></div>`:
 `${LU.renderDriveFolder()}`}`;
}
function videoCard(v){return `<button class="video-card card" data-nav="video/${v.id}"><span class="video-thumb">${v.poster?`<img src="${esc(v.poster)}" alt="" loading="lazy">`:`<span class="video-thumb-label">СМБ «1С-Рарус»</span>`}<span class="video-play">${icon('video')}</span>${durationLabel(v.duration)?`<span class="video-duration">${durationLabel(v.duration)}</span>`:''}</span><span class="video-card-content"><span class="video-category">${esc(v.category||'Видеокейс')}</span><strong>${esc(v.title)}</strong><span class="video-description">${esc(v.description)}</span><span class="video-card-footer">${v.standards.length?`Стандарты ${v.standards.map(n=>'№'+n).join(', ')}`:'Практика продаж'}<span>Смотреть ${icon('arrow')}</span></span></span></button>`}
function fillVideos(){const container=$('#video-cards');if(!container)return;const query=videoSearch.trim().toLowerCase().replace(/ё/g,'е');const list=videos.filter(v=>(videoCategory==='all'||v.category===videoCategory)&&`${v.title} ${v.description} ${v.category||''}`.toLowerCase().replace(/ё/g,'е').includes(query));container.innerHTML=list.map(videoCard).join('')||`<div class="video-empty card"><h2>Видеокейсы не найдены</h2><p>Попробуйте другую тему или поисковый запрос.</p><button class="button secondary" data-video-reset>Сбросить фильтры</button></div>`;$('#video-count').textContent=`Показано ${list.length} из ${videos.length}`;$$('[data-video-category]').forEach(b=>{const active=b.dataset.videoCategory===videoCategory;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active))})}
function playerMarkup(video){
 if(!video)return `<div class="inline-player-empty"><span>${icon('video')}</span><h3>Смотрите видео прямо здесь</h3><p>Выберите ролик из списка или вставьте ссылку на отдельное видео Google Drive.</p></div>`;
 if(video.provider==='google-drive')return `<iframe class="drive-video-player" src="${esc(driveURL(video))}" title="${esc(video.title)} — видеоплеер" allow="autoplay; fullscreen; picture-in-picture; encrypted-media" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
 return `<video id="case-video" controls playsinline preload="metadata" aria-label="${esc(video.title)}" ${video.poster?`poster="${esc(video.poster)}"`:''} src="${esc(video.src)}">${video.captions?`<track kind="captions" src="${esc(video.captions)}" srclang="ru" label="Русские субтитры" default>`:''}Ваш браузер не поддерживает воспроизведение видео.</video>`;
}
function currentPlayerVideo(){return inlineVideoOverride||videos.find(v=>v.id===selectedVideoId)||videos[0]||null}
function playerHelp(video){if(!video)return '';const link=video.provider==='google-drive'?driveURL(video,'view'):video.src;return currentRuleNotice(video)+`<div class="video-player-info"><span>${video.provider==='google-drive'?'Google Drive':durationLabel(video.duration)||'Видеокейс'}</span><a class="button secondary small" href="${esc(link)}" target="_blank" rel="noopener noreferrer">Открыть отдельно ${icon('external')}</a></div>${video.provider==='google-drive'?'<p class="drive-playback-help">Если Google запрашивает доступ, войдите в аккаунт, которому открыт ролик, или откройте видео отдельно.</p>':''}`}
function renderInlinePlayer(){const active=currentPlayerVideo();return `<section class="embedded-cinema card" aria-label="Встроенный видеоплеер"><div class="cinema-heading"><div><span class="eyebrow">СМОТРЕТЬ НА САЙТЕ</span><h2 id="inline-video-title">${active?esc(active.title):'Видеоплеер'}</h2></div><span class="cinema-mode">${icon('video')} Без перехода на другую страницу</span></div><div class="cinema-layout ${videos.length?'has-playlist':''}"><div class="cinema-main"><div id="inline-player-body" class="video-player-wrap">${playerMarkup(active)}</div><div id="inline-player-help">${playerHelp(active)}</div><p id="video-error" class="note-panel" role="status" hidden>Не удалось загрузить видео. Попробуйте обновить страницу или открыть запись отдельно.</p></div>${videos.length?`<div class="cinema-playlist" role="group" aria-label="Выбор видеокейса"><div class="cinema-playlist-heading">В этой подборке · ${videos.length}</div>${videos.map((v,i)=>`<button class="cinema-playlist-item ${active?.id===v.id?'active':''}" data-video-select="${v.id}" aria-pressed="${active?.id===v.id}"><span class="cinema-track-number">${String(i+1).padStart(2,'0')}</span><span><strong>${esc(v.title)}</strong><small>${esc(v.category||'Видеокейс')}${durationLabel(v.duration)?' · '+durationLabel(v.duration):''}</small></span>${icon(active?.id===v.id?'video':'arrow')}</button>`).join('')}</div>`:''}</div><details class="video-link-details" ${videos.length?'':'open'}><summary>Открыть видео по ссылке Google Drive</summary><form id="drive-player-form" class="drive-player-form"><label for="drive-video-link">Ссылка на отдельное видео</label><div class="drive-player-form-row"><input id="drive-video-link" type="url" required placeholder="https://drive.google.com/file/d/…/view" autocomplete="off" aria-describedby="drive-link-hint drive-link-error"><button class="button primary" type="submit">${icon('video')} Смотреть здесь</button></div><p id="drive-link-hint">Видео откроется в этом плеере. Ссылка не добавляется в общую библиотеку.</p><p id="drive-link-error" class="drive-link-error" role="alert" hidden></p></form></details><div id="inline-player-status" class="player-status" role="status" aria-live="polite"></div></section>`}
function setInlineVideo(video){const old=$('#case-video');if(old)old.pause();$('#inline-player-body').innerHTML=playerMarkup(video);$('#inline-video-title').textContent=video.title;$('#inline-player-help').innerHTML=playerHelp(video);$('#video-error').hidden=true;$$('[data-video-select]').forEach(button=>{const selected=button.dataset.videoSelect===video.id;button.classList.toggle('active',selected);button.setAttribute('aria-pressed',selected);const label=button.querySelector('.ico:last-child');if(label)label.outerHTML=icon(selected?'video':'arrow')});$('#inline-player-status').textContent='Выбрано видео: '+video.title;connectVideo()}
function renderVideo(id){const video=videos.find(v=>v.id===id);if(!video)return `${button('К видеокейсам','videos','secondary','back')}<div class="video-empty card"><h1>Видеокейс не найден</h1><p>Выберите доступный материал в библиотеке.</p></div>`;return `<button class="back-link" data-nav="videos">${icon('back')} Все видеокейсы</button>${heading(esc(video.category||'ВИДЕОКЕЙС'),esc(video.title),esc(video.description))}<div class="video-detail"><div><div class="video-player-wrap">${playerMarkup(video)}</div><div id="video-error" class="note-panel" role="status" hidden>Не удалось воспроизвести видео. Попробуйте обновить страницу или открыть файл отдельно.</div>${playerHelp(video)}${video.takeaways?.length?`<section class="section-card"><h2>На что обратить внимание</h2><ul>${video.takeaways.map(t=>`<li>${esc(t)}</li>`).join('')}</ul></section>`:''}</div><aside class="video-related card"><div class="video-related-icon">${icon('book')}</div><h2>От видео к действию</h2><p>Сопоставьте разобранную ситуацию с правилами и алгоритмами работы.</p>${video.standards.length?`<h3>Связанные стандарты</h3>${standardsMini(video.standards.map(std).filter(Boolean))}`:''}${videoPracticeLinks(video.id)}<button class="button primary" data-nav="cases">Закрепить на практике ${icon('arrow')}</button></aside></div>`}

function connectVideo(){const player=$('#case-video');if(!player)return;player.addEventListener('error',()=>{$('#video-error').hidden=false});}

function sectionNavigation(label,items){return `<nav class="section-navigation" aria-label="${esc(label)}">${items.map(([nav,title,active])=>`<button class="section-navigation-link ${active?'active':''}" data-nav="${nav}" ${active?'aria-current="page"':''}>${esc(title)}</button>`).join('')}</nav>`}
function practiceNavigation(selected){return sectionNavigation('Материалы практики',[
 ['practice/cases','Ситуации и кейсы',selected==='cases'],['practice/videos','Видеокейсы',selected==='videos']])}

function renderPractice(view='cases',mode,id){
 if(view==='cases'&&mode&&!practiceScope())return renderNotFound();
 const scope=practiceScope(),key=scope?.key||'';if(state.caseScope!==key){if(scope){if(!state.caseScope)state.caseScopeReturnFilter=state.caseFilter;state.caseFilter='all';state.caseSearch=''}else if(state.caseScope){state.caseFilter=state.caseScopeReturnFilter??(role==='general'?'all':'role')}state.caseScope=key;}
 if(!['cases','videos'].includes(view))return renderNotFound();
 return heading('РАБОЧИЕ СИТУАЦИИ','Практика','Разбирайте текстовые кейсы и смотрите видеопримеры.')+practiceNavigation(view)+(view==='cases'?renderCases(true):renderVideos(true));
}

function renderCatalog(){return `${heading('БИБЛИОТЕКА','Стандарты продаж','',button('Справочник','reference','secondary','layers'))}
<div class="filter-bar"><label class="search-field">${icon('search')}<input id="catalog-search" value="${esc(state.catalogSearch)}" placeholder="Поиск по названию, номеру, теме..." autocomplete="off" /></label><div class="filter-divider"></div><div class="chips">${[['all','Все'],...(role==='general'?[]:[['role','Для моей роли']]),['favorites','Избранное']].map(([v,l])=>`<button class="chip ${state.catalogFilter===v?'active':''}" data-filter="${v}">${l}</button>`).join('')}</div><span class="catalog-count" id="catalog-count"></span></div><div id="catalog-cards"></div>`}


function fillCatalog(){if(!$('#catalog-cards'))return;const result=catalogHTML();$('#catalog-cards').innerHTML=result.html;$('#catalog-count').textContent=result.count;$$('[data-filter]').forEach(x=>x.classList.toggle('active',x.dataset.filter===state.catalogFilter))}


function renderDetail(id){
 const doc=MU.standard(id),s=std(id);if(!doc||!s)return renderNotFound();
 return `<button class="back-link" data-nav="catalog">${icon('back')} Все стандарты</button><div class="detail-hero"><div><div class="tag-list"><span class="tag purple">СТАНДАРТ №${s.id}</span><span class="tag teal">РЕДАКЦИЯ 2</span></div><h1>${esc(s.title)}</h1></div><div class="detail-hero-actions"><button class="button secondary" data-learn="${s.id}">${learned[id]?'✓ Изучено':'Отметить изученным'} ${icon('checkcircle')}</button><button class="button secondary" data-favorite="${s.id}">${favorites[id]?'Убрать из избранного':'В избранное'} ${icon('bookmark')}</button></div></div>${sectionNavigation('Материалы стандарта',[
 ['standard/'+s.id,'Полный стандарт',true],[standardScheme(s.id),'Схемы',false],['memo/'+s.id,'Памятки',false],['practice/cases/standard/'+s.id,'Кейсы',false]
 ])}${MU.renderStandardText(s.id)}<div class="learning-related">${s.id===1?button('Найти определение в глоссарии','glossary','secondary','layers'):''}${button('Разобрать рабочую ситуацию','practice/cases','secondary','route')}</div>`;
}

function scenarioSteps(id,nodeKey,node){
 if(role!=='dispatcher')return node.steps;
 if(id==='incoming'&&nodeKey==='newlead')return ['Зарегистрируйте новый сбытовой запрос и Лид по действующим правилам.','Определите маршрут и получателя, передайте полный контекст обращения.','Убедитесь, что обращение принято конкретным исполнителем; до принятия сохраняйте контроль передачи.','Дальнейшую квалификацию Лида и работу с клиентом ведёт назначенный исполнитель.'];
 if(id==='handoff'&&nodeKey==='transfer')return ['Передайте существующий Лид с причиной передачи, историей и контекстом запроса.','Определите компетентного получателя и сохраните назначение.','Убедитесь в принятии обращения конкретным исполнителем; при задержке обратитесь к руководителю.'];
 return node.steps;
}
function renderScenario(id){if(id==='response'&&role==='dispatcher')return `${button('Все ситуации','practice/cases','secondary','back')}${heading('РОЛИ В ПРОЦЕССЕ','Контроль первого отклика','Проверку первого отклика выполняют контролёр и РОП.')}<section class="section-card"><h2>Задача диспетчера — подтвердить принятие</h2><p>Убедитесь, что обращение принял конкретный исполнитель. До принятия сохраняйте контроль передачи; при задержке обратитесь к руководителю.</p>${button('Проверить принятие обращения','practice/cases/question/acceptance','primary','route')}</section>`;const scene=D.scenarios.find(s=>s.id===id);if(!scene)return renderNotFound();if(state.scenarioId!==id){state.scenarioId=id;state.scenarioPath=[scene.start]}const nodeKey=state.scenarioPath.at(-1),node=scene.nodes[nodeKey];if(!node)return renderNotFound();let pane='';if(node.q){pane=`<div class="question-card"><div class="question-label">РАЗВИЛКА ${state.scenarioPath.length}</div><h2>${esc(node.q)}</h2><p class="question-hint">${esc(node.hint||'Выберите вариант ответа.')}</p>${node.options.map((o,i)=>`<button class="choice-button" data-scenario-next="${esc(o.to)}"><span class="choice-ring">${i+1}</span><span>${esc(o.t)}</span>${icon('chevron')}</button>`).join('')}</div>`}else{pane=`<div class="flow-result ${esc(node.tone||'green')}"><div class="result-icon">${icon(node.tone==='amber'?'alert':'checkcircle')}</div><div class="mini-kicker">РЕКОМЕНДУЕМОЕ ДЕЙСТВИЕ</div><h2>${esc(node.result)}</h2><ol class="result-steps">${scenarioSteps(id,nodeKey,node).map(st=>`<li>${icon('check')}<span>${esc(st)}</span></li>`).join('')}</ol><div class="result-refs"><strong>Основано на памятках:</strong> ${showRefs(node.std)}<p>Сверьте решение с действующей редакцией нормативного документа.</p></div></div>`}
return `<button class="back-link" data-nav="scenarios">${icon('back')} Все ситуации</button><div class="flow-wrap">${heading('ПОШАГОВЫЙ ПОМОЩНИК',esc(scene.title),esc(scene.desc))}<div class="flow-stepper"><span>${state.scenarioPath.length}</span> Вопрос / результат · ${scene.std.map(n=>'Стандарт №'+n).join(', ')}</div>${pane}<div class="head-actions" style="margin-top:18px"><button class="button secondary" data-scenario-back ${state.scenarioPath.length<=1?'disabled':''}>${icon('back')} Назад</button><button class="button secondary" data-scenario-restart>${icon('refresh')} Начать заново</button></div></div>`}
function caseTopic(c){return (D.practiceTopics||[]).find(topic=>topic.caseIds.includes(c.id))}
function caseCountText(count){const n=count%100,last=count%10;return count+' '+(n>=11&&n<=14?'кейсов':last===1?'кейс':last>=2&&last<=4?'кейса':'кейсов')}
function practiceScope(){
 const parts=parseRoute().split('/');
 if(parts[0]!=='practice'||parts[1]!=='cases'||!parts[2])return null;
 if(parts[2]==='question'){const q=D.workQuestions.find(q=>q.id===parts[3]);return q?{key:'question/'+q.id,title:q.title,caseIds:q.caseIds,ruleIds:q.ruleIds,question:q}:null}
 if(parts[2]==='topic'){const topic=(D.practiceTopics||[]).find(t=>t.id===parts[3]);return topic?{key:'topic/'+topic.id,title:topic.title,description:topic.description,caseIds:topic.caseIds,ruleIds:[],topic}:null}
 if(parts[2]==='standard'){const n=+parts[3];return n>=1&&n<=6?{key:'standard/'+n,title:'Кейсы по стандарту №'+n,standard:n}:null}
 if(parts[2]==='rule'){const rule=D.practiceRules[parts[3]];return rule?{key:'rule/'+parts[3],title:rule.title,ruleIds:[parts[3]],ruleKey:parts[3]}:null}
 return null;
}
function ruleNav(key){const r=D.practiceRules[key];if(!r)return 'practice/cases';if(r.kind==='standard')return `standard/${r.standard}/text/${r.block}`;if(r.kind==='memo')return `memo/${r.standard}/text/${r.part==='notes'?'memo-notes-'+r.slide:'memo-section-'+r.slide+'-'+r.section}`;return 'practice/cases/rule/'+key}
function ruleLinks(keys){return `<div class="practice-rule-links">${[...new Set(keys||[])].map(key=>D.practiceRules[key]?button(esc(D.practiceRules[key].title),ruleNav(key),'secondary small','book'):'').join('')}</div>`}
function caseIndexLabel(c){return c.navigatorId?'Кейс '+c.navigatorId:''}
function workQuestionSearch(q){return `${q.title} ${q.ruleIds.map(k=>D.practiceRules[k].title).join(' ')} ${q.caseIds.map(id=>{const c=D.cases.find(c=>c.id===id);return c?c.title+' '+caseIndexLabel(c):''}).join(' ')}`}
function questionIndexHTML(){
 const query=normalizeSearch(state.caseSearch),questions=D.workQuestions.filter(q=>(state.caseFilter!=='role'||role==='general'||q.roles.includes(role))&&(!query||normalizeSearch(workQuestionSearch(q)).includes(query)));
 if(!questions.length)return '';
 const groups=[...new Set(questions.map(q=>q.group))];
 return `<div class="question-index-heading"><h2>Найдите свой рабочий вопрос</h2><p>Выберите ситуацию, разберите пример и откройте нужное правило.</p></div><div class="question-groups">${groups.map(group=>`<details class="question-group card"${query?' open':''}><summary>${esc(group)}<span>${questions.filter(q=>q.group===group).length}</span></summary><div class="question-options">${questions.filter(q=>q.group===group).map(q=>`<button data-nav="practice/cases/question/${q.id}"><span>${esc(q.title)}</span>${icon('arrow')}</button>`).join('')}</div></details>`).join('')}</div>`;
}
function practiceTopicsHTML(){return `<section class="practice-topic-grid" aria-label="Темы практических кейсов">${(D.practiceTopics||[]).map(topic=>`<button type="button" class="practice-topic-card card" data-practice-topic="${topic.id}" data-nav="practice/cases/topic/${topic.id}"><span class="practice-topic-header"><span class="practice-topic-icon">${icon(topic.icon)}</span><span class="practice-topic-count">${caseCountText(topic.caseIds.length)}</span></span><h2>${esc(topic.title)}</h2><p>${esc(topic.description)}</p><span class="practice-topic-action">Открыть кейсы ${icon('arrow')}</span></button>`).join('')}</section>`}
function scopeHTML(scope){
 if(!scope)return '';
 const guide=scope.ruleKey&&D.practiceRules[scope.ruleKey];
 return `<section class="practice-focus card"><button class="back-link" data-nav="practice/cases">${icon('back')} Все темы и кейсы</button><h2>${esc(scope.title)}</h2>${scope.description?`<p class="practice-guide-text">${esc(scope.description)}</p>`:''}${scope.question?.responsibility?`<div class="note-panel role-responsibility">${esc(scope.question.responsibility)}${role==='dispatcher'?button('Проверить принятие обращения','practice/cases/question/acceptance','secondary small','route'):''}</div>`:''}${scope.question?.hint?`<p>${esc(scope.question.hint)}</p>`:''}${guide?.body?`<p class="practice-guide-text">${esc(guide.body)}</p>`:ruleLinks(scope.ruleIds)}${scope.question?.helper&&!(role==='dispatcher'&&scope.question.helper==='response')?button('Пройти пошаговый помощник','scenario/'+scope.question.helper,'secondary small','route'):''}${scope.question?.id==='terms'?button('Найти определение','glossary','secondary small','layers'):''}</section>`;
}
function sortedCases(){
 let cases=D.cases.filter(caseVisible);const scope=practiceScope();
 if(scope?.caseIds)cases=cases.filter(c=>scope.caseIds.includes(c.id));
 if(scope?.standard)cases=cases.filter(c=>c.standards.includes(scope.standard));
 if(scope?.ruleKey)cases=cases.filter(c=>(c.ruleIds||[]).includes(scope.ruleKey));
 if(state.caseFilter==='role'&&role!=='general')cases=cases.filter(c=>c.roles.includes(role));
 if(state.caseFilter==='navigator')cases=cases.filter(c=>c.navigatorId);
 if(state.caseFilter==='applied')cases=cases.filter(c=>c.applied||c.feedback||c.interestPractice);
 if(state.caseFilter==='feedback')cases=cases.filter(c=>c.feedback);
 const q=normalizeSearch(state.caseSearch);
 if(q)cases=cases.filter(c=>{const helper=D.scenarios.find(s=>s.id===caseHelpers[c.id]);return normalizeSearch(`${c.title} ${caseTopic(c)?.title||''} ${c.question} ${c.tag} ${c.why} ${c.next} ${(c.clarify||[]).join(' ')} ${c.standards.join(' ')} ${caseTrainingLabel(c)} ${caseIndexLabel(c)} ${(c.ruleIds||[]).map(k=>D.practiceRules[k].title).join(' ')} ${helper?.title||''} ${helper?.desc||''}`).includes(q)});
 return role==='general'?cases:cases.sort((a,b)=>Number(b.roles.includes(role))-Number(a.roles.includes(role)));
}
function renderCases(embedded=false){
 const scope=practiceScope(),hasExamples=!scope?.caseIds||scope.caseIds.length;
 const allLabel=scope?.topic?'Вся тема':scope?.standard?'Все по стандарту':scope?'Все по этому вопросу':'Все кейсы';
 return `${embedded?'':heading('ПРАКТИКА','Ситуации и кейсы','Выберите тему или найдите рабочую ситуацию.')}<p class="role-practice-focus">${role==='general'?'Кейсы сгруппированы по этапам работы с клиентом: от обращения до завершения продажи и контроля.':esc(roleProfiles[role].focus)}</p>${scope?'':practiceTopicsHTML()}${scopeHTML(scope)}${hasExamples?`<div class="filter-bar case-search-bar"><label class="search-field">${icon('search')}<input id="case-search" aria-label="Поиск по кейсам" aria-controls="${scope?'case-cards':'case-cards work-questions'}" placeholder="Тема, вопрос или кейс…" value="${esc(state.caseSearch)}" autocomplete="off"></label></div>`:''}${scope?'':`<details class="practice-question-index" id="practice-question-index"${state.caseSearch?' open':''}><summary>Рабочие вопросы и быстрые ответы</summary><section id="work-questions" aria-label="Указатель рабочих вопросов">${questionIndexHTML()}</section></details>`}${hasExamples?`<div class="filter-bar case-filter-bar"><div class="chips">${[['all',allLabel],...(role==='general'?[]:[['role','Для моей роли']])].map(([v,t])=>`<button data-case-filter="${v}" class="chip ${state.caseFilter===v?'active':''}" aria-pressed="${state.caseFilter===v}">${t}</button>`).join('')}</div><span class="catalog-count" id="case-count" aria-live="polite">${caseCountText(sortedCases().length)}</span></div><div class="case-results" id="case-cards">${caseCardsHTML()}</div>`:'<div class="practice-definition-note">Откройте определения в стандарте или найдите нужный термин в глоссарии по ссылкам выше.</div>'}`;
}
function caseBadges(c,compact=false){const topic=caseTopic(c);return `<span class="tag purple">${esc(compact&&topic?topic.title:c.tag)}</span><span class="tag">${esc(c.difficulty)}</span>${compact?'':`${c.applied||c.interestPractice?'<span class="tag teal">Прикладной кейс</span>':''}${c.navigatorId?`<span class="tag">${caseIndexLabel(c)}</span>`:''}${c.training?`<span class="tag teal">${esc(caseTrainingLabel(c))}</span>`:''}`}`}
function caseCardHTML(c){return `<article class="case-card combined-case" data-case-id="${c.id}"><div class="case-ico">${icon('puzzle')}</div><div class="tag-list">${caseBadges(c,true)}</div><h3>${esc(c.title)}</h3><p>${esc(c.question)}</p><div class="combined-case-actions">${button('Разобрать кейс','case/'+c.id,'secondary','arrow')}</div></article>`}
function caseCardsHTML(){const cases=sortedCases();if(!cases.length)return `<div class="search-empty case-search-empty"><h2>Кейсы не найдены</h2><p>Измените запрос или сбросьте фильтры.</p><button class="button secondary" data-case-reset>Сбросить поиск</button></div>`;const scope=practiceScope();if(scope)return `<div class="case-grid${scope.topic?.id==='interests'?' interest-case-list':''}">${cases.map(caseCardHTML).join('')}</div>`;return (D.practiceTopics||[]).map(topic=>{const group=cases.filter(c=>topic.caseIds.includes(c.id));return group.length?`<section class="practice-case-topic" data-case-topic="${topic.id}" aria-labelledby="case-topic-${topic.id}"><div class="practice-case-topic-heading"><div><h2 id="case-topic-${topic.id}">${esc(topic.title)}</h2><span>${caseCountText(group.length)}</span></div>${button('Открыть тему','practice/cases/topic/'+topic.id,'secondary small','arrow')}</div><div class="case-grid">${group.map(caseCardHTML).join('')}</div></section>`:''}).join('')}
function fillCases(){if($('#work-questions')){$('#work-questions').innerHTML=questionIndexHTML();if(state.caseSearch)$('#practice-question-index').open=true;}if(!$('#case-cards'))return;$('#case-cards').innerHTML=caseCardsHTML();$('#case-count').textContent=caseCountText(sortedCases().length)}
function relatedCaseLinks(cases){return `<div class="practice-related-links">${cases.map(c=>button(esc((c.navigatorId?caseIndexLabel(c)+' · ':'')+c.title),'case/'+c.id,'secondary small','puzzle')).join('')}</div>`}
function caseConnections(c){
 const relatedVideos=(c.videoIds||[]).map(id=>videos.find(v=>v.id===id)).filter(Boolean),questions=D.workQuestions.filter(q=>q.caseIds.includes(c.id));
 return `<section class="section-card case-rules"><h2>Правила для этого кейса</h2>${ruleLinks(c.ruleIds)}</section>${relatedVideos.length?`<section class="section-card case-videos"><h2>Видео по этой ситуации</h2><div class="practice-related-links">${relatedVideos.map(v=>button(esc(v.title),'video/'+v.id,'secondary small','video')).join('')}</div></section>`:''}${questions.length?`<details class="section-card case-questions"><summary>Связанные рабочие вопросы</summary><div class="practice-related-links">${questions.map(q=>button(esc(q.title),'practice/cases/question/'+q.id,'secondary small','route')).join('')}</div></details>`:''}`;
}
function videoPracticeLinks(videoId){const cases=D.cases.filter(c=>(c.videoIds||[]).includes(videoId));return cases.length?`<h3>Разбор ситуации</h3>${relatedCaseLinks(cases)}<h3>Нужные правила</h3>${ruleLinks(cases.flatMap(c=>c.ruleIds||[]))}`:''}
function caseBackNavigation(c){const topic=caseTopic(c);return topic?{nav:'practice/cases/topic/'+topic.id,label:'К теме «'+topic.title+'»'}:{nav:'practice/cases',label:'Все кейсы'}}
function renderCase(id){
 const c=answerCase(id);if(!c)return renderNotFound();const answer=state.caseAnswers[id];const back=caseBackNavigation(c);
 return `<button class="back-link" data-nav="${esc(back.nav)}">${icon('back')} ${esc(back.label)}</button><div class="case-workspace">${heading(c.navigatorId?caseIndexLabel(c):'УЧЕБНЫЙ КЕЙС',esc(c.title),'Выберите ответ, который лучше соответствует стандартам.')}${c.responsibility?`<div class="note-panel">${esc(c.responsibility)}</div>`:''}<div class="section-card"><div class="tag-list">${caseBadges(c)}</div><h2 style="margin-top:23px;line-height:1.45;font-size:19px">${esc(c.question)}</h2>${c.choices.map((choice,i)=>`<button class="answer-option ${answer===undefined?'':i===c.correct?'correct':answer===i?'incorrect':''}" data-case-answer="${i}" ${answer!==undefined?'disabled':''}><span class="answer-letter">${'АБВГД'[i]}</span><span>${esc(choice)}</span>${answer!==undefined&&i===c.correct?icon('checkcircle'):''}</button>`).join('')}${answer!==undefined?`<div class="explain ${answer===c.correct?'':'bad'}"><strong>${answer===c.correct?'Верно!':'Это не лучший вариант. Правильное решение выделено зелёным.'}</strong><p>${esc(c.why)}</p><p><strong>${esc(c.followUpTitle||'Что должно остаться в ЕИС')}:</strong> ${esc(c.next)}</p><div style="margin-top:12px">${showRefs(c.standards)}</div>${c.training||c.lessonRefs?.length?`<div style="margin-top:12px">${caseTrainingSource(c)}</div>`:''}${c.applied||c.feedback||c.interestPractice?`<h3>Что уточнить</h3><ul>${c.clarify.map(t=>`<li>${esc(t)}</li>`).join('')}</ul><h3>Порядок действий</h3><ol>${c.steps.map(t=>`<li>${esc(t)}</li>`).join('')}</ol><p><strong>Типичная ошибка:</strong> ${esc(c.mistake.replace(/^Ошибка: /,''))}</p>`:''}</div>`:''}</div><div class="case-learning-actions">${caseHelpers[id]?button('Пошаговый помощник','scenario/'+caseHelpers[id],'secondary','route'):''}${role==='general'||c.roles.includes(role)?button('Разобрать с тренером','trainer/'+c.id,'primary','graduation'):''}</div>${caseConnections(c)}${controlCaseLinks(c.id)}<div class="head-actions" style="justify-content:space-between;flex-wrap:wrap">${answer!==undefined?`<button class="button secondary" data-case-retry="${id}">${icon('refresh')} Пройти ещё раз</button>`:''}<button class="button secondary" data-nav="${esc(back.nav)}">${esc(back.label)} ${icon('arrow')}</button></div></div>`;
}
function renderGlossary(id){return LU.renderGlossary(id)}
function fillGlossary(){LU.fillGlossary()}
const testStorage=store.get('testProgress',{});
const testUi={variant:null,index:0};
const testVariant=id=>T.variants.find(v=>v.id===id);
const testProgress=id=>testStorage[id]||{answers:{},submitted:false};
// Saved attempts use zero-based slots from the original question numbers.
const testAnswerKey=q=>q.id-1;
const testAnswer=(q,p)=>p.answers[testAnswerKey(q)];
const testCount=(v,p)=>v.questions.filter(q=>testHasAnswer(q,testAnswer(q,p))).length;
const testOpenCount=v=>v.questions.filter(q=>q.type==='open').length;
const testCompletionText=(count,total)=>count===total?'Все ответы заполнены. После завершения редактирование будет закрыто.':`Осталось ответить на ${total-count} из ${total}.`;
const testHasAnswer=(q,a)=>q.type==='open'?typeof a==='string'&&a.trim().length>0:q.type==='multi'?Array.isArray(a)&&a.length>0:Number.isInteger(a);
function testScore(v,p){return v.questions.filter(q=>q.type!=='open'&&testAnswerCorrect(q,testAnswer(q,p))).length}
const testAnswerCorrect=(q,a)=>q.type==='multi'?Array.isArray(a)&&a.length===q.correct.length&&q.correct.every(n=>a.includes(n)):q.type==='single'?a===q.correct[0]:false;
function saveTestProgress(id,p){testStorage[id]=p;store.set('testProgress',testStorage)}
function exportLegacy(){return {role,learned,checks,favorites,testProgress:testStorage};}
function restoreLegacy(input){
 if(!input||typeof input!=='object')return;
 if(!store.get('role',null)&&Object.hasOwn(roleProfiles,input.role)){role=input.role;store.set('role',role);$('#role-select').value=role;state.caseFilter=role==='general'?'all':'role';}
 for(const s of D.standards){const id=s.id;if(input.learned?.[id]===true)learned[id]=true;if(input.favorites?.[id]===true){favorites[id]=true;if(MU.standard(id)&&!study.snapshot().bookmarks.includes('standard/'+id))study.toggleBookmark('standard/'+id)}
  const imported=input.checks?.[id];if(imported&&typeof imported==='object'){checks[id]??={};for(let n=0;n<(s.checklist?.length||0);n++)if(imported[n]===true)checks[id][n]=true;}
 }
 for(const v of T.variants){if(testStorage[v.id])continue;const p=input.testProgress?.[v.id];if(!p||typeof p!=='object')continue;const answers={};for(const q of v.questions){
  const qIndex=testAnswerKey(q);
  const a=p.answers?.[qIndex];if(q.type==='open'&&typeof a==='string')answers[qIndex]=a.slice(0,8000);
  else if(q.type==='single'&&Number.isInteger(a)&&q.options[a])answers[qIndex]=a;
  else if(q.type==='multi'&&Array.isArray(a)){const valid=[...new Set(a.filter(n=>Number.isInteger(n)&&q.options[n]))];if(valid.length)answers[qIndex]=valid.sort();}
 }const restored={answers,submitted:p.submitted===true&&v.questions.every(q=>testHasAnswer(q,answers[testAnswerKey(q)]))};if(typeof p.submittedAt==='string'&&Number.isFinite(Date.parse(p.submittedAt)))restored.submittedAt=p.submittedAt;testStorage[v.id]=restored;}
 store.set('learned',learned);store.set('checks',checks);store.set('favorites',favorites);store.set('testProgress',testStorage);
}
function renderQuiz(id,subpage,embedded=false){
 if(!T) return `<div class="search-empty"><h3>Тесты пока недоступны</h3><p>Попробуйте открыть раздел позже.</p></div>`;
 if(!id||!testVariant(id)) return `${embedded?'':heading('ПРОВЕРКА ЗНАНИЙ','Проверь себя','Учебные варианты А, Б и В по стандартам №1–6.')}
 <div class="test-warning">${icon('alert')}<div><strong>Учебные тесты · редакция 1.</strong> Актуальные правила смотрите в стандартах редакции 2. Результат сохраняется в вашем браузере и не отправляется руководителю.</div></div>
 <div class="test-overview-grid">${T.variants.map(v=>{const p=testProgress(v.id);const count=testCount(v,p),total=v.questions.length;return `<article class="test-variant-card"><div class="test-variant-heading"><div class="test-letter">${v.label}</div><span class="tag ${p.submitted?'teal':'purple'}">${p.submitted?'Завершён':count?'В процессе':'Новый'}</span></div><h2>Вариант ${v.label}</h2><p>Всего вопросов — ${total}. С развёрнутым ответом — ${testOpenCount(v)}.</p><div class="test-track"><div style="width:${count/total*100}%"></div></div><div class="test-card-foot"><span>${count} из ${total} заполнено</span><button class="button primary" data-nav="quiz/${v.id}">${p.submitted?'Результаты':count?'Продолжить':'Начать'} ${icon('arrow')}</button></div></article>`}).join('')}</div>
 <div class="card test-explain-panel"><h3>Как устроена проверка</h3><p><strong>Выберите один ответ, несколько ответов или напишите объяснение.</strong> В вопросах с несколькими ответами засчитывается только точный набор вариантов. После завершения сайт проверит закрытые вопросы и покажет ваши ответы. Открытые ответы оцениваются вручную на 0, 0,5 или 1 балл.</p><p>Порог — 80%. В учебном режиме количество попыток не ограничено.</p></div>`;
 const v=testVariant(id);const p=testProgress(id);
 if(p.submitted&&subpage==='review')return renderTestReview(v,p);
 if(p.submitted)return renderTestResult(v,p);
 if(testUi.variant!==id){testUi.variant=id;testUi.index=0}
 const n=testUi.index;const q=v.questions[n];const answer=testAnswer(q,p);const done=testCount(v,p),total=v.questions.length;
 const choices=q.type==='open'?`<label class="test-open-label" for="test-free-answer">Ваш ответ</label><textarea class="test-open-answer" id="test-free-answer" data-test-open="${id}" rows="8" maxlength="8000" placeholder="Опишите действия сотрудника и обоснуйте решение по стандартам...">${esc(answer||'')}</textarea><p class="test-help">Развёрнутый ответ проверяется вручную.</p>`:
 `<p class="test-help">${q.type==='multi'?'Выберите ВСЕ правильные варианты.':'Выберите один правильный вариант.'}</p><div class="test-answer-list">${q.options.map((text,i)=>{const checked=q.type==='multi'?(Array.isArray(answer)&&answer.includes(i)):answer===i;return `<button type="button" class="test-answer ${checked?'selected':''}" data-test-choice="${i}" data-test-variant="${id}" aria-pressed="${checked?'true':'false'}"><span class="test-choice-marker ${q.type==='multi'?'square':''}">${checked?'✓':''}</span><span class="test-choice-text"><small>${'ABCD'[i]}</small>${esc(text)}</span></button>`}).join('')}</div>`;
 return `<button class="back-link" data-nav="quiz">${icon('back')} Ко всем вариантам</button>${heading('ТЕСТ · ВАРИАНТ '+v.label,'Проверка знаний: вариант '+v.label,'Вопросов — '+total+' · стандарты №1–6')}
 <div class="test-workspace"><div class="test-topline"><span>ВОПРОС ${n+1} ИЗ ${v.questions.length}</span><span>Заполнено ${done} / ${total}</span></div><div class="quiz-progress"><div style="width:${done/total*100}%"></div></div><div class="test-number-grid">${v.questions.map((item,i)=>`<button type="button" class="test-number ${i===n?'current':''} ${testHasAnswer(item,testAnswer(item,p))?'complete':''}" data-test-jump="${i}" title="Вопрос ${i+1}" aria-label="Перейти к вопросу ${i+1}">${i+1}</button>`).join('')}</div>
 <section class="card test-question-card"><div class="tag-list"><span class="tag purple">${esc(q.block)}</span>${q.historical?'<span class="tag">Исторический норматив</span>':''}<span class="tag">${q.type==='multi'?'Несколько ответов':q.type==='open'?'Развёрнутый ответ':'Один ответ'}</span></div><h2>${esc(q.question)}</h2>${choices}</section>
 <div class="test-actions"><button class="button secondary" data-test-prev ${n===0?'disabled':''}>${icon('back')} Назад</button><button class="button secondary" data-test-next ${n===total-1?'disabled':''}>Следующий ${icon('arrow')}</button></div>
 <div class="test-submit"><div><strong>Завершить тренировку</strong><p>${testCompletionText(done,total)}</p></div><button class="button primary" data-test-finish="${id}" ${done!==total?'disabled':''}>Завершить и проверить ${icon('checkcircle')}</button></div></div>`;
}
function renderTestResult(v,p){const total=v.questions.length,open=testOpenCount(v),closed=total-open;
 const correct=testScore(v,p),maximum=correct+open;
 const scorePercent=n=>Math.round(n/total*100);
 const pass=correct*5>=total*4;
 const status=pass?'Порог 80% достигнут по закрытым вопросам.':maximum*5<total*4?'Результат ниже порога 80%.':'Окончательный результат определится после ручной проверки.';return `<button class="back-link" data-nav="quiz">${icon('back')} Ко всем вариантам</button>${heading('ИТОГ ТРЕНИРОВКИ','Вариант '+v.label+' завершён','Это предварительная оценка по закрытым вопросам. Открытые ответы требуют проверки человеком.')}
 <div class="test-result card"><div class="test-result-icon">${icon('trophy')}</div><div class="test-big-score">${correct}<small> / ${closed}</small></div><h2>Верных закрытых ответов</h2><p>С учётом открытых ответов можно набрать <strong>от ${correct} до ${maximum} баллов из ${total}</strong> (${scorePercent(correct)}–${scorePercent(maximum)}%).</p><div class="test-status-line">${pass?'Порог 80% достигнут даже без баллов за открытые ответы.':'Окончательный результат определится после ручной проверки двух открытых ответов.'}</div><p class="test-caution">Учебный результат · редакция 1.</p><div class="head-actions" style="justify-content:center;flex-wrap:wrap"><button class="button primary" data-nav="quiz/${v.id}/review">Разбор всех вопросов ${icon('arrow')}</button><button class="button secondary" data-test-repeat="${v.id}">${icon('refresh')} Повторить тренировку</button></div></div>`}
function renderTestReview(v,p){const correct=testScore(v,p);return `<button class="back-link" data-nav="quiz/${v.id}">${icon('back')} К результатам</button>${heading('РАЗБОР ОТВЕТОВ','Вариант '+v.label+': результаты','Верно ${correct} из ${v.questions.length-testOpenCount(v)} закрытых вопросов. Открытые ответы оцениваются вручную.')}
 <div class="test-review-list">${v.questions.map((q,i)=>{const a=testAnswer(q,p),isOpen=q.type==='open',correctNow=!isOpen&&testAnswerCorrect(q,a);return `<article class="card test-review-item"><div class="test-review-header"><span>ВОПРОС ${i+1} · ${esc(q.block)}</span><strong class="${isOpen?'review-manual':correctNow?'review-good':'review-bad'}">${isOpen?'Ручная проверка':correctNow?'Верно':'Ошибка'}</strong></div><h3>${esc(q.question)}</h3>${isOpen?`<p class="test-review-answer"><b>Ваш ответ:</b> ${esc(a||'—')}</p><div class="test-rubric"><b>Критерии для проверяющего:</b> ${esc(q.explanation)}</div>`:`<div class="test-review-options">${q.options.map((opt,j)=>{const selected=q.type==='multi'?Array.isArray(a)&&a.includes(j):a===j;const right=q.correct.includes(j);return `<p class="${right?'is-right':selected?'is-wrong':''}"><b>${'ABCD'[j]}</b> ${esc(opt)}${right?' · ✓ Правильно':selected?' · ваш выбор':''}</p>`}).join('')}</div><p class="test-source">${esc(q.source)}</p>`}</article>`}).join('')}</div><div class="test-actions"><button class="button secondary" data-nav="quiz/${v.id}">${icon('back')} К результатам</button></div>`}
function controlCaseLinks(caseId){const groups=D.controlCriteria;if(!groups)return '';const criteria=[...groups.core,...groups.diagnostic].filter(c=>c.caseIds.includes(caseId));return criteria.length?`<section class="section-card"><h2>Критерии для разбора</h2><div class="control-backlinks">${criteria.map(c=>button(esc((c.code?c.code+' · ':'')+c.title),'control/'+c.id,'secondary small','shield')).join('')}</div></section>`:''}
function rolloutVideo(id,title,description){
 const src='media/lessons/7/'+id;
 const version='?v='+encodeURIComponent(trainerVersion);
 return `<details class="rollout-demo">
  <summary>${esc(title)}</summary>
  <p>${esc(description)}</p>
  <div class="video-player-wrap"><video controls playsinline preload="none" poster="${src}.jpg${version}" aria-label="${esc(title)}">
   <source src="${src}.mp4${version}" type="video/mp4">
   <track kind="captions" src="${src}.vtt${version}" srclang="ru" label="Русский">
  </video></div>
 </details>`;
}
function renderOfficeRollout(){
 return `${button('К разделу контроля','control','secondary small','back')}
 ${heading('УРОК 7 · ДЛЯ РОПА','Локальное внедрение стандартов в офисе','Организуйте приём обращений и задайте ритм проверок на этапе запуска.')}
 <section class="section-card">
  <h2>Перед запуском</h2>
  <ol>
   <li>Назначьте владельца входа на каждую смену. При совмещении ролей укажите, кто и в какое время принимает и распределяет обращения.</li>
   <li>Назначьте подмену на обед, встречу и отпуск. До ухода сотрудника передайте незавершённые обращения и договорённости конкретному коллеге.</li>
   <li>Распределите каналы: телефонию, почту, заявки сайта и чат. Первичную сортировку почты поручите дежурному; РОП проверяет, что очередь разобрана.</li>
  </ol>
  <p>Пример из урока: скользящий график обедов позволяет сохранить дежурного на линии в течение дня.</p>
 </section>
 <section class="section-card">
  <h2>Ежедневно</h2>
  <ul>
   <li><strong>Телефон и чат.</strong> В начале смены разберите пропущенные звонки и сообщения за нерабочее время. Днём следите за очередью в панели телефонии и кабинете чата.</li>
   <li><strong>Почта и заявки с сайта.</strong> Дежурный разбирает почту и вкладку «Входящие события» в АРМ Диспетчера. РОП проверяет, что у поступивших заявок есть результат обработки: приняты к работе или обоснованно отклонены.</li>
  </ul>
  <p>Фрагменты записи урока Анастасии Водяковой. Данные в рабочих таблицах скрыты.</p>
  ${rolloutVideo('missed-calls','Как проверить пропущенные звонки','Сверьте пропущенные звонки с попытками обратного контакта и найдите обращения, которые ещё требуют действий.')}
  ${rolloutVideo('website-requests','Как проверить обработку заявок с сайта','Сопоставьте «Входящие события» с отчётом «Взаимодействия без основания» и проверьте итог по конкретной заявке.')}
  <div class="document-actions">${button('Сроки и первый отклик','control/k1','secondary small','shield')}${button('Проверка принятия обращения','control/handoff-acceptance','secondary small','shield')}${button('Разобрать заявку с тренером','trainer/lesson7-unlinked-website-request','secondary small','graduation')}</div>
 </section>
 <section class="section-card">
  <h2>Регулярно</h2>
  <ul>
   <li><strong>Очередь и карточки.</strong> Просматривайте «Задачи моего подразделения» и отчёты по просроченным взаимодействиям и Интересам. На старте берите выборку карточек для разбора с командой.</li>
   <li><strong>Файл контролёра.</strong> В первые два месяца урок предлагает проверять замечания несколько раз в неделю, затем — раз в неделю. Ставьте личный фильтр по своему офису, чтобы сохранить общий вид файла для коллег.</li>
   <li><strong>Показатели офиса.</strong> Перед сравнением динамики проверьте, что команда ведёт записи в ЕИС единообразно. Разберите с сотрудниками, где процесс или инструмент мешает корректному учёту.</li>
  </ul>
  ${rolloutVideo('call-link','Как проверить привязку звонка в ЕИС','Найдите запись во вкладке «Звонки» и проверьте, к какому Лиду, Интересу или клиенту она привязана.')}
  <div class="document-actions">${button('Критерии проверки карточек','control/diagnostics','secondary small','shield')}${button('Проверка исправлений','control/k5','secondary small','shield')}</div>
 </section>`;
}
function renderControl(){
 const groups=D.controlCriteria;
 const card=c=>`<article class="control-criterion card" id="control-${c.id}"><span class="${c.code?'control-code':'tag teal'}">${esc(c.code||c.area)}</span><h3>${esc(c.title)}</h3><p class="control-description">${esc(c.description)}</p><h4>Что проверить</h4><ul>${c.checks.map(t=>`<li>${esc(t)}</li>`).join('')}</ul><div class="control-linked-cases"><h4>Разобрать на примере</h4>${c.caseIds.map(id=>{const example=D.cases.find(x=>x.id===id);return `<button data-nav="case/${example.id}"><span>${esc(example.title)}</span>${icon('arrow')}</button>`}).join('')}</div><details class="control-sources"><summary>Правила и основания</summary>${ruleLinks(c.ruleIds)}</details></article>`;
 return `${heading('РУКОВОДИТЕЛЯМ И КОНТРОЛЁРАМ','Контроль и диагностика продаж','Находите отклонения, разбирайте причины и проверяйте исправления.')}
 <nav class="section-navigation" aria-label="Направления контроля">${button('Основные критерии К1–К5','control/core')}${button('Диагностические критерии','control/diagnostics')}${role==='manager'?button('Локальное внедрение','control/rollout'):''}</nav>
 <div class="control-lead"><strong>От факта — к причине и понятному действию.</strong><p>К1–К5 помогают оценить качество работы. Дополнительная диагностика показывает, где нарушены сроки, передача, квалификация или история продажи. Для каждого критерия есть рабочие примеры и ссылки на нужные правила.</p></div>
 <div class="control-process">${[['01','Вход','Событие и первый отклик'],['02','Маршрут','Лид и принятие исполнителем'],['03','Продажа','Интерес и следующий шаг'],['04','Контроль','Проверка и исправление']].map(([n,title,body])=>`<div class="process-stage"><span class="n">ШАГ ${n}</span><strong>${title}</strong><p>${body}</p></div>`).join('')}</div>
 <div class="control-role-grid"><section class="card"><h2>Контролёр</h2><p>Сопоставляет записи с доказательствами, фиксирует конкретное расхождение и передаёт результат РОПу. Перепроверяет устранение замечания.</p></section><section class="card"><h2>РОП и владелец объекта</h2><p>РОП разбирает причину и организует исправление: определяет ответственного и срок. Владелец исправляет записи и продолжает работу с клиентом.</p></section></div>
 <section class="control-section" id="control-core"><div class="section-title"><div><h2>Основные критерии К1–К5</h2><p>Первый отклик, следующий шаг, результат общения, достоверность карточки и устранение замечаний.</p></div>${button('Критерии в уроке 1','sources/lessons/1/20','secondary small','book')}</div><div class="control-criteria-grid">${groups.core.map(card).join('')}</div></section>
 <section class="control-section" id="control-diagnostics"><div class="section-title"><div><h2>Диагностические критерии</h2><p>Дополнительные проверки по ситуации: от поступления запроса до завершения и возврата к работе.</p></div></div><div class="control-criteria-grid">${groups.diagnostic.map(card).join('')}</div></section>
 <div class="control-workflow card"><h2>Как довести проверку до результата</h2><ol><li>Подтвердите факт по истории и исходной коммуникации.</li><li>Сопоставьте его с правилом и опишите конкретное расхождение.</li><li>Определите ответственного за исправление и срок.</li><li>Перепроверьте результат и сохраните факт устранения.</li></ol>${ruleLinks(['control-2-371','controller'])}</div>`;
}

function renderSources(expandLessons=false){return `${heading('МАТЕРИАЛЫ','Документы','Стандарты, памятки и учебные материалы.')}<div class="sources-list">${fullStandards.map(s=>`<div class="sources-item"><span class="source-number">${s.id}</span><span class="source-body"><strong>Стандарт №${s.id}. ${esc(s.title)}</strong><small>Редакция от ${s.edition}</small></span><div class="document-actions">${button('Читать стандарт','standard/'+s.id,'primary','book')}<a class="button secondary small" href="${s.source}" download>Скачать оригинал ${icon('external')}</a></div></div>`).join('')}</div><section class="section-card"><h2>Памятки</h2><div class="document-actions">${[1,2,3,4,5,6].map(id=>button('Памятка №'+id,'memo/'+id,'secondary','clipboard')).join('')}</div><div class="standard-source-actions">${LU.downloadMemos()}</div></section>${MU.renderLessons(expandLessons)}<div class="sources-list"><div class="sources-item"><span class="source-number">К</span><span class="source-body"><strong>Учебные кейсы участников пилота</strong></span><a href="${D.caseSource}" target="_blank" rel="noopener noreferrer">Открыть ${icon('external')}</a></div></div>`}

function searchMatches(q){const z=q.trim().toLowerCase();if(!z)return[];const a=D.workQuestions.filter(q=>workQuestionSearch(q).toLocaleLowerCase('ru-RU').includes(z)).map(q=>({type:'Рабочий вопрос',title:q.title,desc:q.group,nav:'practice/cases/question/'+q.id}));a.push(...(D.practiceTopics||[]).filter(t=>normalizeSearch(t.title+' '+t.description).includes(normalizeSearch(z))).map(t=>({type:'Тема практики',title:t.title,desc:t.description,nav:'practice/cases/topic/'+t.id})));a.push(...MU.search(z));fullStandards.filter(s=>`${s.id} ${s.title} ${s.subtitle} ${(s.tags||[]).join(' ')} ${(s.finalDocument?[]:s.steps||[]).join(' ')}`.toLowerCase().includes(z)).forEach(s=>a.push({type:'Стандарт',title:`№${s.id} · ${s.title}`,desc:s.subtitle,nav:`standard/${s.id}`}));D.glossary.filter(g=>`${g.term} ${g.desc}`.toLowerCase().includes(z)).forEach(g=>a.push({type:'Термин',title:g.term,desc:g.desc,nav:`glossary/${g.id}`}));D.cases.filter(c=>caseVisible(c)&&`${c.title} ${c.question} ${c.tag} ${caseTrainingLabel(c)}`.toLowerCase().includes(z)).forEach(c=>a.push({type:'Кейс',title:c.title,desc:c.tag,nav:`case/${c.id}`}));D.scenarios.filter(s=>`${s.title} ${s.desc} ${s.tags}`.toLowerCase().includes(z)).forEach(s=>a.push({type:'Сценарий',title:s.title,desc:s.desc,nav:`scenario/${s.id}`}));videos.filter(v=>`${v.title} ${v.description} ${v.category||''}`.toLowerCase().includes(z)).forEach(v=>a.push({type:'Видеокейс',title:v.title,desc:v.description,nav:`video/${v.id}`}));L.memos.filter(m=>`${m.title} ${m.summary} ${m.sections.map(s=>s.items.join(' ')).join(' ')}`.toLowerCase().includes(z)).forEach(m=>a.push({type:'Памятка',title:`№${m.standard} · ${m.title}`,desc:'Редакция 2',nav:`memo/${m.standard}`}));const quick=quickSearchResults(q),ids=new Set(quick.map(r=>r.nav.slice(7)));return [...quick,...a.filter(r=>r.type!=='Кейс'||!ids.has(r.nav.slice(5)))].slice(0,30)}
function searchResultsHtml(q){const list=searchMatches(q);return !q.trim()?`<div class="search-empty" style="padding:30px">${icon('search')}<h3>Начните вводить запрос</h3><p>Например: «дубль», «первый отклик», «Интерес» или «передача».</p></div>`:list.length?`<div class="search-results">${list.map(r=>`<button class="search-result" data-nav="${r.nav}"><div class="result-type">${esc(r.type)}</div><div><strong>${esc(r.title)}</strong><p>${esc(r.desc)}</p></div>${icon('chevron')}</button>`).join('')}</div>`:`<div class="search-empty"><h3>Совпадений нет</h3><p>Попробуйте другое слово.</p><button class="button secondary" data-feedback="question">Не нашёл ответа</button></div>`}
function renderSearchPage(){return `${heading('ЕДИНЫЙ ПОИСК','Поиск по порталу','Поиск по стандартам, глоссарию, памяткам, ситуациям и кейсам.')}<div class="filter-bar"><label class="search-field">${icon('search')}<input id="full-search" value="${esc(state.search)}" placeholder="Введите слово или ситуацию..." autocomplete="off" autofocus /></label></div><div id="full-results">${searchResultsHtml(state.search)}</div>`}
function renderNotFound(){return `${heading('НЕ НАЙДЕНО','Такой страницы пока нет')}<div class="search-empty"><h3>Попробуйте перейти на главную</h3>${button('На главную','home','primary','house')}</div>`}
function updateProgress(){const list=study.route(role),count=list.filter(m=>study.status(m,role).complete).length,total=list.length;$('#learning-progress').textContent=`${count}/${total}`;$('#learning-progress').setAttribute('aria-label',`Пройдено тем: ${count} из ${total}`);$('#standards-count').textContent=String(D.standards.length)}

function parseRoute(){try{return canonicalRoute(decodeURIComponent(location.hash.slice(1)||'home'))}catch{return 'not-found'}}
function renderTrainer(){const source=window.PORTAL_TRAINER_PREVIEW?`srcdoc="${esc(window.PORTAL_TRAINER_PREVIEW)}"`:`src="trainer/index.html?embedded=1&amp;role=${encodeURIComponent(role)}&amp;v=${encodeURIComponent(trainerVersion)}"`;return `${heading('ОБУЧЕНИЕ ПО СТАНДАРТАМ СМБ','Тренер по стандартам','Разберитесь в смысле правил и обсудите рабочую ситуацию для своей роли.')}<iframe id="trainer-frame" class="trainer-frame" title="Говорящий тренер по стандартам продаж СМБ" ${source} allow="autoplay"></iframe>`}
window.addEventListener('message',event=>{
 const frame=$('#trainer-frame');
 if(!frame||event.source!==frame.contentWindow||event.origin!==location.origin)return;
 const data=event.data;
 if(data?.type==='rarus-trainer:ready'){frame.contentWindow.postMessage({type:'rarus-portal:role',role},location.origin==='null'?'*':location.origin);const topic=parseRoute().split('/')[1];if(topic)frame.contentWindow.postMessage({type:'rarus-portal:case',caseId:topic},location.origin==='null'?'*':location.origin);}
 if(data?.type==='rarus-trainer:height'&&Number.isFinite(data.height))frame.style.height=Math.min(2200,Math.max(640,data.height))+'px';
 if(data?.type==='rarus-trainer:role'&&Object.hasOwn(roleProfiles,data.role)&&role!==data.role){const select=$('#role-select');select.value=data.role;select.dispatchEvent(new Event('change',{bubbles:true}))}
});
const titles={reference:'Справочник',answer:'Быстрый ответ',home:'Главная',study:'Моё обучение',catalog:'Стандарты',standard:'Стандарт',memo:'Памятка',scenarios:'Что мне делать?',scenario:'Сценарий',practice:'Практика',trainer:'Тренер',visuals:'Схемы',quiz:'Проверь себя',memos:'Памятки',lesson:'Урок',case:'Учебный кейс',video:'Видеокейс',glossary:'Глоссарий',control:'Руководителю',sources:'Документы',search:'Поиск'};
let lastStudyRoute='';
function render(){
 const previousTrainer=$('#trainer-frame');if(previousTrainer)previousTrainer.contentWindow.postMessage({type:'rarus-portal:stop'},location.origin==='null'?'*':location.origin);
 const route=parseRoute(),parts=route.split('/');if(location.hash.slice(1)!==route)history.replaceState(null,'','#'+route);
 state.page=parts[0];const arg=parts[1];if(state.page==='catalog'&&arg&&/^\d+(?:-\d+)*$/.test(arg)&&route!==lastStudyRoute){state.catalogFilter='all';state.catalogSearch=''}if(route!==lastStudyRoute){SU.afterNavigation(route);lastStudyRoute=route}else study.visit(route,role);let html;
 switch(parts[0]){
 case 'home':html=renderHome();break;
 case 'study':html=arg==='assessment'?renderAssessments():arg?SU.renderPage(arg,parts[2],parts[3]):SU.renderHome();break;
 case 'reference':html=arg==='eis-tools'?renderEisTools():renderReference();break;
 case 'answer':html=renderAnswer(arg);break;
 case 'catalog':html=renderCatalog();break;
 case 'standard':html=renderDetail(arg,parts[2]);break;
 case 'memo':html=LU.renderMemo(arg);break;
 case 'memos':html=LU.renderMemos();break;
 case 'visuals':html=LU.renderVisuals();break;
 case 'quiz':html=renderQuiz(arg,parts[2]);break;
  case 'scenario':html=practiceNavigation('cases')+renderScenario(arg);break;
 case 'practice':html=renderPractice(arg,parts[2],parts[3]);break;
 case 'trainer':html=renderTrainer();break;
  case 'case':html=practiceNavigation('cases')+renderCase(arg);break;
 case 'video':html=practiceNavigation('videos')+renderVideo(arg);break;
 case 'glossary':html=renderGlossary(arg);break;
 case 'control':html=arg==='rollout'&&role==='manager'?renderOfficeRollout():renderControl();break;
 case 'sources':html=arg==='lessons'&&parts[2]?MU.renderLesson(parts[2],parts[3]):renderSources(arg==='lessons');break;
 case 'search':html=renderSearchPage();break;
 default:html=renderNotFound();
 }
 const savedKey=state.page==='case'?'case/'+arg:state.page==='memo'?'memo/'+arg:null;
 if(savedKey)html='<div class="study-save-toolbar">'+SU.savedButton(savedKey)+'</div>'+html;
 if(state.page==='quiz'&&arg&&testVariant(arg))html='<div class="test-warning">Прежний учебный тест · редакция 1. При расхождениях применяйте действующий текст стандарта. '+button('Проверки по действующим правилам','study/assessment','secondary small','book')+'</div>'+html;
 if(['reference','glossary','visuals','memos','memo'].includes(state.page))html=referenceNavigation()+html;
 if(['study','trainer','quiz'].includes(state.page)||route.startsWith('sources/lessons'))html=learningNavigation()+html;
 if(['answer','case','practice','standard'].includes(state.page))html+=contentContext();
 updateNavigation();
 $('#view').innerHTML=SU.courseContext(route)+html;if(state.page==='sources'&&arg==='lessons'&&!parts[2])requestAnimationFrame(()=>$('#lesson-documents')?.scrollIntoView({block:'start'}));
 if(state.page==='sources'&&arg==='lessons'&&parts[3])requestAnimationFrame(()=>{const title=$('#lesson-slide-title');title?.focus({preventScroll:true});$('#lesson-reader')?.scrollIntoView({block:'start'})});
 $('#breadcrumb').textContent=titles[state.page]||'Портал';
 $$('.side-link,.top-learning').forEach(link=>{const active=link.dataset.nav===parentRoute(route);link.classList.toggle('active',active);if(active)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current')});
 if(state.page==='catalog')fillCatalog();LU.afterRender(state.page);
 if(state.page==='catalog'&&arg&&/^\d+(?:-\d+)*$/.test(arg)){const selected=arg.split('-').map(Number).filter(id=>id>=1&&id<=D.standards.length),targets=selected.map(id=>document.querySelector('[data-standard="'+id+'"]')).filter(Boolean);requestAnimationFrame(()=>{targets.forEach(card=>card.classList.add('catalog-highlight'));targets[0]?.scrollIntoView({block:'center',behavior:'instant'})})}
 if(state.page==='practice'&&arg==='videos'){fillVideos();connectVideo()}
 if(state.page==='video'||route==='reference/eis-tools')connectVideo();updateProgress();
 if(['standard','memo'].includes(state.page)&&parts[2]==='text'&&parts[3])requestAnimationFrame(()=>{const target=document.getElementById(parts[3]);if(target){target.classList.add('practice-rule-target');target.scrollIntoView({block:'start',behavior:'instant'})}});
 if(state.page==='control'&&arg)requestAnimationFrame(()=>{const target=document.getElementById('control-'+arg);if(target){target.classList.add('control-focused');target.scrollIntoView({block:'start',behavior:'instant'})}});
 if(state.page==='visuals'&&arg)requestAnimationFrame(()=>document.getElementById(arg)?.scrollIntoView({block:'start',behavior:'instant'}));
 document.title=`${titles[state.page]||'Портал'} — Стандарты продаж СМБ · 1С-Рарус`;
}
function navigate(to){to=canonicalRoute(to);if(to==='search'){openSearch();return}closeSearch();$('#sidebar').classList.remove('open');if(parseRoute()===to){render();window.scrollTo({top:0,behavior:'smooth'})}else location.hash='#'+to}
function toast(s){const old=$('.toast');if(old)old.remove();const e=document.createElement('div');e.className='toast';e.innerHTML=icon('checkcircle')+`<span>${esc(s)}</span>`;document.body.appendChild(e);setTimeout(()=>e.remove(),2700)}
function openSearch(){modalTrigger=document.activeElement;const root=$('#overlay-root');root.innerHTML=`<div class="modal-shade" id="modal-shade"><div class="search-modal" role="dialog" aria-modal="true" aria-label="Поиск по порталу"><div class="modal-top">${icon('search')}<input id="modal-search" placeholder="Найти стандарт, термин или кейс..." autocomplete="off" /><button id="modal-close">ESC</button></div><div class="modal-results" id="modal-results">${searchResultsHtml('')}</div></div></div>`;$('#modal-search').focus()}
function closeSearch(){const x=$('#overlay-root');if(x)x.innerHTML='';if(modalTrigger){(modalTrigger.isConnected?modalTrigger:$('.top-search'))?.focus({preventScroll:true});modalTrigger=null}}
document.addEventListener('click',e=>{const topic=e.target.closest('[data-manifest-topic]');if(topic){openManifestMaterials(topic.dataset.manifestTopic);return}const feedback=e.target.closest('[data-feedback]');if(feedback){e.preventDefault();openFeedback(feedback.dataset.feedback);return}if(e.target.closest('[data-feedback-download]')){downloadFeedback();return}if(SU.handleClick(e))return;if(e.target.closest('[data-case-reset]')){state.caseSearch='';state.caseFilter='all';render();$('#case-search')?.focus();return}const selected=e.target.closest('[data-video-select]');if(selected){const video=videos.find(v=>v.id===selected.dataset.videoSelect);if(video){inlineVideoOverride=null;selectedVideoId=video.id;setInlineVideo(video)}return}if(LU.handleClick(e))return;const vf=e.target.closest('[data-video-category]');if(vf){videoCategory=vf.dataset.videoCategory;fillVideos();return}if(e.target.closest('[data-video-reset]')){videoSearch='';videoCategory='all';render();return}const nav=e.target.closest('[data-nav]');if(nav){e.preventDefault();navigate(nav.dataset.nav);return}const filter=e.target.closest('[data-filter]');if(filter){state.catalogFilter=filter.dataset.filter;fillCatalog();return}const cf=e.target.closest('[data-case-filter]');if(cf){state.caseFilter=cf.dataset.caseFilter;render();return}const learn=e.target.closest('[data-learn]');if(learn){const id=learn.dataset.learn;learned[id]=!learned[id];store.set('learned',learned);toast(learned[id]?'Стандарт отмечен изученным':'Отметка снята');render();return}const fav=e.target.closest('[data-favorite]');if(fav){const id=fav.dataset.favorite;favorites[id]=!favorites[id];if(MU.standard(+id)&&study.snapshot().bookmarks.includes('standard/'+id)!==favorites[id])study.toggleBookmark('standard/'+id);store.set('favorites',favorites);toast(favorites[id]?'Добавлено в избранное':'Удалено из избранного');render();return}
const next=e.target.closest('[data-scenario-next]');if(next){state.scenarioPath.push(next.dataset.scenarioNext);render();return}if(e.target.closest('[data-scenario-back]')){state.scenarioPath.pop();render();return}if(e.target.closest('[data-scenario-restart]')){state.scenarioPath=[];state.scenarioId=null;render();return}
const ca=e.target.closest('[data-case-answer]');if(ca){const id=parseRoute().split('/')[1];if(state.caseAnswers[id]===undefined){state.caseAnswers[id]=+ca.dataset.caseAnswer;study.recordCase(id,state.caseAnswers[id],role);render()}return}const cr=e.target.closest('[data-case-retry]');if(cr){delete state.caseAnswers[cr.dataset.caseRetry];render();return}
const choice=e.target.closest('[data-test-choice]');if(choice){const id=choice.dataset.testVariant,v=testVariant(id),p=testProgress(id),q=v.questions[testUi.index],idx=testAnswerKey(q),n=+choice.dataset.testChoice;if(!p.submitted){if(q.type==='multi'){const a=new Set(Array.isArray(p.answers[idx])?p.answers[idx]:[]);if(a.has(n))a.delete(n);else a.add(n);p.answers[idx]=[...a].sort()}else p.answers[idx]=n;saveTestProgress(id,p);render()}return}
const jump=e.target.closest('[data-test-jump]');if(jump){testUi.index=+jump.dataset.testJump;render();return}
if(e.target.closest('[data-test-prev]')){testUi.index=Math.max(0,testUi.index-1);render();return}
if(e.target.closest('[data-test-next]')){testUi.index=Math.min(testVariant(testUi.variant).questions.length-1,testUi.index+1);render();return}
const fin=e.target.closest('[data-test-finish]');if(fin){const id=fin.dataset.testFinish,v=testVariant(id),p=testProgress(id);if(testCount(v,p)===v.questions.length&&!p.submitted){p.submitted=true;p.submittedAt=new Date().toISOString();saveTestProgress(id,p);navigate('quiz/'+id)}return}
const repeat=e.target.closest('[data-test-repeat]');if(repeat){const id=repeat.dataset.testRepeat;saveTestProgress(id,{answers:{},submitted:false});testUi.index=0;testUi.variant=id;render();return}

if(e.target.closest('#modal-close')||e.target.id==='modal-shade'){closeSearch();return}if(e.target.closest('#mobile-menu')){$('#sidebar').classList.toggle('open');return}});
document.addEventListener('submit',e=>{if(e.target.id==='feedback-form'){feedbackSubmit(e);return}if(e.target.id!=='drive-player-form')return;e.preventDefault();const input=$('#drive-video-link'),error=$('#drive-link-error'),parsed=parseDriveLink(input.value.trim());if(!parsed){input.setAttribute('aria-invalid','true');error.hidden=false;error.textContent='Нужна ссылка на отдельное видео Google Drive, а не на папку. Откройте ролик в Drive и скопируйте его ссылку.';input.focus();return}input.removeAttribute('aria-invalid');error.hidden=true;error.textContent='';inlineVideoOverride={id:'link-preview',title:'Видео по вашей ссылке',description:'',provider:'google-drive',standards:[],...parsed};setInlineVideo(inlineVideoOverride)});
document.addEventListener('change',e=>{if(e.target.id==='feedback-type'){clearPreparedFeedback();return}if(e.target.id==='study-import'){SU.handleChange(e);return}if(e.target.id==='role-select'){role=Object.hasOwn(roleProfiles,e.target.value)?e.target.value:'general';$('#role-select').value=role;state.caseFilter=role==='general'?'all':'role';state.caseScopeReturnFilter=state.caseFilter;state.catalogFilter='all';state.caseSearch='';state.catalogSearch='';store.set('role',role);updateProgress();updateNavigation();toast(role==='general'?'Общее: все материалы и кейсы':'Роль: '+publicRole[role]);const frame=$('#trainer-frame');if(frame){frame.contentWindow.postMessage({type:'rarus-portal:role',role},location.origin==='null'?'*':location.origin)}else render();return}const c=e.target.closest('[data-check-std]');if(c){const id=c.dataset.checkStd,index=c.dataset.checkIndex;checks[id]??={};checks[id][index]=c.checked;store.set('checks',checks);const s=std(id);$('#check-progress').textContent=`Отмечено ${Object.values(checks[id]).filter(Boolean).length} из ${s.checklist.length}`;return}});
document.addEventListener('input',e=>{if(e.target.id==='feedback-message'){clearPreparedFeedback();return}if(e.target.id==='case-search'){state.caseSearch=e.target.value;fillCases();return}if(LU.handleInput(e))return;if(e.target.id==='video-search'){videoSearch=e.target.value;fillVideos();return}if(e.target.id==='test-free-answer'){const id=e.target.dataset.testOpen,p=testProgress(id),v=testVariant(id),total=v.questions.length;if(!p.submitted){p.answers[testAnswerKey(v.questions[testUi.index])]=e.target.value;saveTestProgress(id,p);const count=testCount(v,p);const e2=$('.test-topline span:last-child');if(e2)e2.textContent=`Заполнено ${count} / ${total}`;const bar=$('.quiz-progress>div');if(bar)bar.style.width=`${count/total*100}%`;const btn=$(`[data-test-finish="${id}"]`);if(btn)btn.disabled=count!==total;const status=$('.test-submit p');if(status)status.textContent=testCompletionText(count,total)}}if(e.target.id==='catalog-search'){state.catalogSearch=e.target.value;fillCatalog()}if(e.target.id==='glossary-search'){state.search=e.target.value;fillGlossary()}if(e.target.id==='full-search'){state.search=e.target.value;$('#full-results').innerHTML=searchResultsHtml(state.search)}if(e.target.id==='modal-search'){$('#modal-results').innerHTML=searchResultsHtml(e.target.value)}});
document.addEventListener('keydown',e=>{if(e.key==='Tab'&&$('.search-modal')){const items=$$('button,input,select,textarea,a[href]',$('.search-modal')).filter(x=>!x.disabled&&x.getClientRects().length),first=items[0],last=items.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus()}}if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openSearch()}if(e.key==='Escape'){closeSearch();$('#sidebar').classList.remove('open')}});
window.addEventListener('hashchange',()=>{if(parseRoute().split('/')[0]!=='scenario'){state.scenarioId=null;state.scenarioPath=[]}render();window.scrollTo({top:0,behavior:'instant'})});
render();
})();
