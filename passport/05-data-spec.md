# Data Model: MY 12 WEEKS

## Entities

<!-- DO NOT CHANGE: data type definitions -->
```typescript
type FieldSource = 'user_input' | 'computed' | 'preset';
type FieldType = 'string' | 'number' | 'boolean' | 'date' | 'enum' | 'reference';
type RelationType = 'has_many' | 'belongs_to' | 'has_one';
type BackendLevel = 'localStorage' | 'api_simple' | 'api_full';

interface Field {
  name: string;
  type: FieldType;
  source: FieldSource;
  required: boolean;
  computedFrom?: string;
  presetValues?: string[];
  constraint?: string;
}

interface Entity {
  name: string;
  description: string;
  fields: Field[];
}
```

Примечание урока 05: каждый dataReads/dataWrites экрана из 04-screens-spec.md закрыт полем ниже. Сущности сущностей из контракта урока 04 сохранены поимённо (cycle, goal, program, week, action, return_event, review, summary) + две зашитые (Direction, CompanionRules).

Переработка 05.12 (решение Аиды, вычитано и принято): Goal 1–3 на цикл, Direction — ярлык цели (не выбор цикла), Program по одной на цель, главное действие дня одно на все цели, замена цели — на воскресной Встрече, цикл продолжается.

### entity: Direction
- description: "направление жизни и каркас-примеры шагов — зашито до запуска; ярлык цели"
- fields:
  - name: "name" | type: "string" | source: "preset" | required: true
  - name: "framework" | type: "reference" | source: "preset" | required: true
  - name: "hint" | type: "string" | source: "preset" | required: true
- presetValues (name): ["здоровье и энергия", "личное развитие", "карьера и реализация", "финансы", "отношения", "качество жизни"]
- constraints:
  - "name": "уникально; ровно 6 — список зафиксирован 01.12 (разбор НАБРОСКОВ); «дом/быт» и «для себя» закрывает расширенное описание «качества жизни»; у каждой цели своё направление — до трёх разных в цикле"
  - "framework": "песочница примеров: типовые шаги + короткие версии + типовой главный шаг — материал для программ целей, не готовая программа"

### entity: Cycle
- description: "12-недельный цикл Насти: от знакомства до итога"
- fields:
  - name: "status" | type: "enum" | source: "computed" | computedFrom: "goals.confirmed + programs.confirmed + next_choice"
  - name: "start_date" | type: "date" | source: "computed" | computedFrom: "дата подтверждения программ всех целей"
  - name: "day_number" | type: "number" | source: "computed" | computedFrom: "today − start_date + 1"
  - name: "start_point" | type: "string" | source: "user_input" | required: true
  - name: "finish_point" | type: "string" | source: "user_input"
  - name: "goals_count" | type: "number" | source: "computed" | computedFrom: "число Goal цикла"
  - name: "next_choice" | type: "enum" | source: "user_input"
  - name: "last_action_date" | type: "date" | source: "computed" | computedFrom: "max(action.completed_at) по циклу"
  - name: "absence_days" | type: "number" | source: "computed" | computedFrom: "today − last_action_date"
  - name: "returns_count" | type: "number" | source: "computed" | computedFrom: "число ReturnEvent за цикл — сколько раз Настя вернулась и продолжила"
- presetValues (status): ["no_cycle", "onboarding", "active", "paused", "finished"]
- presetValues (next_choice): ["new_cycle", "pause", "done"]
- constraints:
  - "day_number": "85 → status = finished"
  - "goals_count": "1–3 — лимит фокуса: больше трёх ломает фокус и выгорает мотивация (решение Аиды 05.12)"
  - "absence_days": "внутреннее поле; на экран не выводится (принцип «без подсчёта дней», урок 3)"

