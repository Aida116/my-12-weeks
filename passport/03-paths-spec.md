# Paths Specification: MY 12 WEEKS

## Entities

<!-- DO NOT CHANGE: scenario type definitions -->
```typescript
type ScreenType = 'list' | 'card' | 'form' | 'status' | 'summary';
type FrictionType = 'wait' | 'confusion' | 'effort' | 'repetition';
type Severity = 'low' | 'medium' | 'high';

interface Step {
  order: number;
  action: string;       // verb — "opens", "selects", "confirms"
  screenHint: ScreenType;
  microValue: string;   // what user gains at this step
}

interface FrictionPoint {
  stepNumber: number;
  type: FrictionType;
  severity: Severity;
  description: string;
}

interface Scenario {
  id: string;           // [role_id]_[trigger_type]
  roleId: string;       // from 02-users-spec
  trigger: string;
  triggerContext: string; // time, place, device, emotion
  steps: Step[];
  frictionPoints: FrictionPoint[];
  beforeProduct: string;
  afterProduct: string;
  returnTrigger: string;
}
```

Шкала трения: high = критично (может бросить программу), medium = важно (раздражение, потеря мотивации), low = умеренно.
Принципы урока 3: приложение подстраивается под жизнь, не наоборот; выполнение плана ≠ движение к цели; «не наказываем за остановку — проектируем возвращение».
Переработка 05.12: до трёх целей на цикл, у каждой свой ярлык сферы; замена цели — на Встрече ( nastya_sunday_review, шаг checks_goals), цикл продолжается; в дне не больше трёх шагов; главное действие дня одно.

## Scenarios

### scenario: nastya_first_launch
- roleId: "nastya"
- trigger: "третья попытка за год — скачала по Reels из блога Аиды"
- triggerContext: "воскресенье ~21:00, диван, телефон, «с понедельника начну»"
- steps:
  1. action: "opens" | screenHint: "card" | microValue: "честное обещание — страх неудачи спадает"
  2. action: "selects" | screenHint: "list" | microValue: "«хочу всё» сузилось до трёх целей — из любых сфер, у каждой свой ярлык"
  3. action: "answers" | screenHint: "form" | microValue: "цели записаны её словами, у каждой — видение «зачем»"
  4. action: "receives" | screenHint: "summary" | microValue: "программы существуют — по маленькой на цель, придумывать не надо"
  5. action: "adjusts" | screenHint: "form" | microValue: "шаги реалистичные, не героические"
  6. action: "sees" | screenHint: "list" | microValue: "«с понедельника» стало конкретным списком"
  7. action: "closes" | screenHint: "status" | microValue: "план в телефоне, не в голове"
- frictionPoints:
  - step: 2 | type: "confusion" | severity: "high" | description: "не понимает, с чего начать → бросает в первые минуты"
  - step: 3 | type: "confusion" | severity: "medium" | description: "хочет изменить сразу всё → паралич выбора"
  - step: 4 | type: "confusion" | severity: "medium" | description: "не может сформулировать цель"
  - step: 5 | type: "effort" | severity: "medium" | description: "план кажется слишком сложным"
- beforeProduct: "месяцы сохранённых постов; три попытки за год умерли после первого срыва"
- afterProduct: "ждёт понедельник с конкретным списком"
- returnTrigger: "первый день: одно конкретное действие без раздумий"

### scenario: nastya_weekday_evening
- roleId: "nastya"
- trigger: "ежевечерняя отметка дел"
- triggerContext: "будни ~21:30, диван/кухня/транспорт, устала, ~2 минуты"
- steps:
  1. action: "opens" | screenHint: "card" | microValue: "один главный экран, не лабиринт"
  2. action: "sees" | screenHint: "card" | microValue: "«Моя жизнь сегодня»: сначала прогресс, не список невыполненного"
  3. action: "sees" | screenHint: "card" | microValue: "главное действие дня — одно, с подсказкой, с какой цели начать"
  4. action: "marks" | screenHint: "list" | microValue: "прогресс зафиксирован, не растворился"
  5. action: "chooses" | screenHint: "form" | microValue: "уменьшить, перенести или отказаться — контроль у Насти"
  6. action: "receives" | screenHint: "card" | microValue: "Компаньон адаптировал план под реальную жизнь"
  7. action: "sees" | screenHint: "status" | microValue: "движение недели видно"
