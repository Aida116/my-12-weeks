# Screens Specification: MY 12 WEEKS

## Entities

<!-- DO NOT CHANGE: screen type definitions -->
```typescript
type ScreenType = 'list' | 'card' | 'form' | 'status' | 'summary';
type Priority = 'mvp' | 'v2';

interface Action {
  name: string;
  navigatesTo?: string;  // screen_id
  submits?: string;      // entity name
}

interface Screen {
  id: string;
  name: string;
  type: ScreenType | string;
  route: string;            // "/path" for tier 2+
  roles: string[];          // role_ids from 02-users-spec
  priority: Priority;
  componentsHint: string[];
  dataReads: string[];      // "entity.field"
  dataWrites: string[];
  actions: Action[];
  emptyState: string;
  fromScreens: string[];
  toScreens: string[];
}
```

Примечание урока 04: тип «статус» не используется как отдельный экран — статусы живут внутри экранов как состояния («вечер закрыт», «неделя подтверждена», «финиш отмечен»). Ошибка, офлайн и ошибка AI — оверлеи-состояния поверх любого экрана, не экраны.

## Screens

### screen: start_welcome
- name: "Начало"
- type: "card"
- route: "/start"
- roles: ["nastya"]
- priority: mvp
- componentsHint: ["PromiseBlock — честное обещание «приблизиться за 12 недель»", "NextStepButton — один следующий шаг", "DeferButton — «начать позже» без вины", "ResumeBlock — продолжить знакомство с того же места"]
- dataReads: ["cycle.status", "onboarding.progress"]
- dataWrites: []
- actions:
  - "выбрать цели" → navigatesTo: "goals_choice"
  - "начать позже" → submits: "onboarding_defer"
- emptyState: "сам экран — пустое состояние приложения: обещание, один шаг, «начать позже»"
- fromScreens: ["(первый запуск)", "(открытие без цикла)", "cycle_summary (пауза — дверь открыта)"]
- toScreens: ["goals_choice"]

### screen: goals_choice
- name: "Цели и сферы"
- type: "list"
- route: "/goals"
- roles: ["nastya"]
- priority: mvp
- componentsHint: ["DirectionGrid — 6 сфер жизни с примерами целей", "GoalInput — своя цель своими словами; рядом — ярлык сферы", "CompanionHint — «до трёх целей, почему три; каждая своим темпом»", "SplitDoubleGoal — двойную цель мягко разбить на две"]
- dataReads: ["direction.frameworks"]
- dataWrites: ["goal.direction", "goal.text"]
- actions:
  - "назвать до трёх целей" → navigatesTo: "onboarding_dialog"
- emptyState: "не бывает — 6 сфер зашиты заранее; одна цель вместо трёх — нормальная раскладка"
- fromScreens: ["start_welcome", "cycle_summary (новый цикл — петля)"]
- toScreens: ["onboarding_dialog"]

### screen: onboarding_dialog
- name: "Знакомство с Компаньоном"
- type: "form"
- route: "/onboarding"
- roles: ["nastya", "companion"]
- priority: mvp
- componentsHint: ["CompanionDialog — вопросы по одному: 2 общих на цикл + по одному на каждую цель + видение", "GoalDraft — каждая цель собирается из ответов её словами", "VisionField — «зачем» одной фразой, можно пропустить", "ProgramPreview — маленькая программа каждой цели: 1–3 действия недели из примеров каркаса", "AdjustControls — убрать / уменьшить / сдвинуть шаг", "TimeEstimate — прикидка «15–30 минут в день на все цели»"]
- dataReads: ["direction.frameworks", "user.answers"]
- dataWrites: ["goal.text", "goal.vision", "program.weekly_actions", "week.plan"]
- actions:
  - "ответить на вопросы по каждой цели" → submits: "goal.text"
  - "подтвердить программы" → navigatesTo: "week_plan"
- emptyState: "не бывает — диалог ведёт Компаньон, пустых полей нет"
- fromScreens: ["goals_choice"]
- toScreens: ["week_plan"]

### screen: today_main
- name: "Моя жизнь сегодня"
- type: "summary"
- route: "/today"
- roles: ["nastya", "companion"]
- priority: mvp
- componentsHint: ["ProgressFirst — сначала сделанное, не долги", "MainActionCard — одно главное действие дня, с подсказкой Компаньона; выбор можно переключить на шаг другой цели", "ActionRow — шаг дня (до трёх, по одному на цель, с ярлыком): сделано / уменьшить / перенести / отказаться", "CompanionDialog — короткая реплика по ситуации", "WeekProgress — движение недели по каждой цели строкой, не только галочки", "EveningClosed — статус «вечер закрыт»"]
- dataReads: ["day.main_action", "day.actions", "day.completed", "week.progress", "week.main_hint", "companion.context"]
- dataWrites: ["action.status", "session.last_visit"]
- actions:
  - "отметить сделанное" → submits: "action.status"
  - "уменьшить / перенести / отказаться" → submits: "action.status"
  - "вся неделя" → navigatesTo: "week_plan"
  - "встреча с собой (воскресенье)" → navigatesTo: "sunday_review"
