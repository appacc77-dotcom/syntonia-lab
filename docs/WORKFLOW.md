# Порядок выпуска

Git, метки версий, публикация, проверка опубликованного, откат и перенос на боевой сайт. Правила работы: [AGENTS.md](../AGENTS.md). Проверки: [TESTING.md](TESTING.md).

## Репозитории и адреса

| Что | Репозиторий | Адрес |
|---|---|---|
| Рабочая версия | `appacc77-dotcom/syntonia-lab` | https://appacc77-dotcom.github.io/syntonia-lab/ |
| Боевой сайт | `appacc77-dotcom/syntonia-site` | https://appacc77-dotcom.github.io/syntonia-site/ |
| Рукопись книги | `appacc77-dotcom/syntonia-book`, закрытый | не публикуется |

GitHub Pages публикует корень ветки `main` автоматически после каждой отправки. Отдельной ветки для публикации нет.

## Выпуск версии

```sh
cd site
npm run deploy                      # сборка и раскладка в корень репозитория
npm run qa:widths -- --pages all --no-shots
npm run qa:motion
cd ..
git status --short                  # исходники в site/ и результат сборки в корне
git add -A
git commit -m "feat: что изменилось, lab-vN" -m "Co-authored-by: Perplexity <noreply@perplexity.ai>"
git tag lab-vN
git push origin main lab-vN
```

Правила коммита:

- Исходники и результат сборки идут одним коммитом. Коммит без пересборки оставит на сайте старый вид.
- Заголовок по-русски, с приставкой `feat:`, `fix:`, `refactor:` или `docs:`.
- Автор: `appacc77-dotcom`, почта `324147793+appacc77-dotcom@users.noreply.github.com`. Агент добавляет последней строкой `Co-authored-by: Perplexity <noreply@perplexity.ai>`.
- Метка `lab-vN` ставится на каждый опубликованный выпуск, номера идут подряд. Последняя: `git tag | sort -V | tail -1`.
- Правка только документации метку не получает.

## Проверка опубликованного

```sh
gh run list --commit $(git rev-parse HEAD) --json databaseId -q '.[0].databaseId'
gh run watch <номер> --exit-status --interval 5
ls assets/main-*                                   # имена собранных файлов
curl -s https://appacc77-dotcom.github.io/syntonia-lab/ | grep -o 'main-[A-Za-z0-9_-]*\.\(js\|css\)' | sort -u
```

Имена на сайте должны совпасть с именами в `assets/`. Если не совпали, публикация ещё идёт или страница отдана из кэша: повторить через минуту.

Затем прогнать проверку ширин по опубликованному адресу:

```sh
cd site
npm run qa:widths -- --url https://appacc77-dotcom.github.io/syntonia-lab/ --widths 390,820,1024,1440 --no-shots
```

## Откат

Историю не переписывать. Отмена выпуска — новый коммит:

```sh
git revert <SHA>          # один коммит
git revert <SHA1>..<SHA2> # несколько подряд
git push origin main
```

`git revert` возвращает и исходники, и результат сборки, потому что они лежат в одном коммите. Пересобирать не нужно, но стоит убедиться: `cd site && npm run deploy && git status --short` не должен показать изменений.

Вернуться к виду конкретной версии для сравнения, не трогая `main`:

```sh
git worktree add /tmp/lab-v25 lab-v25
```

## Превью перед правкой

Владелец видит изменения до публикации (правило 2 в [AGENTS.md](../AGENTS.md)):

1. Снять «было»: `npm run qa:widths -- --pages <страница> --widths <ширины> --out .qa/before`.
2. Внести правку локально, `npm run deploy`, снять «стало» в `.qa/after`.
3. Собрать картинку «было и стало» из снимков и показать.
4. После согласия: коммит, метка, отправка. При отказе: `git checkout -- . && git clean -fd assets` и вернуться к шагу 2.

Крупные или спорные изменения можно показывать параметром адреса, не меняя вид по умолчанию. Так сделаны режимы сборки карточек `?cards=…` ([EFFECTS.md](EFFECTS.md)).

## Книга

- Сайт читает `book/kody-postroeniya-realnosti.md` при открытии страницы. Правка текста не требует пересборки: достаточно коммита в `main`.
- Перед коммитом: `node site/scripts/check-book.mjs`.
- В открытом репозитории только введение и коды 1–3. Полная рукопись остаётся в закрытом `syntonia-book`.
- Разметка файла: [book/README.md](../book/README.md).

## Перенос на боевой сайт

Состояние: **на паузе**. Запрошен владельцем после lab-v25 и остановлен им же до разбора планшетных ширин. В `syntonia-site` ничего не менялось. Возобновлять только после прямого подтверждения.

Порядок, когда подтверждение получено:

1. Убедиться, что переносимая версия прошла критерии приёмки из [TESTING.md](TESTING.md#критерии-приёмки-выпуска), включая проверку на настоящих устройствах.
2. Склонировать `syntonia-site`, поставить на текущем состоянии метку `pre-lab-vN` для отката.
3. Перенести из `syntonia-lab`: папку `site/` (без `node_modules`, `dist`, `.ssr`, `.qa`, `.gates`), `book/`, `docs/`, `AGENTS.md`.
4. Заменить адрес публикации с `/syntonia-lab` на адрес боевого сайта в файлах:
   - `site/scripts/publish.mjs`: `SITE_URL`, `BASE_PATH`;
   - `site/data/seo.json`;
   - `site/scripts/check-dist.mjs`;
   - `site/scripts/gates/live.mjs`;
   - `site/package.json`;
   - `README.md`, ссылки в `docs/`.
   Проверка: `rg -n "syntonia-lab" --glob '!assets' --glob '!*.html'` не должна ничего найти.
5. Решить с владельцем три вопроса и записать ответы:
   - открывать ли сайт поисковикам (сейчас стоит `noindex`);
   - куда отправлять заявки (`site/data/form-config.json`: поставить `demo: false`; при `endpoint: null` форма открывает готовое письмо на `hello@syntonia.com` в почтовой программе);
   - записи подарочных практик: вписать файлы в `site/data/gift-audio.json` (страница `gift.html` готова).
6. `cd site && npm ci && npm run deploy`, затем полный прогон проверок.
7. Показать владельцу снимки 390, 820, 1024, 1440 px боевой сборки.
8. Коммит, метка `site-vN`, отправка, проверка опубликованного.
9. Откат при проблеме: `git revert` до `pre-lab-vN`.

Чего не делать при переносе: не переносить историю коммитов рабочей версии, не копировать собранные HTML и `assets/main-*` из `syntonia-lab` (в них зашит другой адрес), не трогать настройки Pages и домен без подтверждения.