- frictionPoints:
  - step: 3 | type: "confusion" | severity: "medium" | description: "первый день: не знает, что делать сегодня"
  - step: 5 | type: "repetition" | severity: "medium" | description: "переносы создают снежный ком невыполненных задач"
  - step: 5 | type: "effort" | severity: "medium" | description: "вторник: не хватает времени на целую задачу"
  - step: 7 | type: "confusion" | severity: "medium" | description: "среда: не видит результата"
  - step: 1 | type: "repetition" | severity: "medium" | description: "четверг: устала от самого приложения"
  - step: 5 | type: "effort" | severity: "low" | description: "пятница: хочется отложить всё"
- beforeProduct: "бумажный трекер — отметить можно только в идеальный день"
- afterProduct: "вечер закрыт за 2 минуты"
- returnTrigger: "не устала ли от самого приложения"

### scenario: nastya_day_after_skip
- roleId: "nastya"
- trigger: "возврат на день после пропуска"
- triggerContext: "вторник 22:40, избегала весь день, ждёт взбучки — а может, просто была занята"
- steps:
  1. action: "opens" | screenHint: "card" | microValue: "уже победа — вернулась"
  2. action: "sees" | screenHint: "card" | microValue: "спокойный экран возвращения — без красных крестов и потери серии"
  3. action: "hears" | screenHint: "card" | microValue: "продолжение без необходимости объясняться"
  4. action: "tells" | screenHint: "card" | microValue: "рассказала, что помешало — если хочет"
  5. action: "receives" | screenHint: "summary" | microValue: "неделя адаптирована под реальность, долг не копится"
  6. action: "does" | screenHint: "card" | microValue: "один небольшой шаг сегодня"
  7. action: "returns" | screenHint: "status" | microValue: "вернулась в ритм — пропуск остался эпизодом"
- frictionPoints:
  - step: 2 | type: "confusion" | severity: "high" | description: "вина (или занятость): невыполненная задача как приговор → удаляет приложение"
- beforeProduct: "после первого пропуска срывала трекер с холодильника"
- afterProduct: "пропуск — не конец цикла"
- returnTrigger: "вернуться можно всегда, план пересчитан"
- companionLine: "«Мы не обязаны наверстывать всё пропущенное. Давай просто посмотрим, что сейчас реально сделать» / вариант: «Хорошо, что ты вернулась. Ничего наверстывать не нужно. Давай начнём с того, что сейчас тебе по силам»"

### scenario: nastya_sunday_review
- roleId: "nastya"
- trigger: "воскресная «Встреча с собой» — фирменный ритуал"
- triggerContext: "воскресенье вечер, устала, планировать не хочет, 5 минут (или 1, или пропустить)"
- steps:
  1. action: "opens" | screenHint: "card" | microValue: "ритуал недели в одном месте"
  2. action: "sees" | screenHint: "summary" | microValue: "итоги недели по целям по очереди, без оценки"
  3. action: "answers" | screenHint: "card" | microValue: "один вопрос: что получилось — сначала хорошее"
  4. action: "discusses" | screenHint: "card" | microValue: "помехи названы и учтены"
  5. action: "checks_goals" | screenHint: "form" | microValue: "все цели ещё твои? одну можно заменить — цикл продолжится, сделанное сохранится"
  6. action: "receives" | screenHint: "card" | microValue: "1–2 изменения стратегии, по одной цели за раз"
  7. action: "chooses" | screenHint: "form" | microValue: "одно изменение — или всё как есть"
  8. action: "plans" | screenHint: "form" | microValue: "простой план недели — из шагов всех программ"
  9. action: "confirms" | screenHint: "status" | microValue: "неделя закрыта спокойствием"
- frictionPoints:
  - step: 1 | type: "effort" | severity: "high" | description: "вечер воскресенья: не хочет ещё одну обязанность → пропускает планирование"
  - step: 5 | type: "effort" | severity: "medium" | description: "сессия превращается в обязательный длинный разговор с AI"
  - step: 5 | type: "confusion" | severity: "medium" | description: "середина цикла: кажется, ничего не изменилось"
- beforeProduct: "план недели жил в голове и умирал в среду"
- afterProduct: "неделя начинается спланированной"
- returnTrigger: "простота ритуала — 5 минут / 1 минута / пропустить"

