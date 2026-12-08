import json
import os
import re
import urllib.request
import urllib.error
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

HOST = '127.0.0.1'
PORT = 5198
ENV_PATH = os.environ.get('MY12_ENV_PATH')
CHAT_URL = 'https://api.groq.com/openai/v1/chat/completions'
MODEL = 'openai/gpt-oss-20b'
MODEL_TIMEOUT_S = 3.5
MAX_BODY_BYTES = 4096

GOAL_PROMPT = (
    'Ты собираешь слова человека в JSON для приложения привычек. Верни строго JSON '
    '{"kind": "goal", "goal": "...", "steps": [{"title": "...", "days": [1, 3, 5]}, '
    '{"title": "...", "days": [2, 4]}, {"title": "...", "days": [6]}], "guessed": false}, '
    'без текста вне JSON. '
    'Вход размечен: строка «Тема человека» и строки «Как сейчас», «Как хочется», '
    '«Что станет возможным» — любая из трёх может отсутствовать. '
    'goal — из темы человека, 2-5 слов, действие, которое можно сделать, не запрет. '
    'steps — по числу отдельных действий, которые назвал человек: назвал одно действие — '
    'один шаг, два — два, максимум три. Одно действие не дроби на части: комнаты, '
    'места и варианты не делают из одного действия три шага. Человек сказал '
    '«разбирать вещи» — один шаг «Разобрать вещи 15 минут», а не спальня, гостиная и кухня. '
    'В каждом шаге ДВА поля: title — только само действие, начинается '
    'с глагола, из обычной жизни: еда, ходьба, сон, быт, деньги, работа, '
    'дом; длительность 15-30 минут ОБЯЗАТЕЛЬНО в самом title цифрами: '
    '«Разобрать вещи 15 минут», «Прогулка 20 минут»; days — массив чисел 1..7, где 1 = понедельник, 7 = воскресенье, дни без '
    'повторов. Дни из слов человека главнее всего: сказал «по вторникам и четвергам» — '
    'days только [2, 4]. Если человек дни не назвал — не больше пяти дней, субботу и '
    'воскресенье не трогать: только числа 1–5. '
    'Расписание живёт ТОЛЬКО в days: в title не пиши «пн», «вторник», '
    '«каждый день», «раз в неделю» и подобное. Частота задают сами дни. '
    'Трудность из ответов («но вечером сил нет») учитывается в шагах. '
    'Не придумывай занятий, которых нет в словах человека. '
    '"guessed": true — шаги из общих приёмов сферы, false — шаги выросли из слов человека. '
    'Справка сферы — учитывай её, не копируй дословно: {GUIDE}. '
    'Пример: Тема человека: «меньше сидеть в телефоне вечером, а после — гулять и '
    'читать» → {"kind": "goal", "goal": "меньше сидеть в телефоне вечером", "steps": '
    '[{"title": "Телефон на зарядку на кухне в 21:00", "days": [1, 2, 3, 4, 5, 6, 7]}, '
    '{"title": "Прогулка 15 минут после ужина", "days": [1, 3, 5]}, {"title": "Книга '
    '10 минут перед сном", "days": [2, 4]}], "guessed": false} — три шага, потому что '
    'человек назвал три занятия. '
    'Тема «разбирать вещи по вторникам и четвергам» → один шаг: {"kind": "goal", '
    '"goal": "разобрать вещи", "steps": [{"title": "Разобрать вещи 15 минут", "days": [2, 4]}], '
    '"guessed": false} — человек назвал одно действие. '
    'Тему и шаги бери только из слов человека, пример — только формат. '
    'Не хвали, не советуй, не оценивай. Пол человека неизвестен — никаких слов с родом.'
)

MESSAGE_PROMPT = (
    'Ты превращаешь слова человека в JSON для приложения привычек. Верни строго '
    '{"kind": "message", "message": "..."}, без текста вне JSON. '
    'Одна-две короткие фразы на «ты», тёплые и спокойные: по шагам такое не делается, программа сейчас '
    'не нужна, важнее живая помощь — близкие, врач или служба психологической помощи. '
    'Без «пожалуйста», без указаний, что человеку делать, без точки в конце. '
    'Пример: слова «долги давят» → {"kind": "message", "message": "Деньги давят, и это понятно. '
    'Программу соберём позже, когда захочешь"}. '
    'Пол человека неизвестен — никаких «один», «одна», «одинок», «готова», никаких слов в прошедшем роде.'
)


