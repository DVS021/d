window.PORTAL_LESSON_VIDEOS = [
  {
    "id": "lesson-4-interest-check",
    "title": "Как проверить ведение Интереса",
    "description": "Что показывает, что сделка под управлением: действующий ответственный, результат контакта и следующий шаг.",
    "category": "Фрагменты урока 4",
    "standards": [
      5
    ],
    "src": "media/videos/lesson-4-interest-check.mp4",
    "duration": 58.04,
    "poster": "media/videos/lesson-4-interest-check-poster.jpg",
    "lesson": "4",
    "takeaways": [
      "При создании Интереса и в ходе работы проверяйте его управляемость и качество ведения в ЕИС.",
      "Если нарушение обнаружено в ходе контроля, РОП не позднее следующего рабочего дня определяет действие или решение, исполнителя и срок."
    ],
    "caseIds": [
      "interest-lesson4-owner-left"
    ]
  },
  {
    "id": "lesson-4-invoice-stage",
    "title": "Счёт выставлен. Это 90%, 100% или «Закрыт»?",
    "description": "Как различить ожидание оплаты, исполнение договора и положительное завершение Интереса.",
    "category": "Фрагменты урока 4",
    "standards": [
      5
    ],
    "src": "media/videos/lesson-4-invoice-stage.mp4",
    "duration": 65.5,
    "poster": "media/videos/lesson-4-invoice-stage-poster.jpg",
    "lesson": "4",
    "takeaways": [
      "90% — условия согласованы, документы подготовлены или направлены, зафиксированы ожидаемая дата оплаты и следующий шаг.",
      "100% — выполнены условия начала исполнения конкретной сделки или исполнение уже началось. Для итога «Закрыт» нужны достигнутый коммерческий результат и завершение работы и применимых обязательств."
    ],
    "caseIds": [
      "invoice-agreed-not-paid",
      "paid-but-interest-not-finished"
    ]
  },
  {
    "id": "lesson-4-expected-revenue",
    "title": "Как указать ожидаемую выручку на 40% и 60%",
    "description": "Что зафиксировать, пока оценка ещё готовится, и когда нужна числовая сумма по актуальному КП.",
    "category": "Фрагменты урока 4",
    "standards": [
      5
    ],
    "src": "media/videos/lesson-4-expected-revenue.mp4",
    "duration": 77.78,
    "poster": "media/videos/lesson-4-expected-revenue-poster.jpg",
    "lesson": "4",
    "takeaways": [
      "На 40% внесите обоснованную оценку. Если для расчёта не хватает данных, зафиксируйте причину, действие для получения суммы и срок.",
      "На 60% и выше обязательна обоснованная числовая сумма по актуальному предложению."
    ],
    "caseIds": [
      "revenue-versus-quote"
    ]
  }
];

(() => {
 'use strict';
 const catalog = window.PORTAL_VIDEOS;
 const cases = window.PORTAL_DATA.cases;
 for (const video of window.PORTAL_LESSON_VIDEOS) {
  // Branch Pages serves the source catalog. The build already includes these entries.
  if (!catalog.some(entry => entry.id === video.id)) catalog.push(video);
  for (const id of video.caseIds) {
   const entry = cases.find(item => item.id === id);
   entry.videoIds = [...(entry.videoIds || []), video.id];
  }
 }
})();