- emptyState: "день без отметок — главное действие уже на экране; всё закрыто — «вечер закрыт»"
- fromScreens: ["(открытие без пропусков)", "return_screen", "week_plan", "sunday_review"]
- toScreens: ["week_plan", "sunday_review"]

### screen: week_plan
- name: "План недели"
- type: "list"
- route: "/week"
- roles: ["nastya"]
- priority: mvp
- componentsHint: ["DaySectionList — шаги по дням недели из всех программ, с ярлыком цели", "ActionRow — отметка шага", "TrimBadge — «перенесено / уменьшено» нейтрально, без красного"]
- dataReads: ["week.actions", "week.trimmed"]
- dataWrites: ["action.status"]
- actions:
  - "отметить шаг" → submits: "action.status"
  - "к сегодня" → navigatesTo: "today_main"
- emptyState: "не бывает — первая неделя собирается сразу после Знакомства"
- fromScreens: ["onboarding_dialog", "today_main", "sunday_review", "return_screen"]
- toScreens: ["today_main"]

### screen: return_screen
- name: "Возвращение"
- type: "card"
- route: "/return"
- roles: ["nastya", "companion"]
- priority: mvp
- componentsHint: ["WelcomeBlock — «с возвращением», без подсчёта пропущенных дней", "CompanionDialog — записанная реплика: «Хорошо, что ты вернулась. Ничего наверстывать не нужно…»", "OptionalReasonInput — рассказать, что помешало: поле, не требование", "TrimmedPlanPreview — план, подрезанный под оставшиеся дни", "SmallStepCard — один небольшой шаг на сегодня", "ThreePathsChoice — при долгом перерыве: продолжить / новый / пауза"]
- dataReads: ["absence.length", "plan.remaining", "cycle.history", "companion.context"]
- dataWrites: ["plan.trimmed", "return.choice", "return.timestamp"]
- actions:
  - "сделать один небольшой шаг" → navigatesTo: "today_main"
  - "посмотреть пересчитанный план" → navigatesTo: "week_plan"
  - "новый цикл (при перерыве)" → navigatesTo: "goals_choice"
  - "продолжить / пауза / новый" → submits: "return.choice"
- emptyState: "не бывает — история и план есть всегда"
- fromScreens: ["(открытие после пропуска — 1 день)", "(открытие после перерыва — 2+ недели)"]
- toScreens: ["today_main", "week_plan", "goals_choice", "start_welcome (пауза)"]
- note: "единый экран для карточек 3 и 7 — меняется глубина подрезки; отсутствие.length задаёт режим"

### screen: sunday_review
- name: "Встреча с собой"
- type: "form"
- route: "/sunday"
- roles: ["nastya", "companion"]
- priority: mvp
- componentsHint: ["WeekSummary — итоги недели по целям по очереди, без оценки", "QuestionFlow — один вопрос «что получилось?»", "GoalCheck — «все цели ещё твои?»: заменить одну (цикл продолжается) или оставить", "StrategyOffers — 1–2 изменения по одной цели за раз, выбрать одно или ничего", "NextWeekPlanPreview — план следующей недели из шагов всех программ", "ModeSwitcher — 5 минут / 1 минута / пропустить"]
- dataReads: ["week.summary", "week.completed", "companion.context"]
- dataWrites: ["review.answers", "goal.replaced_with", "strategy.changes", "week.plan_next"]
- actions:
  - "ответить / выбрать изменение" → submits: "review.answers"
  - "заменить цель / оставить как есть" → submits: "goal.replaced_with"
  - "подтвердить план" → navigatesTo: "week_plan"
  - "быстрый режим / пропустить" → submits: "review.mode"
- emptyState: "неделя без отметок — честные итоги, предложение вернуться, без оценки"
- fromScreens: ["today_main", "(напоминание воскресенья)"]
- toScreens: ["week_plan"]