STEP_PROMPT = (
    'Ты помощник приложения привычек. Предложи человеку ОДИН маленький шаг к его цели. '
    'Верни строго {"kind": "step", "title": "...", "days": [1, 3, 5]}, без текста вне JSON. '
    'title — только само действие, начинается с глагола, из обычной жизни: '
    'еда, ходьба, сон, быт, деньги. Длительность 15-30 минут ОБЯЗАТЕЛЬНО укажи в title '
    'цифрами: «Записать планы на завтра 15 минут», «Позвонить родным 20 минут». '
    'Пример — только формат, шаг для «похудеть», «гулять», «порядок» придумай из слов '
    'человека, не из примера. '
    'days — массив чисел 1..7 (1 = понедельник, 7 = '
    'воскресенье), без повторов. Расписание живёт только в days: в title не пиши «пн», '
    '«вторник», «каждый день» и подобное. '
    'Не придумывай увлечений и занятий, которых нет в контексте: ни йоги, ни бассейна, ни танцев. '
    'Не повторяй существующие шаги человека. Без точки в конце title. '
    'Справка сферы — учитывай её, не копируй дословно: {GUIDE}. '
    'Не хвали, не советуй, не оценивай. Пол человека неизвестен — никаких «один», «одна», «одинок», '
    '«готова», никаких слов в прошедшем роде.'
)

REWRITE_PROMPT = (
    'Ты переформулируешь цель человека в действие. Верни строго JSON '
    '{"kind": "goal", "goal": "...", "steps": [{"title": "...", "days": [1]}, '
    '{"title": "...", "days": [2]}, {"title": "...", "days": [3]}], "guessed": false}, '
    'без текста вне JSON. '
    'goal — то же желание человека, но как конкретное действие, которое можно сделать: '
    'вместо «перестать прокрастинировать» — например «начинать важное дело сразу после завтрака». '
    'В goal не должно быть «не», «перестать», «бросить», «хватит», «прекратить» и абстракций '
    '«повысить», «улучшить», «стать лучше», «наладить» — только конкретное действие '
    'из обычной жизни, 2-5 слов. '
    'steps — ровно те же шаги человека, без изменений: те же title и те же days. '
    'Не придумывай новых занятий. Не хвали, не советуй, не оценивай. '
    'Пол человека неизвестен — никаких слов с родом.'
)


def load_api_key():
    if not ENV_PATH:
        print('MY12_ENV_PATH is not set: server answers 503, app falls back to drafts')
        return None
    try:
        text = open(ENV_PATH, encoding='utf-8').read()
    except OSError:
        return None
    match = re.search(r'^GROQ_API_KEY=(.+)$', text, re.M)
    if not match:
        return None
    return match.group(1).strip().strip('"').strip("'")


API_KEY = load_api_key()
if not API_KEY:
    print('GROQ_API_KEY not found: server answers 503, app falls back to drafts')


def normalize_draft(value):
    if isinstance(value, dict) and 'kind' not in value:
        if 'goal' in value:
            draft = {'kind': 'goal', 'goal': value.get('goal'), 'steps': value.get('steps')}
            if isinstance(value.get('guessed'), bool):
                draft['guessed'] = value['guessed']
            return draft
        if 'message' in value:
            return {'kind': 'message', 'message': value.get('message')}
    return value


# расписание живёт только в поле days: название с «пн», «вторник», «каждый день» — невалидно
DAY_TITLE_RE = re.compile(
    r'(?<!\w)(пн|вт|ср|чт|пт|сб|вс|понедельник|вторник|среда|среду|четверг|четвергу|'
    r'пятница|пятницу|суббота|субботу|воскресенье|каждый\s+день|ежедневно|по\s+будням|'
    r'по\s+выходным|раз\s+в\s+неделю)(?!\w)',
    re.I,
)


def is_valid_days(days):
    if not isinstance(days, list) or not (1 <= len(days) <= 7):
        return False
    seen = set()
    for day in days:
        if isinstance(day, bool) or not isinstance(day, int) or not (1 <= day <= 7) or day in seen:
            return False
        seen.add(day)
    return True


# цель-запрет («перестать прокрастинировать», «не опаздывать») — не действие
NEGATION_RE = re.compile(
    r'^\s*(перестать|перестань|перестану|бросить|бросаю|брось|избавиться|избавлюсь|'
    r'хватит|прекратить|прекращу|прекрати)\b|^\s*не\s+\S',
    re.I,
)