### scenario: nastya_day_85
- roleId: "nastya"
- trigger: "цикл завершён — переход к следующему"
- triggerContext: "85-й день, празднование закончилось, энергия ушла"
- steps:
  1. action: "receives" | screenHint: "status" | microValue: "сообщение о завершении — финиш отмечен"
  2. action: "answers" | screenHint: "form" | microValue: "короткая финальная рефлексия, не экзамен"
  3. action: "compares" | screenHint: "summary" | microValue: "исходная точка против текущей — по каждой цели"
  4. action: "sees" | screenHint: "summary" | microValue: "достижения, изменения и незавершённые цели — честно"
  5. action: "creates" | screenHint: "summary" | microValue: "личная страница итогов — оценка её"
  6. action: "shares" | screenHint: "card" | microValue: "поделилась с мужем по желанию"
  7. action: "hears" | screenHint: "card" | microValue: "три варианта: новый цикл, пауза, завершение"
  8. action: "chooses" | screenHint: "form" | microValue: "новый цикл → называние целей; пауза → история сохранена; завершение → доступ к итогам"
- frictionPoints:
  - step: 4 | type: "confusion" | severity: "medium" | description: "страх неудачи: не открывает итог, бросает на пороге"
  - step: 8 | type: "effort" | severity: "medium" | description: "после финиша мотивация падает — «сначала отдохну» тянется месяц"
- beforeProduct: "трекеры заканчивались в момент успеха — человек уходил навсегда"
- afterProduct: "цикл за циклом"
- returnTrigger: "честный итог и переход без давления"
- principle: "приложение не объявляет «ты трансформировалась» — оценку даёт сама Настя"

### scenario: nastya_empty_state
- roleId: "nastya"
- trigger: "открыла приложение — цикла нет и данных нет"
- triggerContext: "первый заход после скачивания или возврат без начатого онбординга"
- steps:
  1. action: "opens" | screenHint: "card" | microValue: "пусто — и это нормально"
  2. action: "sees" | screenHint: "card" | microValue: "один следующий шаг: «назвать первые цели», не меню"
  3. action: "starts_or_defers" | screenHint: "form" | microValue: "«начать позже» без вины"
  4. action: "returns" | screenHint: "card" | microValue: "продолжила с того же места"
  5. action: "creates" | screenHint: "form" | microValue: "цикл создан — приложение «ожило»"
- frictionPoints:
  - step: 1 | type: "confusion" | severity: "medium" | description: "«здесь ничего нет»: пустое выглядит сломанным → закрывает навсегда"
- beforeProduct: "новое приложение выглядит пустым и чужим"
- afterProduct: "пустое состояние ведёт в онбординг без потери людей"
- returnTrigger: "один следующий шаг вместо пустого меню"

### scenario: nastya_long_absence_return
- roleId: "nastya"
- trigger: "возврат после 2–3 недель отсутствия"
- triggerContext: "стыд накопился, «всё потеряно» — психологически тяжелее, чем день после пропуска"
- steps:
  1. action: "opens" | screenHint: "card" | microValue: "решилась — уже много"
  2. action: "sees" | screenHint: "card" | microValue: "«с возвращением» — без подсчёта пропущенных дней"
  3. action: "chooses" | screenHint: "form" | microValue: "продолжить / начать новый / пауза — три честных пути"
  4. action: "sees" | screenHint: "summary" | microValue: "план пересчитан под сегодня, долг не копится"
  5. action: "does" | screenHint: "card" | microValue: "маленький шаг сегодня"
  6. action: "closes" | screenHint: "status" | microValue: "без стыда за перерыв"
- frictionPoints:
  - step: 1 | type: "confusion" | severity: "high" | description: "«всё потеряно»: страшно смотреть на недели пропусков → не открывает, удаляет"
- beforeProduct: "долгий перерыв = история окончена"
- afterProduct: "перерыв не кончается удалением приложения"
- returnTrigger: "перерыв ≠ обнуление"

### scenario: nastya_tech_failure
- roleId: "nastya"
- trigger: "потеря данных, ошибка AI, нет интернета"
- triggerContext: "транспорт, лифт, дача; момент проверки доверия"
- steps:
  1. action: "encounters" | screenHint: "status" | microValue: "— (момент проверки доверия)"
  2. action: "sees" | screenHint: "status" | microValue: "спокойное сообщение: что случилось и что сохранено"
  3. action: "sees" | screenHint: "summary" | microValue: "прогресс восстановлен — отметки на месте"
  4. action: "continues" | screenHint: "list" | microValue: "отметка офлайн, синхронизация потом"
  5. action: "returns" | screenHint: "status" | microValue: "доверие не пострадало"
