const handoffStages = [
  {
    title: 'Диспетчер · подтвердите передачу',
    scene: 'Клиент: «Нам нужна автоматизация склада. Я уже звонил и жду, кто со мной свяжется». Вы отправили карточку Анне Петровой, но подтверждения пока нет.',
    question: 'Что вы сделаете с обращением?',
    choices: [
      {
        label: 'Уточню принятие у Анны и зафиксирую ответ. При задержке обращусь к руководителю.',
        result: 'Анна подтверждает, что приняла обращение. В карточке можно зафиксировать её имя и подтверждение.',
        review: 'Видно, кто принял обращение. Если ответа нет, диспетчер продолжает контроль и при задержке обращается к руководителю.',
      },
      {
        label: 'Отмечу передачу завершённой: карточка уже отправлена Анне.',
        gap: true,
        result: 'Подтверждения нет. Анна узнаёт об обращении только после повторного звонка клиента.',
        review: 'Отправка карточки оставила обращение без подтверждённого исполнителя. Проверьте принятие у получателя и зафиксируйте ответ.',
      },
    ],
  },
  {
    title: 'Сотрудник ОП · договоритесь о следующем шаге',
    scene: 'Клиент: «Да, речь про склад. До завтра нужно понять, с чего мы можем начать».',
    question: 'Как вы продолжите разговор?',
    choices: [
      {
        label: 'Сверю запрос по карточке и согласую короткий звонок завтра в 10:00. Зафиксирую договорённость.',
        result: 'Клиент подтверждает время и знает, зачем будет звонок. В истории есть договорённость.',
        review: 'Сотрудник использовал переданный контекст и зафиксировал конкретный следующий шаг, согласованный с клиентом.',
      },
      {
        label: 'Попрошу описать задачу с начала и скажу, что коллеги свяжутся позже.',
        gap: true,
        result: 'Клиент повторяет запрос и по-прежнему не знает, когда ждать следующего контакта.',
        review: 'Клиенту пришлось повторить контекст. Сверьте задачу по карточке и договоритесь о конкретном следующем контакте.',
      },
    ],
  },
  {
    title: 'Контролёр · проверьте историю',
    scene: 'В истории видны отправка карточки и запись о разговоре с клиентом.',
    question: 'По каким признакам вы проверите передачу и следующий шаг?',
    choices: [
      {
        label: 'Проверю подтверждение от конкретного исполнителя и договорённость с клиентом. Зафиксирую пробелы.',
        result: 'В проверке отражены подтверждённые действия и то, чего не хватило.',
        review: 'Контролёр проверил подтверждение принятия и запись о следующем шаге, затем зафиксировал результат проверки.',
      },
      {
        label: 'Достаточно отметки «передано» и самого факта звонка.',
        gap: true,
        result: 'Проверка пропускает вопрос о том, кто принял обращение и о чём договорились с клиентом.',
        review: 'Записи об отправке и звонке сами по себе не подтверждают принятие и согласованный следующий шаг. Проверьте содержание истории.',
      },
    ],
  },
];