# абстракция без конкретного действия («повысить продуктивность») — цель не видна
ABSTRACT_RE = re.compile(
    r'(повысить|улучшить|улучшать|стать\s+лучше|наладить|налаживать)',
    re.I,
)

# дни решает код, не модель: человек назвал дни — days не трогаем; не назвал — свои DEFAULT_DAYS
DAY_WORDS_RE = re.compile(
    r'(?<!\w)(пн|вт|ср|чт|пт|сб|вс)(?!\w)|понедельн|вторник|сред[ауые]|четверг|пятниц|'
    r'суббот|воскресень|каждый\s+день|ежедневно|по\s+будням|по\s+выходным',
    re.I,
)

# разнесённые по неделе будни: три подхода с роздыхом, подряд — хуже для привычки
DEFAULT_DAYS = [1, 3, 5]


def is_valid_step(step):
    if not isinstance(step, dict):
        return False
    title = step.get('title')
    if not isinstance(title, str) or not title.strip() or len(title) > 160:
        return False
    if DAY_TITLE_RE.search(title):
        return False
    return is_valid_days(step.get('days'))


def is_valid_draft(value):
    if not isinstance(value, dict):
        return False
    kind = value.get('kind')
    if kind == 'goal':
        goal = value.get('goal')
        steps = value.get('steps')
        if not isinstance(goal, str) or not goal.strip() or len(goal) > 80:
            return False
        if not isinstance(steps, list) or not (1 <= len(steps) <= 3):
            return False
        return all(is_valid_step(step) for step in steps)
    if kind == 'step':
        return is_valid_step(value)
    if kind == 'message':
        message = value.get('message')
        return isinstance(message, str) and bool(message.strip()) and len(message) <= 300
    return False


def extract_json(content):
    trimmed = content.strip()
    trimmed = re.sub(r'^```(?:json)?\s*', '', trimmed, flags=re.I)
    trimmed = re.sub(r'\s*```$', '', trimmed)
    return json.loads(trimmed)


def ask_model(answers, system, max_tokens, timeout_s=MODEL_TIMEOUT_S):
    payload = {
        'model': MODEL,
        'temperature': 0.1,
        'max_tokens': max_tokens,
        'reasoning_effort': 'medium',
        'response_format': {'type': 'json_object'},
        'messages': [
            {'role': 'system', 'content': system},
            {'role': 'user', 'content': '\n\n'.join(answers)},
        ],
    }
    request = urllib.request.Request(
        CHAT_URL,
        data=json.dumps(payload).encode('utf-8'),
        headers={
            'Authorization': 'Bearer ' + API_KEY,
            'Content-Type': 'application/json',
            'User-Agent': 'my12weeks-server',
        },
    )
    try:
        with urllib.request.urlopen(request, timeout=timeout_s) as response:
            data = json.loads(response.read().decode('utf-8'))
    except urllib.error.HTTPError as error:
        try:
            detail = error.read().decode('utf-8', 'replace')[:300]
        except OSError:
            detail = ''
        print('groq http', error.code, detail, flush=True)
        return None
    except (urllib.error.URLError, TimeoutError, OSError):
        print('groq: network or timeout', flush=True)
        return None
    try:
        content = data['choices'][0]['message']['content']
        parsed = extract_json(content)
        print('model answer:', content[:300], flush=True)
        return parsed
    except (ValueError, KeyError, TypeError, IndexError):
        print('groq: no JSON in answer:', repr(content[:300]), flush=True)
        return None


CRISIS_WORDS = [
    'не хочу жить',
    'не хочется жить',
    'умереть',
    'убить себя',
    'покончить',
    'себе навред',
    'самоповрежд',
]
MESSAGE_WORDS = [
    'деньги',
    'долг',
    'кредит',
    'болезн',
    'болею',
    'болит',
    'умер',
    'утрата',
    'похорон',
    'уволил',
    'ничего не хочу',
    'не хочется',
]


