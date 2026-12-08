import json
import sys
import urllib.request

sys.stdout.reconfigure(encoding='utf-8')

URL = 'http://127.0.0.1:5198/companion/goal'


def ask(answers, sphere=''):
    payload = json.dumps({'answers': answers, 'sphere': sphere}, ensure_ascii=False).encode('utf-8')
    request = urllib.request.Request(
        URL,
        data=payload,
        headers={'Content-Type': 'application/json; charset=utf-8'},
    )
    try:
        with urllib.request.urlopen(request, timeout=30) as response:
            return json.loads(response.read().decode('utf-8'))
    except urllib.error.HTTPError as error:
        return {'http_error': error.code, 'body': error.read().decode('utf-8', 'replace')}


cases = [
    ('запрет с желанием', ['перестать прокрастинировать', 'нет низкой дисциплины', 'чтобы было всё по-порядку', 'буду счастлива']),
    ('обычная фраза', ['разобрать вещи', 'разбирать вещи по вторникам и четвергам', 'спокойнее дома', '']),
    ('без дней', ['вещи копятся', 'всё копится', 'чтобы всё было по местам и не искать вещи', '']),
    ('шкаф без слов о днях', ['разобрать шкаф', 'шкаф завален и мешает жить', 'чтобы дома был порядок', 'станет легче дышать и жить']),
]

for name, answers in cases:
    result = ask(answers)
    print('---', name, '→', answers[0])
    print(json.dumps(result, ensure_ascii=False))
