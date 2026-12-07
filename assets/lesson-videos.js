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
    "title": "Оплата ещё не поступила. Выбирать 90% или 100%?",
    "description": "Вопрос второй группы урока 4. Как условия предоплаты и постоплаты влияют на стадию Интереса.",
    "category": "Фрагменты урока 4",
    "standards": [
      5
    ],
    "src": "media/videos/lesson-4-invoice-stage.mp4",
    "duration": 43.9,
    "poster": "media/videos/lesson-4-invoice-stage-poster.jpg",
    "lesson": "4",
    "takeaways": [
      "90% — условия согласованы, документы подготовлены или направлены, а обязательная для начала исполнения предоплата ещё не поступила.",
      "100% — выполнены условия начала исполнения или исполнение уже началось. При постоплате это возможно до поступления денег.",
      "Для итога «Закрыт» нужны достигнутый коммерческий результат и завершение работы и применимых обязательств."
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
  },
  {
    "id": "lesson-4-initial-interest-stage",
    "title": "Какую стадию выбрать после квалификации Лида?",
    "description": "Вопрос второй группы урока 4. Что выбрать, если после квалификации уже понятно, на каком этапе находится сделка.",
    "category": "Фрагменты урока 4",
    "standards": [
      5
    ],
    "src": "media/videos/lesson-4-initial-interest-stage.mp4",
    "duration": 65.0,
    "poster": "media/videos/lesson-4-initial-interest-stage-poster.jpg",
    "lesson": "4",
    "takeaways": [
      "При квалификации выберите стадию Интереса по фактическим договорённостям с клиентом.",
      "Зафиксируйте договорённости и приложите подтверждающие документы по выбранной стадии."
    ],
    "caseIds": [
      "interest-without-lead",
      "stage"
    ]
  },
  {
    "id": "lesson-4-interest-handoff",
    "title": "Как подтвердить приём Интереса или взаимодействия?",
    "description": "Вопрос второй группы урока 4. Как договориться о приёме и где заканчивается ответственность передающего сотрудника.",
    "category": "Фрагменты урока 4",
    "standards": [
      5
    ],
    "src": "media/videos/lesson-4-interest-handoff.mp4",
    "duration": 263.9,
    "poster": "media/videos/lesson-4-interest-handoff-poster.jpg",
    "lesson": "4",
    "takeaways": [
      "По тому же предмету продажи продолжайте работу в существующем Интересе. В зависимости от ситуации передайте Интерес или назначьте взаимодействие к активной карточке.",
      "Используйте согласованный канал для подтверждения. Передающий сотрудник убеждается, что запрос приняли. Дальнейшую коммуникацию с клиентом ведёт принимающая сторона."
    ],
    "caseIds": [
      "dispatcher-acceptance-versus-response"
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
