import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
const context={window:{}};
for(const name of ['data','materials'])vm.runInNewContext(await readFile(new URL('../assets/'+name+'.js',import.meta.url),'utf8'),context);
const d=context.window.PORTAL_DATA,m=context.window.PORTAL_MATERIALS;
const cases=d.cases.filter(c=>String(c.training?.lesson)==='4');
const ruleText=c=>c.ruleIds.map(id=>{const r=d.practiceRules[id];return m.standards.find(s=>s.id===r.standard).blocks.find(b=>b.id===r.block).text;}).join(' ');

test('lesson 4 has three distinct exercises linked to their original situation, review and full standard 5',()=>{
 const doc=m.standards.find(s=>s.id===5),lesson=m.lessons.find(l=>l.id==='4');
 assert.equal(doc.source,'documents/standard-5-v2.docx');assert.match(doc.edition,/25\.09\.2026/);
 assert.equal(lesson.slides.length,22);assert.equal(cases.length,3);
 for(const c of cases){
  const t=c.training,situation=lesson.slides.find(s=>s.number===t.slide),review=lesson.slides.find(s=>s.number===t.reviewSlide);
  assert.ok(situation&&review);assert.match(situation.paragraphs.join(' '),new RegExp('КЕЙС '+t.caseNumber));assert.match(review.paragraphs.join(' '),new RegExp('КЕЙС '+t.caseNumber));
  assert.ok(c.choices[c.correct]&&c.why&&c.next&&c.steps.length&&c.clarify.length&&c.mistake);
  assert.ok(c.ruleIds.every(id=>{const r=d.practiceRules[id];return r.kind==='standard'&&r.standard===5&&doc.blocks.some(b=>b.id===r.block)}));
  assert.ok(d.practiceTopics.find(t=>t.id==='interests').caseIds.includes(c.id));
  assert.ok(d.workQuestions.some(q=>q.caseIds.includes(c.id)));
 }
 const collection=d.practiceCollections.find(c=>c.id==='interest-lesson-4');assert.equal(collection.lesson,'4');assert.deepEqual([...collection.caseIds],Array.from(cases,c=>c.id));
});

test('interest exercises distinguish lost ownership, one actual call and a documented pause',()=>{
 const owner=cases.find(c=>c.id==='interest-lesson4-owner-left');
 assert.match(owner.question,/185 000/);assert.match(owner.choices[owner.correct],/РОП назначает действующего владельца/);
 assert.match(ruleText(owner),/Наличие триггера не означает автоматическую потерю/);
 assert.match(ruleText(owner),/Смена ответственного.*не является итоговым состоянием/s);
 const call=cases.find(c=>c.id==='interest-lesson4-one-call-two-interests');
 assert.match(call.choices[call.correct],/звонок один раз/);assert.match(call.steps.join(' '),/30 минут/);
 assert.match(ruleText(call),/Один фактический контакт регистрируется однократно/);
 assert.match(call.next,/3 и 4 декабря/);
 const pause=cases.find(c=>c.id==='interest-lesson4-agreed-pause');
 assert.match(pause.question,/19 дней/);assert.match(pause.choices[pause.correct],/Сохранить 60% и сумму, если КП актуально/);
 assert.match(ruleText(pause),/более 14 календарных дней.*согласованная причина паузы, дата возврата и соответствующий следующий шаг/);
 assert.match(pause.next,/1 марта/);
});

test('existing interest cases reference the relevant lesson slides without duplicating practice cases',()=>{
 const linked=d.cases.filter(c=>c.lessonRefs?.some(r=>r.lesson==='4'));assert.equal(linked.length,8);
 assert.equal(new Set(d.cases.map(c=>c.id)).size,d.cases.length);
 for(const c of linked)for(const r of c.lessonRefs){assert.ok(r.label);assert.ok(m.lessons.find(l=>l.id===r.lesson)?.slides.some(s=>s.number===r.slide));}
 assert.equal(d.standards.length,19);
 assert.match(d.standards.find(s=>s.id===14).title,/^Циклические продажи:/);
});