### screen: cycle_summary
- name: "Итог 12 недель"
- type: "summary"
- route: "/summary"
- roles: ["nastya", "muzh"]
- priority: mvp
- componentsHint: ["FinishMessage — сообщение о завершении", "ReflectionQuestions — короткая финальная рефлексия", "BeforeAfterCompare — «было → стало» по каждой цели своей строкой + её видение «зачем» из знакомства рядом", "AchievementsList — достижения по целям, незавершённые цели — честно, «можно взять в новый цикл»", "SummaryPageBuilder — страница итога её руками", "ShareButton — поделиться с мужем по желанию", "ThreePathsChoice — новый цикл / пауза / завершение"]
- dataReads: ["cycle.start_point", "cycle.current", "cycle.achievements", "cycle.unfinished", "goal.vision"]
- dataWrites: ["summary.page", "summary.shared", "cycle.next_choice"]
- actions:
  - "собрать страницу итога" → submits: "summary.page"
  - "поделиться" → submits: "summary.shared"
  - "новый цикл" → navigatesTo: "goals_choice"
  - "пауза / завершение" → submits: "cycle.next_choice"
- emptyState: "не бывает — собирается из данных цикла, честно"
- fromScreens: ["(день 85 — сообщение о завершении)", "(открытие после финиша)"]
- toScreens: ["goals_choice (петля)", "start_welcome (пауза — дверь открыта)"]
- note: "муж видит только страницу итога по выбору Насти; приватность — из constraints урока 3"

### screen: my_path
- name: "Мой путь"
- type: "summary"
- route: "/path"
- roles: ["nastya"]
- priority: v2
- componentsHint: ["DynamicsChart — динамика от исходной точки за цикл", "StartPointCompare — движение к цели, не только галочки"]
- dataReads: ["cycle.dynamics", "week.progress_history"]
- dataWrites: []
- actions:
  - "вернуться" → navigatesTo: "today_main"
- emptyState: "первые недели — «путь начался, динамика появится после первой недели»"
- fromScreens: ["today_main"]
- toScreens: ["today_main"]
- note: "в MVP его работу делают блок «движение недели» и итоги Встречи"

### screen: companion_rules
- name: "Правила Компаньона"
- type: "form"
- route: "/rules"
- roles: ["author"]
- priority: v2
- componentsHint: ["RulesList — характер, тон, границы в одном месте", "RuleEditor — точечная правка"]
- dataReads: ["companion.rules"]
- dataWrites: ["companion.rules"]
- actions:
  - "поправить правило / тон" → submits: "companion.rules"
- emptyState: "не бывает — правило Компаньона и голос урока 3 зашиты"
- fromScreens: ["(ноутбук Аиды, еженедельно)"]
- toScreens: ["stuck_map"]
- note: "в MVP правила живут в промпте при сборке — правка кодом"

### screen: stuck_map
- name: "Карта застреваний"
- type: "summary"
- route: "/stuck-map"
- roles: ["author"]
- priority: v2
- componentsHint: ["DropOffMap — шаги с обрывами", "ReturnRateBoard — возвраты: 1–3 / 4–7 / 8–21 дней", "MotionVsCompletion — движение против % выполнения"]
- dataReads: ["analytics.drop_offs", "analytics.return_rate", "analytics.motion"]
- dataWrites: []
- actions:
  - "сопоставить обрывы с правилами" → navigatesTo: "companion_rules"
- emptyState: "нет данных — «обратная связь появится после первых пользователей»"
- fromScreens: ["companion_rules"]
- toScreens: ["companion_rules"]
- note: "аналитика обезличенная, с согласия — требование урока 3, реализация на уроке 5"

### screen: settings
- name: "Настройки"
- type: "form"
- route: "/settings"
- roles: ["nastya"]
- priority: v2
- componentsHint: ["NotificationSettings — время, частота, формат уведомлений", "ProfileForm — обращение"]
- dataReads: ["user.preferences", "user.profile"]
- dataWrites: ["user.preferences", "user.profile"]
- actions:
  - "сохранить" → submits: "user.preferences"
- emptyState: "не бывает — значения по умолчанию"
- fromScreens: ["today_main"]
- toScreens: ["today_main"]
- note: "в MVP — одно напоминание по умолчанию"

## Behavior

### Given: Настя первый раз открыла приложение (воскресенье 21:00)
- When: экран загружается
- Then: обещание «приблизиться за 12 недель», один следующий шаг «выбрать цели», кнопка «начать позже» — без меню
- When: она называет до трёх целей и отвечает Компаньону
- Then: вопросы приходят по одному (2 общих + по одному на цель + видение), цели собираются её словами, программы появляются и подгоняются
- When: она подтверждает программы
- Then: видит план первой недели — «с понедельника» стало конкретным списком

### Given: будний вечер, цикл идёт, без пропусков
- When: Настя открывает приложение
- Then: «Моя жизнь сегодня»: сначала прогресс, одно главное действие, шаги с отметками
- When: она отмечает сделанное и выбирает для несделанного
- Then: уменьшить / перенести / отказаться — перенос не размножает задачу, «отказаться» без красного следа
- When: всё отмечено
- Then: «вечер закрыт», сеанс ~2 минуты, внизу — движение недели