### entity: Goal
- description: "цель цикла (1–3), со своим направлением и видением, подтверждённая Настей"
- fields:
  - name: "direction" | type: "reference" | source: "user_input" | required: true
  - name: "answers" | type: "string" | source: "user_input" | required: true
  - name: "vision" | type: "string" | source: "user_input"
  - name: "draft" | type: "string" | source: "computed" | computedFrom: "собирается из ответов её словами"
  - name: "text" | type: "string" | source: "user_input" | required: true
  - name: "confirmed" | type: "boolean" | source: "user_input" | required: true
  - name: "deferred" | type: "boolean" | source: "user_input"
  - name: "replaced_with" | type: "string" | source: "user_input"
  - name: "silent_decision" | type: "enum" | source: "user_input"
  - name: "replacements_count" | type: "number" | source: "computed" | computedFrom: "число замен цели за цикл"
  - name: "progress" | type: "number" | source: "computed" | computedFrom: "сколько вопросов отвечено"
- constraints:
  - "direction": "ярлык цели: одна цель — одна сфера; двойную цель («и тело, и деньги») разбиваем на две цели"
  - "answers": "её словами, не шаблон; собираются в одном разговоре"
  - "vision": "одна фраза «зачем, какой будет картина» — поле, не требование"
  - "deferred": "true → экран «продолжить с того же места» по progress"
  - "replaced_with": "замена — только на воскресной Встрече или через дверь на «Сегодня»; цикл продолжается; отметки недели остаются под старой целью, в сводке плашка помечается «· заменена»; новая цель — с чистого листа, счётчик тишины у неё с нуля; причина — приватно, как reason"
  - "silent_decision": "решение по сигналу «две недели без отметок»: keep / replace / defer — хранится у цели; тихая строка на «Сегодня» под молчащей целью — после сдачи; дверь замены цели на «Сегодня» всегда открыта"
  - "replacements_count": "при частых заменах Компаньон мягко предлагает цель поменьше — не замок"

### entity: Program
- description: "программа цели: примеры каркаса направления + слова Насти; 1–3 действия недели"
- fields:
  - name: "goal_id" | type: "reference" | source: "computed" | required: true | computedFrom: "программа принадлежит своей цели"
  - name: "skeleton" | type: "reference" | source: "preset" | required: true
  - name: "weekly_actions" | type: "string" | source: "user_input" | required: true
  - name: "adjustments" | type: "string" | source: "user_input"
  - name: "time_estimate" | type: "string" | source: "computed" | computedFrom: "сумма шагов дня по всем целям → «15–30 минут»"
  - name: "confirmed" | type: "boolean" | source: "user_input" | required: true
- constraints:
  - "weekly_actions": "1–3 действия; ведущие (что контролирует сама Настя, «X раз в неделю»), не итоговые"
  - "adjustments": "только три операции: убрать / уменьшить / сдвинуть"
  - "confirmed": "true у всех программ → cycle.start_date, план первой недели собирается сразу"

### entity: Week
- description: "неделя цикла: план по дням всех целей, подрезка, подтверждение"
- fields:
  - name: "number" | type: "number" | source: "computed" | required: true
  - name: "plan" | type: "reference" | source: "computed" | computedFrom: "шаги всех программ по дням"
  - name: "trimmed" | type: "boolean" | source: "computed" | computedFrom: "планы всех целей пересчитаны под оставшиеся дни"
  - name: "progress" | type: "string" | source: "computed" | computedFrom: "по каждой цели отдельно: отметки против исходной точки, не % выполнения"
  - name: "main_hint" | type: "reference" | source: "computed" | computedFrom: "с какой цели начать сегодня — подсказка Компаньона"
  - name: "confirmed" | type: "boolean" | source: "user_input"
- constraints:
  - "number": "1–12"
  - "plan": "не бывает пустым — первая неделя собирается сразу после Знакомства"
  - "week_bounds": "неделя: понедельник–воскресенье; сводка встречи и движение недели считаются по только что закончившейся неделе — дни после её конца (включая текущий, если встреча позже воскресенья) в подсчёт не входят"
  - "progress": "день засчитан цели, если в этот день хотя бы один её шаг отмечен выполненным (done или reduced); «не сейчас», «перенести», «отказаться» день не засчитывают; считаются дни, не сумма шагов; цель без засчитанных дней плашки не получает, ноль по всем целям — сводка не показывается, демо-константы не подставляются"
  - "main_hint": "подсказка, не решение; финальный выбор всегда за Настей"