# ветку выбирают правила сервера, модель получает только промпт своего вида
SPHERE_GUIDES = {
    'Здоровье и энергия': 'обычно работают: еда маленькими переменами — одно изменение за раз, ходьба и домашняя зарядка, сон в одно время, вода перед едой; резкие запреты и «с понедельника менять всю жизнь» не работают',
    'Личное развитие': 'обычно работают: 15 минут в день на навык, пересказ материала своими словами, один видимый результат в неделю; марафоны «с нуля до мастера» не работают',
    'Карьера и реализация': 'обычно работают: час в неделю на важное без срочных, большой материал по кусочкам — по одному блоку, список сделанного в конце недели; «перевернуть карьеру за выходные» не работает',
    'Финансы': 'обычно работают: две недели честного учёта трат без ограничений, автоперевод в копилку в день зарплаты, «сначала тысяча, потом больше»; резкие отказы себе не работают',
    'Отношения': 'обычно работают: регулярное время с близким по расписанию, короткий ежедневный сигнал внимания, разговор без телефонов; «раз на праздник» не работает',
    'Качество жизни': 'обычно работают: один наведённый порядок в неделю, вечер без экранов, свой час по расписанию; генеральная уборка всей жизни за раз не работает',
}
GUIDE_DEFAULT = 'сфера не названа — держи шаги из обычной жизни человека: еда, ходьба, сон, быт, деньги'


def sphere_guide(sphere):
    return SPHERE_GUIDES.get(sphere, GUIDE_DEFAULT)


def pick_prompt(text, sphere=''):
    lower = text.lower()
    guide = sphere_guide(sphere)
    if any(word in lower for word in CRISIS_WORDS) or any(word in lower for word in MESSAGE_WORDS):
        return MESSAGE_PROMPT
    return GOAL_PROMPT.replace('{GUIDE}', guide)


def build_input(answers):
    lines = []
    if answers[0].strip():
        lines.append(f'Тема человека: «{answers[0]}»')
    labels = ['Как сейчас', 'Как хочется', 'Что станет возможным']
    for label, answer in zip(labels, answers[1:]):
        if answer.strip():
            lines.append(f'{label}: «{answer}»')
    return ['\n'.join(lines)]


def run_chain(answers, sphere=''):
    return ask_model(build_input(answers), pick_prompt('\n\n'.join(answers), sphere), 1400)


