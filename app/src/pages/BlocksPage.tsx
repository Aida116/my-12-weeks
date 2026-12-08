import type { ReactNode } from 'react'
import styles from './BlocksPage.module.css'
import pageStyles from './Page.module.css'
import StartCard from '../components/StartCard/StartCard'
import ScreenHeader from '../components/ScreenHeader/ScreenHeader'
import Notice from '../components/Notice/Notice'
import EmptyState from '../components/EmptyState/EmptyState'
import CompanionDialog from '../components/CompanionDialog/CompanionDialog'
import QuestionFlow from '../components/QuestionFlow/QuestionFlow'
import GoalPicker from '../components/GoalPicker/GoalPicker'
import SelectedGoals from '../components/SelectedGoals/SelectedGoals'
import ProgramFit from '../components/ProgramFit/ProgramFit'
import DayProgress from '../components/DayProgress/DayProgress'
import MainActionCard from '../components/MainActionCard/MainActionCard'
import ActionRow from '../components/ActionRow/ActionRow'
import WeekProgress from '../components/WeekProgress/WeekProgress'
import WeekPlanList from '../components/WeekPlanList/WeekPlanList'
import ThreePathsChoice from '../components/ThreePathsChoice/ThreePathsChoice'
import ReviewModeChoice from '../components/ReviewModeChoice/ReviewModeChoice'
import WeekResults from '../components/WeekResults/WeekResults'
import GoalSignal from '../components/GoalSignal/GoalSignal'
import GoalCheck from '../components/GoalCheck/GoalCheck'
import ChangeProposal from '../components/ChangeProposal/ChangeProposal'
import ReturnReason from '../components/ReturnReason/ReturnReason'
import ReturnStepCard from '../components/ReturnStepCard/ReturnStepCard'
import BeforeAfterList from '../components/BeforeAfterList/BeforeAfterList'
import SummaryHighlights from '../components/SummaryHighlights/SummaryHighlights'
import SummaryDoors from '../components/SummaryDoors/SummaryDoors'
import Button from '../components/ui/Button'
import Textarea from '../components/ui/Textarea'

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className={styles.section}>
      <h2 className={styles.sectionTitle}>{title}</h2>
      {children}
    </section>
  )
}

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className={styles.block}>
      <h3 className={styles.blockTitle}>{title}</h3>
      {children}
    </div>
  )
}

const START_HEADLINE = 'До трёх целей. 12 недель. Маленькие шаги'
const START_SUBLINE = 'Не «измени жизнь» — приблизиться к тому, кем хочешь быть. Этого достаточно'