### Given: вторник 22:40, вчера без отметок
- When: Настя открывает приложение
- Then: экран Возвращения: «с возвращением» без цифр пропущенного, без крестов и потерянных серий
- When: Компаньон говорит
- Then: «Хорошо, что ты вернулась. Ничего наверстывать не нужно…» — разговор о причинах по желанию
- When: она смотрит на план
- Then: неделя подрезана под оставшиеся дни, один небольшой шаг на сегодня — долг не копится

### Given: возврат после 2–3 недель
- When: экран Возвращения загружается
- Then: то же «с возвращением», без подсчёта дней; три пути: продолжить (жёсткая подрезка) / новый цикл / пауза
- When: она выбирает продолжить
- Then: план пересчитан под сегодня, один маленький шаг

### Given: воскресенье вечером, устала
- When: Настя входит во «Встречу с собой»
- Then: итоги недели по целям без оценки, вопрос «что получилось?», проверка «все цели ещё твои?» (одну можно заменить — цикл продолжится), 1–2 предложения изменений по одной цели за раз — или быстрый режим за минуту, или пропустить
- When: план подтверждён
- Then: неделя начинается спланированной

### Given: день 85, цикл завершён
- When: Настя открывает итог
- Then: сравнение исходной точки с текущей по каждой цели; достижения, изменения, незавершённые цели — честно; оценка её
- When: она выбирает дальше
- Then: новый цикл → Цели и сферы (петля); пауза → история сохранена; завершение → доступ к итогам без давления

### Given: Настя открыла приложение, а цикла нет
- When: экран загружается
- Then: Начало: один следующий шаг, «начать позже» — легально
- When: она возвращается позже
- Then: продолжение с того же места, ничего не потерялось

### Given: сбой — нет интернета или ошибка
- When: появляется ошибка
- Then: спокойное сообщение: что случилось, что сохранено, что делать
- When: она отмечает шаг офлайн
- Then: отметка сохраняется локально, синхронизируется при появлении сети

## Navigation Map
[start_welcome] → [goals_choice]: on "выбрать цели"
[goals_choice] → [onboarding_dialog]: on "цели названы"
[onboarding_dialog] → [week_plan]: on "программы подтверждены"
[week_plan] → [today_main]: on "к сегодня"
[today_main] → [week_plan]: on "вся неделя"
[today_main] → [sunday_review]: on "встреча с собой (воскресенье)"
[sunday_review] → [week_plan]: on "план подтверждён"
[return_screen] → [today_main]: on "один небольшой шаг"
[return_screen] → [week_plan]: on "пересчитанный план"
[return_screen] → [goals_choice]: on "новый цикл (долгий перерыв)"
[cycle_summary] → [goals_choice]: on "новый цикл (петля)"
[cycle_summary] → [start_welcome]: on "пауза — дверь открыта"
Входы: открытие приложения → start_welcome (нет цикла) / return_screen (пропуск или перерыв) / today_main (обычный день) / cycle_summary (после финиша)

## Shared Screens (multi-role)
- onboarding_dialog, today_main, return_screen, sunday_review, cycle_summary: nastya действует, companion — голос внутри (реплики по правилам урока 3, без рода, на «ты»)
- cycle_summary: nastya — полный вид; muzh — страница итога по её выбору, личное не видно

## Reusable Components (detected)
- "CompanionDialog": used in onboarding_dialog, today_main, return_screen, sunday_review, cycle_summary — короткие реплики Компаньона, один вопрос за раз
- "ActionRow": used in today_main, week_plan — шаг с отметкой и выбором «уменьшить / перенести / отказаться»
- "WeekProgress": used in today_main, sunday_review — движение недели, не только галочки
- "ThreePathsChoice": used in return_screen, cycle_summary — продолжить / новый / пауза (в финале: новый цикл / пауза / завершение)
- "QuestionFlow": used in onboarding_dialog, sunday_review — вопросы Компаньона по одному

## Constraints
<!-- DO NOT CHANGE within Week 1. Updated by lesson 17 based on feedback. -->
- mvp_screens_max: 8 (for_two; 8 MVP + 4 v2 = 12)
- screen_types: restricted to ScreenType enum; тип «статус» — состояния внутри экранов, не экраны
- core_screen: "return_screen" — экран возвращения есть принцип продукта, не функция Компаньона
- main_screen: "today_main" — один главный экран, одно основное действие в момент
- privacy: muzh видит только cycle_summary по выбору nastya; аналитика обезличенная, с согласия
- offline: автосохранение каждой отметки, офлайн-отметки, честные сообщения об ошибках
- navigation: тупиков нет; пауза и завершение — дверь, не тупик
- companion_voice: без рода, на «ты»; реплики — записанные на уроке 3, полный голос — урок 6