export function initHandoff(panel) {
  const scene = panel.querySelector('.handoff-scene');
  const card = panel.querySelector('.handoff-card');
  const review = panel.querySelector('.handoff-review');
  const findings = review.querySelector('.handoff-findings');
  const path = [...panel.querySelectorAll('.handoff-path li')];
  const received = scene.querySelector('.handoff-received');
  const feedback = scene.querySelector('.handoff-feedback');
  const clipboard = review.querySelector('.handoff-copy textarea');
  const copyStatus = review.querySelector('[role="status"]');
  const answers = [];

  function updatePath(current) {
    path.forEach((item, index) => {
      const answer = answers[index];
      item.classList.toggle('has-gap', Boolean(answer?.gap));
      if (current === index) item.setAttribute('aria-current', 'step');
      else item.removeAttribute('aria-current');
      item.querySelector('small').textContent = answer
        ? (answer.gap ? 'Есть пробел' : 'Шаг выполнен')
        : (current === index ? 'Текущий шаг' : 'Впереди');
    });
  }

  function cardText() {
    const data = new FormData(card);
    return [
      ['Запрос клиента', 'request'],
      ['Исполнитель и статус принятия', 'owner'],
      ['Следующий шаг и срок', 'next'],
    ].map(([label, key]) => label + ': ' + data.get(key).trim()).join('\n');
  }

  function showStage(index, focus = true) {
    const stage = handoffStages[index];
    const previous = answers[index - 1];
    const heading = scene.querySelector('h3');
    const choices = scene.querySelector('.handoff-choices');
    scene.hidden = false;
    card.hidden = true;
    review.hidden = true;
    heading.textContent = stage.title;
    feedback.hidden = !previous;
    feedback.textContent = previous?.result ?? '';
    received.hidden = index === 0;
    received.open = index === 1;
    received.querySelector('p').textContent = index === 0 ? '' : cardText();
    scene.querySelector('blockquote').textContent = stage.scene;
    scene.querySelector('.handoff-question').textContent = stage.question;
    choices.replaceChildren();
    for (const choice of stage.choices) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = choice.label;
      button.addEventListener('click', () => {
        answers[index] = choice;
        if (index === 0) {
          scene.hidden = true;
          card.hidden = false;
          card.querySelector('p').textContent = choice.result +
            ' Запишите факты, которые коллега сможет проверить, и согласованный или запланированный срок.';
          updatePath(index);
          card.querySelector('h3').focus();
        } else if (index === handoffStages.length - 1) {
          showReview();
        } else {
          showStage(index + 1);
        }
      });
      choices.append(button);
    }
    updatePath(index);
    if (focus) heading.focus();
  }

  function showReview() {
    scene.hidden = true;
    review.hidden = false;
    updatePath();
    const gaps = answers.filter(answer => answer.gap).length;
    review.querySelector('.handoff-outcome').textContent = gaps
      ? 'На карте отмечены шаги, которые стоит переиграть. Откройте их, чтобы увидеть последствия решений.'
      : 'По вашим решениям у обращения есть подтверждённый исполнитель, а у клиента — согласованный следующий контакт.';
    findings.replaceChildren();
    answers.forEach((answer, index) => {
      const detail = document.createElement('details');
      const title = document.createElement('summary');
      const consequence = document.createElement('p');
      const explanation = document.createElement('p');
      const retry = document.createElement('button');
      title.textContent = handoffStages[index].title;
      consequence.textContent = answer.result;
      explanation.textContent = answer.review;
      retry.type = 'button';
      retry.textContent = 'Переиграть с этого шага';
      retry.addEventListener('click', () => {
        answers.length = index;
        showStage(index);
      });
      detail.open = Boolean(answer.gap);
      detail.append(title, consequence, explanation, retry);
      findings.append(detail);
    });
    clipboard.value = cardText();
    copyStatus.textContent = '';
    review.querySelector('h3').focus();
  }

  card.addEventListener('submit', event => {
    event.preventDefault();
    for (const field of card.querySelectorAll('textarea')) {
      if (!field.value.trim()) {
        field.setCustomValidity('Заполните это поле.');
        field.reportValidity();
        return;
      }
    }
    showStage(1);
  });

  card.addEventListener('input', event => event.target.setCustomValidity(''));
  review.querySelector('.handoff-copy button').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(clipboard.value);
      copyStatus.textContent = 'Карточка скопирована.';
    } catch {
      clipboard.focus();
      clipboard.select();
      copyStatus.textContent = 'Текст выделен. Скопируйте его с клавиатуры.';
    }
  });
  review.querySelector('.handoff-reset').addEventListener('click', () => {
    answers.length = 0;
    card.reset();
    showStage(0);
  });

  showStage(0, false);
}