### entity: Action
- description: "шаг дня: единица, с которой взаимодействует Настя; в дне до трёх — по одному на цель"
- fields:
  - name: "text" | type: "string" | source: "preset" | required: true
  - name: "short_version" | type: "string" | source: "preset" | required: true
  - name: "goal_id" | type: "reference" | source: "computed" | computedFrom: "программа шага → цель"
  - name: "is_main" | type: "boolean" | source: "preset" | required: true
  - name: "chosen_main" | type: "boolean" | source: "user_input"
  - name: "day" | type: "date" | source: "computed" | computedFrom: "назначен планом недели"
  - name: "status" | type: "enum" | source: "user_input" | required: true
  - name: "completed_at" | type: "date" | source: "user_input"
  - name: "transfer_count" | type: "number" | source: "computed" | computedFrom: "число переносов шага"
  - name: "badge" | type: "string" | source: "computed" | computedFrom: "нейтральный ярлык по status: «перенесено», «уменьшено»"
- presetValues (status): ["planned", "done", "reduced", "moved", "declined"]
- constraints:
  - "is_main": "главный шаг своей цели — по одному на цель в день"
  - "chosen_main": "главное действие дня — одно на все цели: выбор Насти, по умолчанию week.main_hint"
  - "transfer_count": "при ≥ 2 Компаньон предлагает убрать или уменьшить — перенос не размножает задачу"
  - "badge": "без красного следа; «отказался» — без ярлыка"

### entity: ReturnEvent
- description: "возвращение Насти после пропуска — событие, на котором стоит продукт"
- fields:
  - name: "date" | type: "date" | source: "computed" | required: true
  - name: "absence_days" | type: "number" | source: "computed" | computedFrom: "today − cycle.last_action_date"
  - name: "bucket" | type: "enum" | source: "computed" | computedFrom: "корзина отсутствия — Return Rate"
  - name: "reason" | type: "string" | source: "user_input"
  - name: "choice" | type: "enum" | source: "user_input"
  - name: "small_step_done" | type: "boolean" | source: "user_input"
- presetValues (bucket): ["1_3", "4_7", "8_21", "22_plus"]
- presetValues (choice): ["continue", "new_cycle", "pause"]
- constraints:
  - "reason": "необязательное поле, не требование (урок 4)"
  - "создание": "после первого действия в сутки (не после открытия приложения); пропуск общий на цикл, не «по целям»"
  - "small_step_done": "любой один небольшой шаг любой из целей"
  - "подрезка": "после возвращения план пересчитывается у всех целей разом"
  - "absence_days ≥ 14": "долгий перерыв → три пути"
  - "absence_days": "на экран не выводится"

### entity: Review
- description: "встреча с собой — воскресный ритуал; по трём целям по очереди"
- fields:
  - name: "date" | type: "date" | source: "computed" | required: true
  - name: "questions" | type: "list" | source: "user_input" | required: true
  - name: "notes" | type: "list" | source: "user_input"
  - name: "week_number" | type: "number" | source: "computed" | required: true
  - name: "mode" | type: "enum" | source: "user_input" | required: true
  - name: "week_summary" | type: "string" | source: "computed" | computedFrom: "итоги недели по каждой цели без оценки"
  - name: "strategy_offer" | type: "string" | source: "computed" | computedFrom: "1–2 предложения Компаньона, по одной цели за раз"
  - name: "strategy_choice" | type: "enum" | source: "user_input"
  - name: "next_week_confirmed" | type: "boolean" | source: "user_input"