- frictionPoints:
  - step: 3 | type: "wait" | severity: "high" | description: "потеря данных: галочки пропали → «зачем всё это» → удаляет"
  - step: 2 | type: "confusion" | severity: "medium" | description: "«неизвестная ошибка» без объяснения → потеря доверия"
  - step: 4 | type: "wait" | severity: "medium" | description: "нет интернета в дороге → отметка невозможна"
  - step: 2 | type: "confusion" | severity: "medium" | description: "ошибка AI: Компаньон завис или невпопад → доверие к голосу рушится"
- beforeProduct: "любой трекер теряет данные без предупреждения"
- afterProduct: "сбой не стал причиной ухода"
- returnTrigger: "автосохранение и офлайн-отметки"

### scenario: companion_session
- roleId: "companion"
- trigger: "каждый сеанс Насти"
- triggerContext: "ключевой момент — вторник 22:40, Настя ждёт взбучки"
- steps:
  1. action: "greets" | screenHint: "card" | microValue: "не тишина и не стена текста"
  2. action: "listens" | screenHint: "card" | microValue: "её слова — материал плана, не анкета"
  3. action: "proposes" | screenHint: "card" | microValue: "решение готово, осталось выбрать"
  4. action: "recalls" | screenHint: "card" | microValue: "не надо пересказывать контекст"
  5. action: "closes" | screenHint: "status" | microValue: "сеанс 2 минуты"
- frictionPoints:
  - step: 1 | type: "effort" | severity: "high" | description: "первое знакомство: слишком много вопросов → онбординг бросают"
  - step: 2 | type: "effort" | severity: "medium" | description: "длинные тексты → не читает"
  - step: 4 | type: "confusion" | severity: "medium" | description: "забывает договорённости → «я уже рассказывала»"
  - step: 2 | type: "repetition" | severity: "medium" | description: "банальные фразы → потеря доверия"
  - step: 3 | type: "repetition" | severity: "high" | description: "нотации при пропуске → превращается в начальника"
  - step: 3 | type: "confusion" | severity: "medium" | description: "приписывает Насте чувства, которых может не быть (вина)"
  - step: 3 | type: "confusion" | severity: "medium" | description: "не понимает, что предложить → общие слова"
  - step: 3 | type: "repetition" | severity: "low" | description: "говорит одно и то же → фоновый шум"
  - step: 3 | type: "confusion" | severity: "medium" | description: "смена цели: ведёт по старому плану"
- beforeProduct: "Насте не отвечает никто — только внутренний критик"
- afterProduct: "не становится начальником — правило Компаньона"
- returnTrigger: "доверие: опора на её ситуацию, не на шаблоны"

### scenario: muzh_skeptic_to_witness
- roleId: "muzh"
- trigger: "неудачный вечер «опять?» и финал цикла"
- triggerContext: "дом, вечер; в приложение не заходит, видит через плечо Насти"
- steps:
  1. action: "notices" | screenHint: "card" | microValue: "попытка не спрятана и не навязана"
  2. action: "says" | screenHint: "card" | microValue: "«опять?» — фраза, способная убить попытку"
  3. action: "observes" | screenHint: "status" | microValue: "перемены в доме, которых нет в трекере"
  4. action: "sees" | screenHint: "summary" | microValue: "страница итога — по выбору Насти"
  5. action: "acknowledges" | screenHint: "card" | microValue: "«я вижу, что ты меняешься» — свидетель"
- frictionPoints:
  - step: 2 | type: "confusion" | severity: "medium" | description: "«опять новая затея?» — одной фразы хватает, чтобы попытка умерла"
  - step: 3 | type: "confusion" | severity: "medium" | description: "не замечает изменений первой недели"
  - step: 3 | type: "repetition" | severity: "medium" | description: "в трудности говорит «это не работает»"
  - step: 4 | type: "confusion" | severity: "medium" | description: "финал: не понимает, что изменилось"
- beforeProduct: "видел три трекера на холодильнике"
- afterProduct: "свидетель, а не критик"
- returnTrigger: "страница итога и реальные перемены"

