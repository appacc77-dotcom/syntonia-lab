// Подбор результата теста. Порядок кодов в строке = порядок вариантов ответа в quiz.js.
// Правило: каждый ответ даёт одно очко своему коду, побеждает код с наибольшим числом очков.
// При равенстве решает ответ на вопрос 8 («что сейчас важнее всего»), затем 9, 7, 6 и так до первого.
const MAP = [
  'lost indig pain anger pride fear warm',
  'anger indig pain fear pride lost warm',
  'pain anger fear pride indig lost warm',
  'fear pain pride anger indig lost warm',
  'pain anger pride indig fear lost warm',
  'pride pain anger fear indig lost warm',
  'pain anger fear indig pride lost warm',
  'pain anger fear indig pride lost warm',
  'pain anger fear indig pride lost warm',
].map((row) => row.split(' '))
const TIE_ORDER = [7, 8, 6, 5, 4, 3, 2, 1, 0]

export const CODES = {
  warm: {
    name: 'Код Тепла',
    subtitle: 'Активация',
    art: 'bg-[url(/assets/img-670a74b293.webp)]',
    text: [
      'Сейчас ты в контакте с собой. Даже когда непросто, внутри остаётся опора, и тебе не нужно защищаться.',
      'Следующий шаг: укрепить это тепло и жить из него свободнее.',
    ],
  },
  pain: {
    name: 'Код Боли',
    subtitle: 'Возвращение к себе',
    art: 'bg-[url(/assets/img-5198af3c92.webp)]',
    text: [
      'Внутри есть то, что давно болит и не отпускает. Ты чаще молчишь об этом и несёшь всё в себе.',
      'Следующий шаг: мягко принять эту боль, чтобы она перестала управлять выбором.',
    ],
  },
  fear: {
    name: 'Код Страха',
    subtitle: 'Право двигаться вперёд',
    art: 'bg-[url(/assets/img-b27c13532a.webp)]',
    text: [
      'Ты отступаешь там, где тебе важно пройти. Внутри звучит: «А вдруг снова не получится».',
      'Следующий шаг: вернуть движение и выбирать самой, а не из страха.',
    ],
  },
  anger: {
    name: 'Код Гнева',
    subtitle: 'Сила без борьбы',
    art: 'bg-[url(/assets/img-e3e51703ce.webp)]',
    text: [
      'В тебе много силы, но она уходит на борьбу. Ты вспыхиваешь раньше, чем успеваешь выбрать ответ.',
      'Следующий шаг: направить эту энергию в созидание и ясность.',
    ],
  },
  indig: {
    name: 'Код Негодования',
    subtitle: 'Перестать спорить с прошлым',
    art: 'bg-[url(/assets/img-1e871058d3.webp)]',
    text: [
      'Внутри продолжается спор с тем, что было несправедливо. Мысли снова возвращаются к этой истории.',
      'Следующий шаг: закончить внутренний спор и освободить место для настоящего.',
    ],
  },
  pride: {
    name: 'Код Гордыни',
    subtitle: 'Выход из внутреннего холода',
    art: 'bg-[url(/assets/img-6982a1c5cc.webp)]',
    text: [
      'Ты держишь лицо и справляешься без чьей-либо помощи. За этим контролем бывает холодно и одиноко.',
      'Следующий шаг: смягчить дистанцию и вернуть живой контакт.',
    ],
  },
  lost: {
    name: 'Код Растерянности',
    subtitle: 'Возвращение ясности',
    art: 'bg-[url(/assets/img-6247a80b50.webp)]',
    text: [
      'Старое уже ушло, новое ещё не настало. Ориентиры сбиваются, и трудно понять, чего ты хочешь.',
      'Следующий шаг: собрать внимание и увидеть один ближайший шаг.',
    ],
  },
}

/** answers: номера выбранных вариантов по порядку вопросов. Возвращает [код, второй код или null]. */
export function quizResult(answers) {
  const picked = answers.map((answer, question) => MAP[question][answer])
  const score = {}
  for (const code of picked) score[code] = (score[code] || 0) + 1
  const place = (code) => TIE_ORDER.findIndex((question) => picked[question] === code)
  const ranked = Object.keys(score).sort((a, b) => score[b] - score[a] || place(a) - place(b))
  return [ranked[0], ranked[1] || null]
}