export default function BlocksPage() {
  return (
    <main className={pageStyles.page}>
      <h1 className={pageStyles.title}>Витрина блоков</h1>
      <p className={styles.intro}>
        Все блоки восьми экранов приложения. Тексты — из паспорта, данные — примеры для проверки
      </p>

      <Section title="Экран 1 · Начало">
        <Block title="StartCard — карточка входа">
          <StartCard headline={START_HEADLINE} subline={START_SUBLINE} headingLevel="h2" />
        </Block>
        <Block title="StartCard — цикл на паузе">
          <StartCard
            headline={START_HEADLINE}
            subline={START_SUBLINE}
            mode="paused"
            cycleDay={34}
            headingLevel="h2"
          />
        </Block>
        <Block title="Notice — ответ на «Начать позже»">
          <Notice kind="success">Хорошо. Приложение будет здесь, когда решишь</Notice>
        </Block>
      </Section>

      <Section title="Экран 2 · Цели и сферы">
        <Block title="ScreenHeader — заголовок экрана">
          <ScreenHeader level="h2" title="Что хочешь изменить? До трёх целей" />
        </Block>
        <Block title="GoalPicker — сферы, своя цель">
          <GoalPicker caption="Назови то, что хочешь изменить — своими словами, идеальный старт не нужен" />
        </Block>
        <Block title="CompanionDialog — подсказка Компаньона">
          <CompanionDialog>
            До трёх целей — из любых сфер. Больше трёх — ломается фокус и выгорает мотивация.
            Три — потолок, не требование: одна цель тоже отлично. Каждая цель пойдёт своим
            темпом — отставание одной не рушит остальные
          </CompanionDialog>
        </Block>
        <Block title="SelectedGoals — названные цели">
          <SelectedGoals
            goals={[
              { sphere: 'Здоровье и энергия', title: 'Питание' },
              { sphere: 'Здоровье и энергия', title: 'Зарядка' },
              { sphere: 'Финансы', title: 'Откладывать деньги' },
            ]}
          />
        </Block>
        <Block title="Notice — успех">
          <Notice kind="success">
            Три цели: Питание, Зарядка, Откладывать деньги. К каждой вернёмся на первой неделе
          </Notice>
        </Block>
      </Section>

      <Section title="Экран 3 · Знакомство с Компаньоном">
        <Block title="CompanionDialog — приветствие">
          <CompanionDialog>
            Привет! Я буду рядом все 12 недель. Поговорим про твои цели — отвечай своими
            словами, как есть. Это не экзамен
          </CompanionDialog>
        </Block>
        <Block title="QuestionFlow — вопрос с полем и примером">
          <QuestionFlow
            question="Как выглядит сейчас то, что ты хочешь изменить?"
            placeholder="Например: планы в заметках, бросаю к среде"
          />
          <QuestionFlow
            question="А зачем тебе это? Одной фразой"
            placeholder="Например: чтобы утром был заряд бодрости"
            optional
          />
        </Block>
        <Block title="ProgramFit — программа с подгонкой">
          <ProgramFit
            goal="зарядка"
            sphere="Здоровье и энергия"
            actions={[
              { title: 'Зарядка 10 минут', days: [1, 3, 5], removed: false },
              { title: 'Короткая зарядка 5 минут', days: [2, 4], removed: false },
            ]}
          />
        </Block>
        <Block title="Notice — прикидка времени">
          <Notice>
            Получается 15–30 минут в день на все цели вместе. Много? Уменьшим шаги — программы
            подстроятся
          </Notice>
        </Block>
        <Block title="Кнопка подтверждения программ">
          <Button>Подтвердить программы</Button>
        </Block>
        <Block title="Notice — переходное и успех">
          <Notice kind="loading">Секунду, собираю твои программы…</Notice>
          <Notice kind="success">Готово! Первая неделя собрана — от неё и начнём</Notice>
        </Block>
      </Section>

      <Section title="Экран 4 · Моя жизнь сегодня">
        <Block title="DayProgress — прогресс дня">
          <DayProgress count={2} />
        </Block>
        <Block title="MainActionCard — главное действие">
          <MainActionCard title="Короткая зарядка — 7 минут" sphere="Здоровье и энергия" />
        </Block>
        <Block title="ActionRow — шаги дня">
          <ActionRow title="Зарядка 10 минут" sphere="Здоровье и энергия" status="done" />
          <ActionRow title="Приготовить обед на день" sphere="Здоровье и энергия" movedTimes={1} />
          <ActionRow title="Отложить 200 ₽" sphere="Финансы" />
        </Block>
        <Block title="WeekProgress — движение недели">
          <WeekProgress
            rows={[
              { action: 'Зарядка 10 минут', done: 2, total: 3, note: '«Вставала пораньше два раза»' },
              { action: 'Готовить обед на день', done: 3, total: 7 },
              { action: 'Отложить 200 ₽', done: 1, total: 7 },
            ]}
          />
        </Block>
        <Block title="Действия дня">
          <div className={styles.row}>
            <Button>Встретиться с собой</Button>
            <Button variant="secondary">Посмотреть неделю</Button>
          </div>
        </Block>
        <Block title="EmptyState — день не начат">
          <EmptyState
            message="День ещё не начат — так бывает. Главное действие уже на экране: начни с него"
            actionText="Отметить"
          />
        </Block>
        <Block title="EmptyState — вечер без сил">
          <EmptyState
            message="Нет сил на шаги сегодня — так бывает. Можно честно закрыть день: завтра встретим мягко, без долгов"
            actionText="Закрыть день"
          />
        </Block>
        <Block title="Notice — вечер закрыт и ошибка отметки">
          <Notice>Вечер закрыт. Все шаги получили решение — до завтра</Notice>
          <Notice kind="error">
            Отметка не сохранилась, но всё сделанное на месте — и этот шаг никуда не делся.
            Попробуй ещё раз, я подожду
          </Notice>
        </Block>
      </Section>

      <Section title="Экран 5 · План недели">
        <Block title="WeekPlanList — неделя по дням с якорем «Вернуться к сегодня»">
          <WeekPlanList
            weekNumber={3}
            trimmed
            days={[
              {
                label: 'Пн 30.11',
                steps: [
                  { title: 'Зарядка 10 минут', sphere: 'Здоровье и энергия', status: 'done' },
                  { title: 'Отложить 200 ₽', sphere: 'Финансы', status: 'done' },
                ],
              },
              {
                label: 'Вт 01.12',
                steps: [
                  {
                    title: 'Короткая зарядка 5 минут',
                    sphere: 'Здоровье и энергия',
                    status: 'shortened',
                  },
                  { title: 'Приготовить обед на день', sphere: 'Здоровье и энергия', status: 'todo' },
                ],
              },
              {
                label: 'Ср 02.12',
                steps: [
                  { title: 'Зарядка 10 минут', sphere: 'Здоровье и энергия', status: 'moved' },
                ],
              },
              {
                label: 'Чт 03.12',
                steps: [{ title: 'Отложить 200 ₽', sphere: 'Финансы', status: 'todo' }],
              },
              {
                label: 'Пт 04.12',
                steps: [
                  { title: 'Зарядка 10 минут', sphere: 'Здоровье и энергия', status: 'removed' },
                ],
              },
              {
                label: 'Сб 05.12',
                isToday: true,
                steps: [
                  { title: 'Короткая зарядка 7 минут', sphere: 'Здоровье и энергия', status: 'todo' },
                  { title: 'Отложить 200 ₽', sphere: 'Финансы', status: 'todo' },
                ],
              },
              {
                label: 'Вс 06.12',
                steps: [
                  { title: 'Приготовить обед на день', sphere: 'Здоровье и энергия', status: 'todo' },
                ],
              },
            ]}
          />
        </Block>
      </Section>

      <Section title="Экран 6 · Возвращение">
        <Block title="ScreenHeader — заголовок">
          <ScreenHeader level="h2" title="С возвращением" />
        </Block>
        <Block title="CompanionDialog — реплика возвращения">
          <CompanionDialog>
            Хорошо, что ты вернулась. Ничего наверстывать не нужно. Давай начнём с того, что
            сейчас тебе по силам
          </CompanionDialog>
        </Block>
        <Block title="ReturnReason — что помешало, по желанию">
          <ReturnReason />
        </Block>
        <Block title="Notice — подрезка">
          <Notice>План пересчитан под оставшиеся дни — по всем целям. Так дел не накопилось</Notice>
        </Block>
        <Block title="ReturnStepCard — один небольшой шаг">
          <ReturnStepCard title="Короткая зарядка 5 минут" sphere="Здоровье и энергия" />
        </Block>
        <Block title="Notice — шаг сделан">
          <Notice kind="success">
            Шаг сделан. Этого достаточно на сегодня — закрывай день с чистой совестью
          </Notice>
        </Block>
        <Block title="ThreePathsChoice — долгий перерыв, три пути">
          <ThreePathsChoice />
        </Block>
        <Block title="Notice — пауза">
          <Notice>Пауза — не прощание. История сохранена, дверь открыта</Notice>
        </Block>
      </Section>

      <Section title="Экран 7 · Встреча с собой">
        <Block title="CompanionDialog — вход">
          <CompanionDialog>Неделя закончилась. Посмотрим на неё без оценок</CompanionDialog>
        </Block>
        <Block title="ReviewModeChoice — выбор режима">
          <ReviewModeChoice />
        </Block>
        <Block title="WeekResults — итоги недели">
          <WeekResults
            rows={[
              { goal: 'Зарядка 15 минут перед работой', steps: '2 из 5 дней' },
              { goal: 'Прогулка после ужина', steps: '1 из 3 дней' },
            ]}
          />
        </Block>
        <Block title="QuestionFlow — что получилось">
          <QuestionFlow
            question="Что получилось?"
            placeholder="своими словами, как есть"
          />
        </Block>
        <Block title="QuestionFlow — помехи">
          <QuestionFlow question="Что было трудно?" placeholder="Например: вечер улетел в сериал" />
        </Block>
        <Block title="QuestionFlow — что помогло вернуться">
          <QuestionFlow
            question="Что помогло вернуться?"
            placeholder="Например: напоминание в нужный момент"
            optional
          />
        </Block>
        <Block title="GoalCheck — проверка целей (не используется)">
          <GoalCheck />
        </Block>
        <Block title="ChangeProposal — изменение на следующую неделю">
          <ChangeProposal
            goal="Зарядка"
            stepTitle="Зарядка по утрам"
            newDaysLabel="вт · чт"
            oldCount={7}
            newCount={2}
            onAccept={() => {}}
          />
        </Block>
        <Block title="GoalSignal — цель две недели без отметок (не используется)">
          <GoalSignal goal="Откладывать деньги" />
        </Block>
        <Block title="Кнопка подтверждения плана (не используется)">
          <Button>Подтвердить план</Button>
        </Block>
        <Block title="Notice — успех и пропуск">
          <Notice kind="success">Неделя подтверждена. До встречи в воскресенье</Notice>
          <Notice>Хорошо. Без встречи на этой неделе — так тоже можно. Захочешь — я всегда рядом</Notice>
        </Block>
        <Block title="EmptyState — неделя без отметок">
          <EmptyState
            message="На этой неделе не было отметок. Встреча всё равно пройдёт. Может, вернёмся к одному шагу?"
            actionText="Вернуться к шагу"
          />
        </Block>
      </Section>

      <Section title="Экран 8 · Итог 12 недель">
        <Block title="Notice — вводная">
          <Notice>12 недель позади. Не спешим — посмотри, какой была дорога</Notice>
        </Block>
        <Block title="BeforeAfterList — было → стало">
          <BeforeAfterList
            rows={[
              {
                goal: 'Питание',
                was: 'планы в заметках, бросала к среде',
                became: 'готовлю обед на день почти каждый день',
                vision: 'чтобы не есть на бегу',
              },
              {
                goal: 'Зарядка',
                was: 'не начинала',
                became: '2 раза в неделю',
                vision: 'чтобы легче вставать по утрам',
              },
            ]}
          />
        </Block>
        <Block title="SummaryHighlights — получилось, не дошло, возвращения">
          <SummaryHighlights
            achievements={[
              'Питание — готовлю обед на день',
              'Зарядка — 2 раза в неделю',
              'Деньги — отложила первую сумму',
            ]}
            unfinished={['язык']}
            returnsCount={5}
          />
        </Block>
        <Block title="Рефлексия">
          <Textarea
            label="Какой была эта дорога? Пара предложений — для себя, не для отчёта"
            placeholder="Например: тяжелее, чем думала, но я здесь"
          />
          <Button>Написать пару строк</Button>
        </Block>
        <Block title="Страница итога">
          <div className={styles.row}>
            <Button>Собрать страницу</Button>
            <Button variant="secondary">Поделиться страницей</Button>
          </div>
          <Notice>Показать можно только эту страницу. Личные ответы и разговоры останутся с тобой</Notice>
        </Block>
        <Block title="SummaryDoors — три двери">
          <SummaryDoors />
        </Block>
        <Block title="Notice — завершение">
          <Notice kind="success">
            Спасибо за эти 12 недель — и за верность себе. Итоги остаются с тобой, продолжать не
            обязательно
          </Notice>
        </Block>
      </Section>

      <Section title="Системные состояния — поверх любого экрана">
        <Block title="Notice — ошибка, офлайн, сбой AI, восстановление, сохранение">
          <Notice kind="error">
            Что-то пошло не так. Твои отметки в безопасности — они на телефоне. Попробуй ещё раз
          </Notice>
          <Notice>
            Нет сети — не страшно. Отметки работают и сохраняются здесь, синхронизируем, когда
            сеть вернётся
          </Notice>
          <Notice>Кажется, мы друг друга не поняли. Скажи по-другому?</Notice>
          <Notice>Прогресс восстановлен: недели и отметки на месте</Notice>
          <Notice kind="loading">Сохраняем…</Notice>
        </Block>
      </Section>
    </main>
  )
}