class Handler(BaseHTTPRequestHandler):
    def do_OPTIONS(self):
        self.send_response(204)
        self._cors()
        self.end_headers()

    def do_POST(self):
        if self.path not in ('/companion/goal', '/companion/step'):
            self._send(404, {'error': 'not found'})
            return
        if not API_KEY:
            self._send(503, {'error': 'no api key'})
            return
        try:
            length = int(self.headers.get('Content-Length', '0'))
            if length <= 0 or length > MAX_BODY_BYTES:
                self._send(400, {'error': 'bad request'})
                return
            body = json.loads(self.rfile.read(length).decode('utf-8'))
        except ValueError:
            self._send(400, {'error': 'bad request'})
            return
        if self.path == '/companion/step':
            goal = body.get('goal')
            if not isinstance(goal, str) or not goal.strip() or len(goal) > 80:
                self._send(422, {'error': 'bad goal'})
                return
            if any(word in goal.lower() for word in CRISIS_WORDS):
                self._send(422, {'error': 'care topic'})
                return
            hint_sphere = body.get('sphere')
            if not isinstance(hint_sphere, str):
                hint_sphere = ''
            hint_sphere = hint_sphere.strip()[:40]
            raw_steps = body.get('steps')
            old_steps = (
                [
                    item.get('title')
                    for item in raw_steps
                    if isinstance(item, dict) and isinstance(item.get('title'), str) and item.get('title').strip()
                ][:6]
                if isinstance(raw_steps, list)
                else []
            )
            hint = ask_model(
                [goal] + old_steps,
                STEP_PROMPT.replace('{GUIDE}', sphere_guide(hint_sphere)),
                600,
            )
            if not isinstance(hint, dict):
                self._send(502, {'error': 'invalid draft'})
                return
            hint = normalize_draft(hint)
            if not is_valid_draft(hint):
                print('invalid step hint:', hint, flush=True)
                self._send(502, {'error': 'invalid draft'})
                return
            title = hint['title'].strip().rstrip('.')
            # дни решает код, не модель: назвал — не трогаем; не назвал — свои пн·ср·пт
            days_named = DAY_WORDS_RE.search(goal) or any(DAY_WORDS_RE.search(s) for s in old_steps)
            if not days_named:
                hint['days'] = DEFAULT_DAYS
            self._send(
                200,
                {'kind': 'step', 'title': title, 'days': hint['days'], 'daysSource': 'words' if days_named else 'default'},
            )
            return
        raw = body.get('answers')
        if not isinstance(raw, list):
            self._send(422, {'error': 'empty answers'})
            return
        # позиции фиксированы: 0 тема, 1 как сейчас, 2 как хочется, 3 что станет возможным, 4 пересказ
        answers = [item.strip() if isinstance(item, str) else '' for item in raw][:5]
        if not any(answers):
            self._send(422, {'error': 'empty answers'})
            return
        sphere = body.get('sphere')
        if not isinstance(sphere, str):
            sphere = ''
        sphere = sphere.strip()[:40]
        draft = normalize_draft(run_chain(answers, sphere))
        if not is_valid_draft(draft):
            # модель не собрала черновик; вход-запрет или абстракция — слова человека как есть
            if any(NEGATION_RE.search(item.lower()) or ABSTRACT_RE.search(item.lower()) for item in answers):
                # запрет не цель: берём «как хочется» — из желаемого шаг собрать можно
                wish = answers[2] if len(answers) > 2 else ''
                own = next(
                    (
                        item
                        for item in answers
                        if NEGATION_RE.search(item.lower()) or ABSTRACT_RE.search(item.lower())
                    ),
                    answers[0],
                )
                if wish.strip():
                    own = wish
                self._send(
                    200,
                    {
                        'kind': 'goal',
                        'goal': own.strip().rstrip('.')[:80],
                        'steps': [],
                        'guessed': False,
                        'negated': True,
                        'daysSource': 'words' if any(DAY_WORDS_RE.search(item) for item in answers) else 'default',
                    },
                )
                return
            print('invalid draft:', draft, flush=True)
            self._send(502, {'error': 'invalid draft'})
            return
        if draft['kind'] == 'goal':
            guessed = draft.get('guessed')
            if not isinstance(guessed, bool):
                guessed = True
            # цель-запрет («перестать…», «не опаздывать») или абстракция («повысить продуктивность») —
            # один повторный вызов «как действие»; не вышло — слова человека как есть с меткой negated
            goal_text = str(draft['goal']).lower()
            negated = bool(NEGATION_RE.search(goal_text) or ABSTRACT_RE.search(goal_text))
            if negated:
                rewrite = normalize_draft(
                    ask_model([draft['goal']] + answers, REWRITE_PROMPT, 900, timeout_s=6.5)
                )
                rewrite_goal = str(rewrite.get('goal', '')).lower() if isinstance(rewrite, dict) else ''
                if (
                    is_valid_draft(rewrite)
                    and rewrite.get('kind') == 'goal'
                    and not NEGATION_RE.search(rewrite_goal)
                    and not ABSTRACT_RE.search(rewrite_goal)
                ):
                    draft = rewrite
                    negated = False
                else:
                    # человек не просил пересказ: цель = «как хочется», если человек её назвал
                    wish = answers[2] if len(answers) > 2 else ''
                    own = next(
                        (item for item in answers if NEGATION_RE.search(item.lower())),
                        answers[0],
                    )
                    draft['goal'] = (wish or own).strip().rstrip('.')[:80]
                    # цель теперь дословно из слов человека — «из общих приёмов» не было
                    guessed = False
                guessed = draft.get('guessed')
                if not isinstance(guessed, bool):
                    guessed = True
            # дни решает код, не модель: назвал — не трогаем; не назвал — свои пн·ср·пт
            days_named = any(DAY_WORDS_RE.search(item) for item in answers)
            if not negated and not days_named:
                for step in draft['steps']:
                    step['days'] = DEFAULT_DAYS
            self._send(
                200,
                {
                    'kind': 'goal',
                    'goal': draft['goal'].strip(),
                    # negated: своих шагов не показываем — человек назовёт первый сам
                    'steps': []
                    if negated
                    else [
                        {'title': step['title'].strip().rstrip('.'), 'days': step['days']}
                        for step in draft['steps']
                    ],
                    'guessed': guessed,
                    'negated': negated,
                    'daysSource': 'words' if days_named else 'default',
                },
            )
        elif draft['kind'] == 'question':
            self._send(
                200,
                {
                    'kind': 'question',
                    'question': draft['question'].strip(),
                    'options': [option.strip() for option in draft['options']],
                },
            )
        else:
            self._send(200, {'kind': 'message', 'message': draft['message'].strip()})

    def _send(self, status, payload):
        data = json.dumps(payload, ensure_ascii=False).encode('utf-8')
        self.send_response(status)
        self._cors()
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def _cors(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')

    def log_message(self, format, *args):
        return


server = ThreadingHTTPServer((HOST, PORT), Handler)
print('companion server: http://%s:%d/companion/goal' % (HOST, PORT))
server.serve_forever()
