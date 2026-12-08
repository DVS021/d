(() => {
'use strict';
const M=window.PORTAL_MATERIALS;
let H;
const standard=id=>M.standards.find(s=>s.id===+id);
const escape=value=>H.esc(value);
const blockText=b=>b.text||(b.rows||[]).flatMap(row=>row.flatMap(c=>c.blocks.map(blockText))).join(' ');
function sourceLink(source,label){return `<a class="button secondary small" href="${escape(source)}" download>${escape(label)} ${H.icon('external')}</a>`}
function renderBlock(b){
 const id=b.id?` id="${b.id}"`:'';
 const marker=b.marker?`<span class="source-marker" aria-hidden="true">${escape(b.marker)}</span>`:'';
 if(b.type==='table')return `<div class="source-table-wrap"${id} role="region" aria-label="Таблица стандарта" tabindex="0"><table class="source-table"><tbody>${b.rows.map((row,i)=>`<tr>${row.map(c=>`<${i===0?'th scope="col"':'td'} colspan="${c.span}">${c.blocks.map(renderBlock).join('')}</${i===0?'th':'td'}>`).join('')}</tr>`).join('')}</tbody></table></div>`;
 if(b.type==='image')return `<figure class="source-diagram"${id}><a href="${escape(b.src)}" target="_blank" rel="noopener"><img src="${escape(b.src)}" alt="${escape(b.alt)}" loading="lazy"><span>Открыть схему крупнее ${H.icon('external')}</span></a></figure>`;
 if(b.type==='title')return `<p class="source-document-title"${id}>${escape(b.text)}</p>`;
 if(b.type==='heading'){const level=Math.min(4,Math.max(2,b.level));return `<h${level}${id}>${marker}${escape(b.text)}</h${level}>`}
 return `<p${id} class="${b.marker?'source-list-item':''}"${b.marker?` style="--list-indent:${Math.min(b.indent,5)}"`:''}>${marker}<span>${escape(b.text)}</span></p>`;
}
function renderStandardText(id){
 const doc=standard(id);if(!doc)return '';
 const headings=doc.blocks.filter(b=>b.type==='heading');
 return `<div class="learning-source-bar final-source-bar"><span>${H.icon('checkcircle')} ${escape(doc.edition)}</span>${sourceLink(doc.source,'Скачать оригинал')}</div>${doc.id===1?'<p class="note-panel">Порядок проверки ведения Интереса и действующие сроки приведены в <a href="#standard/5/text/std-5-block-086">Стандарте №5</a>.</p>':''}<div class="source-reader"><aside class="source-toc"><details${window.matchMedia('(min-width:1100px)').matches?' open':''}><summary>Оглавление документа</summary><nav aria-label="Оглавление стандарта №${doc.id}">${headings.map(b=>`<button class="source-toc-item source-depth-${b.level}" data-nav="standard/${doc.id}/text/${b.id}">${escape(b.text)}</button>`).join('')}</nav></details></aside><article class="source-document card" aria-label="Полный текст стандарта №${doc.id}">${doc.blocks.map(renderBlock).join('')}</article></div>`;
}


function renderLessonVideos(lessonId){
 const {validVideo,durationLabel}=window.PORTAL_VIDEO_UTILS;
 const clips=(window.PORTAL_VIDEOS||[]).filter(video=>video.lesson===lessonId&&video.src&&validVideo(video));
 if(!clips.length)return '';
 const rows=clips.map(clip=>{
  const duration=durationLabel(clip.duration);
  const title=escape(clip.title);
  const details=H.button('Разбор и связанные кейсы','video/'+clip.id,'secondary small','');
  return `<details class="learning-documents lesson-clip" name="lesson-clips">
   <summary>${H.icon('video')} ${title}${duration?` · ${duration}`:''}</summary>
   <p>${escape(clip.description)}</p>
   <div class="video-player-wrap">
    <video controls playsinline preload="none" aria-label="${title}" src="${escape(clip.src)}"${clip.poster?` poster="${escape(clip.poster)}"`:''}>
     ${clip.captions?`<track kind="captions" src="${escape(clip.captions)}" srclang="ru" label="Русские субтитры" default>`:''}
     Ваш браузер не поддерживает воспроизведение видео.
    </video>
   </div>
   <div class="document-actions lesson-reader-actions">${details}</div>
  </details>`;
 }).join('');
 return `<section class="section-card" aria-label="Фрагменты записи урока"><h2>Фрагменты записи урока</h2>${rows}</section>`;
}
function pauseClosedLessonClip(event){
 if(event.target.matches('.lesson-clip:not([open])'))event.target.querySelector('video').pause();
}
function lessonTitle(lesson){
 return escape(lesson.label||'Урок '+lesson.id)+'. '+escape(lesson.title);
}
function renderLessons(expanded=false){
 const rows=M.lessons.filter(lesson=>lesson.listed!==false).map(lesson=>`<div class="sources-item">
  <span class="source-number">${lesson.id.split('-')[0]}</span>
  <span class="source-body"><strong>${lessonTitle(lesson)}</strong><small>${escape(lesson.subtitle)}</small></span>
  <div class="document-actions">${H.button('Открыть урок','sources/lessons/'+lesson.id,'primary small','book')}${sourceLink(lesson.source,'Скачать презентацию')}</div>
 </div>`).join('');
 return `<details class="learning-documents section-card" id="lesson-documents"${expanded?' open':''}><summary>Учебные презентации</summary><div class="sources-list">${rows}</div></details>`;
}

const lessonPractice={
 '1':{
  goal:'Довести первый контакт до понятного для клиента следующего шага.',
  steps:[
   'Сверьте запрос и контекст. Если клиент уже обращался, поднимите историю и уточните только то, чего в ней не хватает.',
   'Дайте ответ по существу. Если вопрос должен принять коллега, передайте ему запрос, детали и обещанный срок.',
   'Сообщите клиенту, что произойдёт дальше и когда. Зафиксируйте договорённость там, где её увидит следующий сотрудник.',
  ],
  situation:'На заявку ответили за три минуты: «Ваш запрос передан». На следующий день клиент звонит снова. Что было нужно сделать при первом обращении?',
  answer:'Зафиксировать, о чём просил клиент, проверить, кто принял запрос, и сообщить клиенту срок следующего контакта. По записи должно быть понятно, кто продолжает работу и что уже обещано.',
  practice:['practice/cases/topic/incoming','Разобрать первое обращение'],
 },
 '2':{
  goal:'Передать входящее обращение так, чтобы клиенту не пришлось повторять запрос, а исполнитель принял работу.',
  steps:[
   'Найдите клиента и проверьте, ведётся ли уже тот же предмет продажи. Повторный контакт по действующей продаже добавьте в существующий объект.',
   'Передайте запрос, важные детали, срок клиента и договорённости по подходящему маршруту.',
   'Получите подтверждение от конкретного исполнителя и зафиксируйте его. При задержке продолжайте контроль и обратитесь к руководителю.',
  ],
  situation:'Клиенту нужен расчёт по 1С:УАТ для парка из 60 автомобилей к пятнице. Вы направили письмо в профильную группу, но ответа нет. Что записать в ЕИС и как продолжить?',
  answer:'Укажите предмет запроса, размер парка, срок расчёта и то, что уже обещали клиенту. Пока исполнитель не подтвердил принятие, отразите фактический статус, выясните, кто возьмёт запрос, и сохраните подтверждение в истории.',
  practice:['trainer/#handoff','Пройти сквозной кейс передачи'],
 },
 '3-advanced':{
  goal:'Принять обоснованное решение по Лиду и оставить в ЕИС понятную историю.',
  steps:[
   'Изучите обращение и историю клиента. Проверьте, не ведётся ли уже тот же предмет продажи.',
   'Уточните потребность, самостоятельный предмет продажи и следующий шаг с клиентом. Если сведений не хватает, запланируйте уточнение и зафиксируйте его срок.',
   'Зафиксируйте решение и основание. При положительной квалификации оформите Интерес по подтверждённому предмету. При отклонении укажите причину, подтверждённую фактами.',
  ],
  situation:'Клиент просит автоматизировать склад. Пока неясно, какие процессы и склады входят в задачу. Следующий разговор не согласован. Что делать с Лидом?',
  answer:'Продолжить квалификацию: назначить уточнение, собрать недостающие данные и договориться о следующем действии. Общий интерес клиента к теме сам по себе не даёт основания для положительного решения.',
  practice:['case/duplicate-found-during-qualification','Разобрать дубль при квалификации'],
 },
 '4':{
  goal:'После контакта обновить Интерес так, чтобы из карточки было понятно состояние сделки и дальнейшее действие.',
  steps:[
   'Запишите результат разговора: что изменилось по предмету сделки и о чём договорились с клиентом.',
   'Сопоставьте факты со стадией и прогнозом. Проверьте, остались ли актуальны состав предложения, сумма и срок.',
   'Зафиксируйте следующий шаг с ответственным и сроком. При согласованной паузе сохраните причину и дату возврата к работе.',
  ],
  situation:'Клиент отложил покупку до следующего квартала и согласился обсудить её снова в начале месяца. В ЕИС всё ещё стоит прогноз закрытия на эту неделю. Что изменить?',
  answer:'Запишите причину и срок паузы, актуализируйте прогноз по фактам и поставьте задачу связаться с клиентом в согласованный срок. Сохраните у сделки понятный следующий шаг.',
  practice:['practice/cases/topic/interests','Разобрать кейсы по Интересу'],
 },
 '5':{
  goal:'Запланировать исходящий контакт и оставить в ЕИС результат, по которому коллега сможет продолжить работу.',
  steps:[
   'До контакта выберите, где вести работу: действующий Лид или Интерес по тому же предмету, самостоятельное Взаимодействие или документ «Телемаркетинг» для участников кампании.',
   'Запланируйте контакт в ЕИС до выполнения. Укажите клиента или участника, цель, дату и исполнителя.',
   'После контакта запишите результат или исход попытки. Если работа продолжается, укажите, что сделать, к какому сроку и кто отвечает.',
  ],
  situation:'Участник обзвона согласился прийти на вебинар по 1С:Документообороту и ждёт ссылку. У него уже открыт Интерес по ИТС. Где зафиксировать договорённость?',
  answer:'Зафиксируйте согласие в результате по участнику в «Телемаркетинге» и назначьте отправку ссылки с датой и исполнителем. Интерес по ИТС относится к другому предмету. Согласие на вебинар само по себе не даёт основания для нового Лида.',
  practice:['practice/cases/topic/outbound-lesson5','Разобрать три ситуации обзвона'],
 },
 '6':{
  goal:'Подтвердить отклонение фактами и проверить, исправлена ли его причина.',
  steps:[
   'Выберите критерий и сопоставьте карточку, записи контактов и задачи с тем, что требуется по стандарту.',
   'Зафиксируйте объект, доказательство и конкретное расхождение. Если мешает техническое ограничение ЕИС, уточните, где ещё можно подтвердить действие.',
   'Передайте замечание ответственному и при повторной проверке убедитесь, что исправлено само расхождение.',
  ],
  situation:'В карточке пусто поле «Следующий шаг». Менеджер говорит, что договорённость записана в истории взаимодействия. Достаточно ли пустого поля для вывода?',
  answer:'Откройте взаимодействие и проверьте, что именно договорились сделать, кем и к какому сроку. Зафиксируйте отдельно отсутствие доказательств, проблему оформления или подтверждённое техограничение в зависимости от того, что нашли.',
  practice:['control','Открыть критерии контроля'],
 },
};

function renderLessonPractice(lesson, back){
 const guide=lessonPractice[lesson.id];
 const [destination,label]=guide.practice;
 const action=destination.startsWith('trainer/')
  ? `<a class="button primary small" href="${destination}">${escape(label)}</a>`
  : H.button(label,destination,'primary small','puzzle');
 const firstSlide='sources/lessons/'+lesson.id+'/'+lesson.slides[0].number;
 return `${back}${H.heading('УЧЕБНЫЕ МАТЕРИАЛЫ',lessonTitle(lesson),escape(guide.goal))}
 ${renderLessonVideos(lesson.id)}
 <section class="section-card lesson-practice" aria-labelledby="lesson-actions-title">
  <h2 id="lesson-actions-title">Что делать в работе</h2>
  <ol>${guide.steps.map(step=>`<li>${escape(step)}</li>`).join('')}</ol>
 </section>
 <section class="section-card lesson-practice" aria-labelledby="lesson-situation-title">
  <h2 id="lesson-situation-title">Проверьте себя на ситуации</h2>
  <p>${escape(guide.situation)}</p>
  <details class="learning-documents"><summary>Посмотреть разбор</summary><p>${escape(guide.answer)}</p></details>
  <div class="document-actions lesson-reader-actions">${action}</div>
 </section>
 <section class="section-card">
  <h2>Материалы урока</h2>
  <div class="document-actions">
   ${sourceLink(lesson.source,'Скачать презентацию')}
   ${lesson.pdf?sourceLink(lesson.pdf,'Скачать PDF'):''}
   ${H.button('Текст слайдов',firstSlide,'secondary small','book')}
  </div>
 </section>`;
}

function renderLesson(id, slideNumber){
 // Links to the original lesson 3 slides still use the original deck.
 const lesson=M.lessons.find(item=>item.id===(id==='3'&&!slideNumber?'3-advanced':id));
 const back='<a class="back-link" href="#sources/lessons">'+H.icon('back')+' Все уроки</a>';
 if(!lesson)return back+H.heading('УЧЕБНЫЕ МАТЕРИАЛЫ','Урок не найден','Выберите урок в списке учебных презентаций.');
 if(!slideNumber&&lessonPractice[lesson.id])return renderLessonPractice(lesson,back);
 const slides=lesson.slides;
 const activeIndex=Math.max(0,slides.findIndex(slide=>slide.number===Number(slideNumber)));
 const slide=slides[activeIndex];
 const route='sources/lessons/'+lesson.id+'/';
 const step=(index,label)=>slides[index]
  ? `<a class="button secondary small" href="#${route}${slides[index].number}">${label}</a>`
  : `<button class="button secondary small" disabled>${label}</button>`;
 const outline=slides.map(item=>`<li><a href="#${route}${item.number}"${item===slide?' aria-current="step"':''}><span>${item.number}.</span> ${escape(item.title)}</a></li>`).join('');
 const text=slide.paragraphs.filter(value=>value!==String(slide.number)&&value.trim()!==slide.title.trim());
 const practice=lesson.id==='4'?H.button('Практика по Интересу','practice/cases/topic/interests','primary small','puzzle'):'';
 const pdf=lesson.pdf?`<a class="button secondary small" href="${escape(lesson.pdf)}#page=${slide.number}" target="_blank" rel="noopener">Открыть слайд в PDF ${H.icon('external')}</a>`:'';
 return `${back} <a class="back-link" href="#sources/lessons/${lesson.id}">К практическому разбору</a>${H.heading('УЧЕБНЫЕ МАТЕРИАЛЫ',lessonTitle(lesson),escape(lesson.subtitle))}
 <section class="section-card lesson-reader" id="lesson-reader" aria-label="Просмотр урока">
  <div class="lesson-toolbar">
   <nav class="lesson-pagination" aria-label="Перелистывание слайдов">
    ${step(activeIndex-1,'← Назад')}<span>Слайд ${activeIndex+1} из ${slides.length}</span>${step(activeIndex+1,'Далее →')}
   </nav>
   <details class="lesson-outline"><summary>Оглавление урока</summary><ol>${outline}</ol></details>
  </div>
  <article class="lesson-slide" aria-labelledby="lesson-slide-title">
   <h2 id="lesson-slide-title" tabindex="-1">${escape(slide.title)}</h2>
   ${text.map(paragraph=>`<p>${escape(paragraph)}</p>`).join('')}
  </article>
  <div class="document-actions lesson-reader-actions">${practice}${pdf}${sourceLink(lesson.source,'Скачать презентацию')}${lesson.pdf?sourceLink(lesson.pdf,'Скачать PDF'):''}</div>
 </section>${renderLessonVideos(lesson.id)}`;
}

function search(query){
 const q=query.toLocaleLowerCase('ru-RU'),results=[];
 for(const doc of M.standards){let heading=doc.title,count=0;for(const b of doc.blocks){if(b.type==='heading')heading=b.text;const text=blockText(b);if(text.toLocaleLowerCase('ru-RU').includes(q)&&count<3){results.push({type:'Полный стандарт · ред. 2',title:`№${doc.id} · ${heading}`,desc:text.slice(0,180),nav:`standard/${doc.id}/text/${b.id}`});count++}}}
 for(const lesson of (M.lessons||[M.lesson]).filter(l=>l.listed!==false))if((lesson.title+' '+lesson.subtitle+' урок '+lesson.id+' тиражирование').toLocaleLowerCase('ru-RU').includes(q))results.push({type:'Презентация · урок '+lesson.id.split('-')[0],title:lesson.title,desc:lesson.subtitle,nav:'sources/lessons/'+lesson.id});
 return results;
}
window.PORTAL_MATERIALS_UI={init:helpers=>{H=helpers;document.addEventListener('toggle',pauseClosedLessonClip,true)},standard,renderStandardText,renderLessons,renderLesson,search};
})();