- presetValues (mode): ["full", "quick", "skipped"]
- presetValues (questions.status): ["answered", "skipped"]
- presetValues (strategy_choice): ["offer_1", "offer_2", "keep"]
- constraints:
  - "questions": "записей от нуля до трёх: короткий режим — вопрос один, «пропустить» — ни одного; у каждой записи: id, текст вопроса, ответ, статус (отвечено / не сейчас)"
  - "notes": "заметки «что изменилось» — свободные строки с датой, без id вопроса; записей от нуля и выше, заголовок и ряд появляются с первой заметкой"
  - "mode": "skipped — без вины, встреча не считается проваленной"
  - "week_summary": "неделя без отметок — итоги всё равно собираются, честно"
  - "замена цели": "живёт здесь — Goal.replaced_with; цикл продолжается, всё сделанное сохраняется"
  - "решение по молчащей цели": "оставить / заменить / отложить — пишется к цели (Goal.silent_decision); сигнала на Встрече нет — блок убран 07.12, тихая строка на «Сегодня» вернётся после сдачи"
  - "финал": "одинаков во всех режимах: тихая строка «План на месте, ничего не сгорело» + кнопка «Вернуться к сегодня»; кнопки «Подтвердить план» на Встрече нет"

### entity: SummaryPage
- description: "итог 12 недель — страница, которую Настя собирает сама"
- fields:
  - name: "reflection" | type: "string" | source: "user_input"
  - name: "achievements" | type: "string" | source: "computed" | computedFrom: "агрегат отметок всех целей — честно, без глянца"
  - name: "unfinished" | type: "string" | source: "computed" | computedFrom: "незавершённые цели цикла"
  - name: "before_after" | type: "string" | source: "computed" | computedFrom: "до трёх линий: по каждой цели против cycle.start_point + Goal.vision рядом («зачем» из знакомства)"
  - name: "page" | type: "string" | source: "user_input" | required: true
  - name: "rating" | type: "string" | source: "user_input" | required: true
  - name: "shared" | type: "boolean" | source: "user_input"
- constraints:
  - "rating": "оценка даёт Настя, не приложение"
  - "shared": "по умолчанию false; true → муж видит только page"

### entity: CompanionRules
- description: "характер, тон и границы Компаньона; в MVP правится кодом, панель Аиды — v2"
- fields:
  - name: "rules" | type: "string" | source: "preset" | required: true
  - name: "tone" | type: "string" | source: "preset" | required: true
  - name: "boundaries" | type: "string" | source: "preset" | required: true
  - name: "no_shame_numbers" | type: "boolean" | source: "preset" | required: true
- presetValues:
  - rules: ["не ругать за пропуски", "не стыдить за невыполненное", "не обесценивать маленькие шаги", "возвращать в движение"]
  - tone: "без рода, обращение на «ты»"
  - boundaries: "не отнимать время семьи; не стать источником вины и выгорания"
- constraints:
  - "no_shame_numbers": "true — пропущенные дни и потерянные серии не показываются никогда"

## Behavior

### Given: цикл активен, Настя отметила первый шаг дня (любой из целей)
- When: отметка сохранена
- Then: action.status = done, completed_at записан; день получает «первое действие» — основа Return Rate

### Given: Знакомство завершено, подтверждены программы 1–3 целей
- When: последняя программа confirmed
- Then: cycle.start_date фиксируется; план первой недели собирается из шагов всех программ

### Given: утро, запланированы шаги трёх целей, Настя ещё не выбирала
- When: собирается экран дня
- Then: главное действие дня = week.main_hint (с какой цели идёт проще); выбор можно сменить в любой момент — за Настей

### Given: Настя открыла приложение, а yesterday был без действий
- When: приложение считает today − last_action_date ≥ 1
- Then: показывается экран Возвращения; после первого действия создаётся ReturnEvent с корзиной; план всех целей подрезается под оставшиеся дни

### Given: воскресная Встреча, Настя заменяет одну из целей
- When: Goal.replaced_with записан
- Then: цикл продолжается без сброса; отметки и опыт сохраняются; новая цель встаёт с чистого листа; replacements_count + 1

### Given: шаг переносится второй раз
- When: transfer_count достигает 2
- Then: Компаньон предлагает убрать или уменьшить; задача не размножается

### Given: воскресенье, за неделю ни одной отметки
- When: Настя входит во «Встречу с собой»
- Then: week_summary собирается честно (0 отметок — состояние, не ошибка), предложение вернуться, без оценки

### Given: у каждого шага дня есть решение
- When: Настя закрывает экран
- Then: статус «вечер закрыт», сеанс завершён (~2 минуты)

