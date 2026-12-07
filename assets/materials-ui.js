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
 const videos=(window.PORTAL_VIDEOS||[]).filter(video=>video.lesson===lessonId);
 if(!videos.length)return '';
 return `<section class="section-card"><h3>Фрагменты записи</h3><div class="document-actions">${videos.map(video=>H.button(escape(video.title),'video/'+video.id,'secondary small','video')).join('')}</div></section>`;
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

function renderLesson(id, slideNumber){
 // Links to the original lesson 3 slides still use the original deck.
 const lesson=M.lessons.find(item=>item.id===(id==='3'&&!slideNumber?'3-advanced':id));
 const back='<a class="back-link" href="#sources/lessons">'+H.icon('back')+' Все уроки</a>';
 if(!lesson)return back+H.heading('УЧЕБНЫЕ МАТЕРИАЛЫ','Урок не найден','Выберите урок в списке учебных презентаций.');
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
 return `${back}${H.heading('УЧЕБНЫЕ МАТЕРИАЛЫ',lessonTitle(lesson),escape(lesson.subtitle))}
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
window.PORTAL_MATERIALS_UI={init:helpers=>{H=helpers},standard,renderStandardText,renderLessons,renderLesson,search};
})();