### scenario: author_weekly_review
- roleId: "author"
- trigger: "еженедельный разбор застреваний"
- triggerContext: "раз в неделю, ноутбук за столом"
- steps:
  1. action: "opens" | screenHint: "list" | microValue: "правила в одном месте, не в промптах"
  2. action: "examines" | screenHint: "summary" | microValue: "видно, где и почему застревают"
  3. action: "compares" | screenHint: "summary" | microValue: "правка точечная, не вслепую"
  4. action: "edits" | screenHint: "form" | microValue: "Компаньон звучит иначе для всех"
  5. action: "closes" | screenHint: "status" | microValue: "правка еженедельная, не хаотичная"
- frictionPoints:
  - step: 2 | type: "confusion" | severity: "medium" | description: "видит, что бросают, но не понимает почему (данные — урок 5)"
  - step: 2 | type: "confusion" | severity: "medium" | description: "метрики показывают только % выполнения — «провал», хотя жизнь изменилась"
  - step: 2 | type: "confusion" | severity: "medium" | description: "онбординг не завершают"
  - step: 2 | type: "effort" | severity: "medium" | description: "первые задачи слишком большие"
  - step: 1 | type: "repetition" | severity: "medium" | description: "к воскресенью не возвращаются"
  - step: 4 | type: "effort" | severity: "medium" | description: "длинные ответы игнорируют"
  - step: 2 | type: "confusion" | severity: "medium" | description: "середина цикла: вовлечённость падает"
  - step: 4 | type: "effort" | severity: "medium" | description: "финал не завершают"
  - step: 4 | type: "confusion" | severity: "low" | description: "соблазн перерисовать всё по одному случаю"
- beforeProduct: "характер и каркасы — в разрозненных промптах и заметках"
- afterProduct: "правила в одном месте, обратная связь с полей"
- returnTrigger: "еженедельный ритуал разбора"

## Behavior

### Given: Настя, воскресенье 21:00, третья попытка за год
- When: she opens the app for the first time
- Then: she sees one clear next step — goals choice and honest promise, no menu
- When: she names up to three goals and answers the companion (each goal in dialogue, vision optional)
- Then: her goals are recorded in her own words, small programs appear — one per goal
- When: she adjusts the programs to her life
- Then: week 1 plan fits into 15–30 minutes a day

### Given: Настя, будний вечер 21:30, устала
- When: she opens the app
- Then: «Моя жизнь сегодня» shows progress first — not the list of undone tasks — and one main action
- When: she marks done items and chooses what to do with the undone
- Then: уменьшить / перенести / отказаться — no red crosses, no snowball of postponed tasks
- When: she finishes the session
- Then: it took ~2 minutes, week progress is visible

### Given: Настя, вторник 22:40, день после пропуска
- When: she opens the app
- Then: спокойный экран возвращения: no red crosses, no streak loss
- When: companion speaks
- Then: «Мы не обязаны наверстывать всё пропущенное…» — no demand to explain; рассказ о причинах — по желанию
- When: she looks at the plan
- Then: the week is adapted to reality, trimmed, no debt
- When: she does one small step
- Then: she is back in rhythm without shame

### Given: Настя, воскресенье вечером, не хочет планировать
- When: she opens «Встречу с собой»
- Then: итоги недели по целям, один вопрос «что получилось», разбор помех, проверка целей (одну можно заменить — цикл продолжится)
- When: companion proposes 1–2 strategy changes
- Then: she picks one — or keeps everything as is
- When: they form the next-week plan
- Then: she confirms it — session ≤ 5 minutes, or 1 minute in fast mode, or skipped without guilt

### Given: Настя, день 85, цикл завершён
- When: she opens the summary
- Then: she compares start vs now — by each goal; sees achievements, changes and unfinished goals honestly; the page does not declare «ты трансформировалась» — оценка её
- When: she chooses what is next
- Then: новый цикл → называние целей (до трёх, из любых сфер); пауза → история сохранена; завершение → доступ к итогам без давления

### Given: Настя открыла приложение, а цикла нет
- When: she opens the empty app
- Then: one next step («назвать первые цели»), not a menu; «начать позже» is legal
- When: she returns later
- Then: she continues from the same place

### Given: Настя вернулась после 2–3 недель
- When: she opens the app
- Then: «с возвращением» — без подсчёта пропущенных дней; три пути: продолжить (план жёстко подрезан), новый цикл, пауза
- When: she picks one
- Then: план пересчитан под сегодня — долг не копится

