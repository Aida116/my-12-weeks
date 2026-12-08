# User Specification: MY 12 WEEKS

## Entities

<!-- DO NOT CHANGE: role type definitions -->
```typescript
type RoleType = 'primary' | 'secondary' | 'invisible';
type Device = 'mobile' | 'desktop' | 'both';
type Frequency = 'daily' | 'weekly' | 'occasional' | 'one-time';
type SessionDuration = 'quick' | 'medium' | 'long'; // <1min | 1-5min | 5+min

interface Role {
  id: string;
  displayName: string;
  type: RoleType;
  device: Device;
  frequency: Frequency;
  sessionDuration: SessionDuration;
  currentSolution: string;
  switchTrigger: string;
}
```

## Roles

### nastya: Настя, 34 — основной пользователь
- type: primary
- device: mobile
- frequency: daily
- sessionDuration: quick
- currentSolution: "бумажный трекер на холодильнике + сохранённые посты + планы в голове; бросает после первого срыва из-за стыда"
- switchTrigger: "первый пропуск не кончается провалом: план подрезается, никто не ругает"
- mergedHypotheses: "Лена (ежедневник), Марина (PDF и посты), Оля (планы в голове) — портреты урока 01"

### companion: Компаньон — AI-сопровождение, второй из «двоих»
- type: primary
- device: mobile
- frequency: daily
- sessionDuration: quick
- currentSolution: "никто не отвечает — только внутренний критик пользователя"
- switchTrigger: "тон без упрёка + план подрезается под оставшиеся дни; не контролёр, а возвращающий в движение"
- constraints: "не ругать за пропуски; не стыдить; не обесценивать маленькие шаги; не отнимать время семьи; не стать источником вины и выгорания"

### muzh: Муж Насти — скептик → свидетель
- type: invisible
- device: mobile
- frequency: occasional
- sessionDuration: quick
- currentSolution: "скепсис к очередной попытке; одной фразы «опять?» хватает, чтобы попытка умерла"
- switchTrigger: "видит реальные перемены и страницу итога — становится свидетелем результата"

### author: Аида — автор характера Компаньона
- type: invisible
- device: desktop
- frequency: weekly
- sessionDuration: medium
- currentSolution: "характер и каркасы программ в промптах и заметках"
- switchTrigger: "видно, где люди застревают; правила Компаньона собраны в одном месте"

## Behavior

### Given: Настя заходит в приложение на следующий день после пропуска
- When: открывает приложение
- Then: Компаньон не ругает; план подрезан под оставшиеся дни

### Given: будний вечер
- When: Настя отмечает сделанные дела
- Then: видит прогресс дня; сеанс ~2 минуты

### Given: воскресенье
- When: Настя открывает «встречу с собой»
- Then: итог недели и план следующей за 5 минут

### Given: конец 12 недель
- When: Настя открывает итог
- Then: одна страница, которую можно показать мужу

### Given: муж сказал «опять?» в неудачный вечер
- When: Настя открывает приложение
- Then: Компаньон помогает продолжить без стыда

### Given: Аида за еженедельным разбором
- When: смотрит, на каком шаге застревают люди
- Then: правит правила Компаньона — тон меняется для всех

## Role Interactions
- nastya skips a day → companion trims the plan → nastya returns without shame
- nastya finishes 12 weeks → muzh sees the one-page итог
- nastya's changes spread → близкие подтягиваются за ней
- author edits rules → companion tone changes → nastya feels it
- companion trims plans so they do not eat family time (muzh constraint)

## Constraints
<!-- DO NOT CHANGE within Week 1. Updated by lesson 17 based on feedback. -->
- max_roles_for_tier: 4 (for_two)
- priority_role: "nastya" (build for this role first)
- deferred_roles: ["podruga — «пары по отчётности», второй этаж", "mama — фон мотивации, без отдельной роли", "kollegi — дальний круг"]