### Given: day_number превысил 84
- When: Настя открывает приложение
- Then: cycle.status = finished; Итог собирается из данных цикла; оценка — её

### Given: муж открывает итог
- When: shared = true
- Then: видит только SummaryPage.page; цель, ответы, причины, рефлексия — недоступны

### Given: нет интернета
- When: Настя отмечает шаг
- Then: отметка сохраняется на устройстве; синхронизируется при появлении сети

## Relations
- Cycle has_many Goal via "cycle_id" (1–3)
- Goal belongs_to Direction via "direction" (ярлык цели)
- Goal has_one Program via "goal_id"
- Cycle has_one SummaryPage via "cycle_id"
- Cycle has_many Week via "cycle_id" (1–12)
- Cycle has_many ReturnEvent via "cycle_id"
- Week has_many Action via "week_id"
- Review belongs_to Week via "week_id"
- Action belongs_to Week via "week_id"; belongs_to Goal via "goal_id"; выводится из Program (примеры каркаса направления цели)
- CompanionRules — standalone; читается на каждом экране с голосом Компаньона

## Access Control
- role "nastya": can read/write Goal, Program, Week, Action, ReturnEvent, Review, SummaryPage; can read Direction
- role "companion": can read Cycle.status, Cycle.day_number, Action.status, Action.transfer_count, Week.progress, Week.main_hint, Goal.replacements_count, ReturnEvent.choice, Review.mode — контекст для реплики; write: ничего
- role "muzh": can read SummaryPage.page при shared = true; cannot read Goal, Review.answer, ReturnEvent.reason, SummaryPage.reflection, Cycle.absence_days
- role "author": v2 — can read обезличенные ReturnEvent.bucket, обрывы шагов, Week.progress (агрегаты, с согласия); cannot read Goal.text, Goal.answers, Review.answer, ReturnEvent.reason

## Storage Decision
- backendLevel: "api_simple"
- reasoning: "отметки и план живут на устройстве Насти — офлайн-принцип продукта (транспорт, лифт, дача); реплики Компаньона — лёгкий серверный запрос к ИИ-модели, ключ не вшивается в приложение; аккаунтов в MVP нет, данные привязаны к телефону — вопрос смены телефона (урок 4) честно открыт, экспорт на второй этаж; Карта застреваний (v2) — обезличенная выгрузка с согласия"

## Seed Data (preset)
- Direction: 6 направлений с каркасами-примерами (типовые шаги, короткие версии, типовой главный шаг) — здоровье и энергия / личное развитие / карьера и реализация / финансы / отношения / качество жизни
- Goal: вопросы знакомства, включая видение («зачем, какой будет картина»); правило «до трёх целей» + подсказка «почему три»; правило «одна цель — одна сфера, двойные разбиваются на две»
- CompanionRules: правило Компаньона, тон (без рода, «ты»), записанные реплики урока 3, no_shame_numbers = true
- Action: статусы + нейтральные ярлыки «перенесено / уменьшено»
- Review: режимы 5 минут / 1 минута / пропустить; замена цели — на Встрече
- ReturnEvent: корзины 1–3 / 4–7 / 8–21; порог долгого перерыва 14 дней
- Week: правило подрезки плана (всех целей разом)
- Одно напоминание по умолчанию
- Системные тексты: обещание, «начать позже», «вечер закрыт», «с возвращением»

## Constraints
<!-- DO NOT CHANGE within Week 1. Updated by lesson 17 based on feedback. -->
- backend_level: "api_simple — locked после этого урока"
- entity_names: "Cycle, Goal, Program, Week, Action, ReturnEvent, Review, SummaryPage, Direction, CompanionRules — locked, генерация кода зависит от имён"
- goals_per_cycle: "1–3 — locked (решение Аиды 05.12); Direction — ярлык Goal, не поле Cycle; замена цели — только на Review"
- privacy: "absence_days и корзины — внутренние, на экран не выводятся; reason / answers / replaced_with / reflection — только nastya; muzh — только shared страница; author — обезличенное, v2, с согласия"