### Given: технический сбой — пропала связь или данные
- When: she sees the error
- Then: спокойное сообщение человеческим языком: что случилось, что сохранено
- When: progress is restored
- Then: отметки на месте; офлайн-отметка сохранится и синхронизируется позже

### Given: муж сказал «опять?» в неудачный вечер
- When: Настя opens the app
- Then: companion helps her continue without shame; nothing is shared with муж without her permission
- When: 12 weeks pass
- Then: муж sees the summary page by her choice — becomes a witness

### Given: Аида за еженедельным разбором
- When: she examines where people get stuck
- Then: she edits the companion rules — tone changes for everyone; panel shows движение к цели, not only % выполнения
- When: one user complains once
- Then: no rule change — a pattern of two-three cases is the signal

## Path Intersections
- nastya_day_after_skip.step[3–5] happen on companion_session screens (подрезка в момент возврата)
- nastya_day_85.step[6] triggers muzh_skeptic_to_witness.step[4] (страница итога — по выбору Насти)
- nastya_day_85.step[8] loops back to nastya_first_launch.step[2] (называние целей — до трёх, из любых сфер)
- nastya_sunday_review.step[5] checks_goals: замена одной цели — цикл продолжается, отметки сохраняются (решение 05.12)
- nastya_long_absence_return.step[4] — жёсткая подрезка плана на экране companion_session
- nastya_tech_failure — Компаньон честно говорит «не понял» вместо выдумки
- nastya drop-offs feed author_weekly_review.step[2] (данные застреваний)
- author_weekly_review.step[4] changes companion_session tone for all scenarios
- muzh constraint (время семьи) shapes companion trim logic in nastya_day_after_skip.step[5]

## Edge Scenarios

### empty_state
- screensNeeded: ["welcome", "goals_choice", "start_later"]
- dataAvailable: none
- goal: "довести до создания первого цикла без ощущения «здесь ничего нет»"
- message: "не меню, а один следующий шаг; «начать позже» — легальная кнопка"

### long_absence_return
- screensNeeded: ["welcome_back", "continue_or_restart"]
- dataAvailable: "подрезанный план, история цикла"
- goal: "перерыв не кончается удалением приложения"
- message: "«с возвращением» — без «вы пропустили 14 дней» и обнуления с позором"

### tech_failure
- screensNeeded: ["error_message", "restored_progress", "offline_mode"]
- dataAvailable: "автосохранённые отметки"
- goal: "сбой не становится причиной ухода"
- message: "что случилось, что уже спасено, что делать — человеческим языком"

## Constraints
<!-- DO NOT CHANGE within Week 1. Updated by lesson 17 based on feedback. -->
- min_steps_per_scenario: 5
- screen_types: restricted to ScreenType enum above
- priority_scenario: "nastya_first_launch" (implement first on Week 2)
- critical_moments: ["первый запуск", "будний вечер", "день после пропуска", "воскресенье вечером", "возврат после долгого перерыва"]
- core_principle: "приложение подстраивается под жизнь, не наоборот"
- measurement: "выполнение плана ≠ движение к цели; механика измерения движения — урок 5"
- return_rule: "фундамент: не строим приложение, в котором не сбиваются — строим, в котором легко вернуться; экран возвращения — принцип продукта; пропуск не обнуляет, перенос не снежный ком, отказ без красного следа"
- companion_rules: "не ругать, не стыдить, не обесценивать маленькие шаги, не начальник, не приписывать чувства, не отнимать время семьи, не изображать человека и близкого друга"
- companion_voice: "без пола — родовые формы Компаньона исключать; обращение на «ты»; имя и пол — открытые решения до теста; характер: спокойный, доброжелательный, уважительный, без сюсюканья и чрезмерного восторга"
- sunday_ritual: "«Встреча с собой»: 5 минут / 1 минута / пропустить"
- privacy: "муж и посторонние не видят данные Насти без её разрешения; аналитика обезличенная, с согласия"
- rule_changes: "по закономерности из двух-трёх случаев, не по одному"
- tech: "автосохранение отметок, офлайн-режим, честные сообщения об ошибках"
- return_rate: "доля вернувшихся к содержательному действию после пропуска: 1–3 / 4–7 / 8–21 дней, первое действие в течение суток (замер — урок 5)"
- friction_metrics: "качественные до урока 05, цифровые — после"
