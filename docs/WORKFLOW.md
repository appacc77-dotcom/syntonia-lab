# Порядок выпуска

Git, метки версий, публикация, проверка опубликованного, откат и домен. Правила работы: [AGENTS.md](../AGENTS.md). Проверки: [TESTING.md](TESTING.md).

## Репозитории и адреса

| Что | Репозиторий | Адрес |
|---|---|---|
| Боевой сайт | `appacc77-dotcom/syntonia-lab` | https://syntonia.ru/ |
| Прежний сайт, архив | `appacc77-dotcom/syntonia-site` | https://appacc77-dotcom.github.io/syntonia-site/ |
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
curl -s https://syntonia.ru/ | grep -o 'main-[A-Za-z0-9_-]*\.\(js\|css\)' | sort -u
```

Имена на сайте должны совпасть с именами в `assets/`. Если не совпали, публикация ещё идёт или страница отдана из кэша: повторить через минуту.

Затем прогнать проверку ширин по опубликованному адресу:

```sh
cd site
npm run qa:widths -- --url https://syntonia.ru/ --widths 390,820,1024,1440 --no-shots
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

## Публикация на syntonia.ru

Боевой сайт публикуется прямо из `syntonia-lab`, решение владельца от 2026-12-30. Перенос в `syntonia-site` отменён, тот репозиторий остаётся архивом. Каждая отправка в `main` сразу видна посетителям, поэтому превью и подтверждение обязательны до неё.

- Домен: файл `CNAME` в корне репозитория (не удалять) и настройка Pages.
- DNS у REG.RU: четыре A-записи `@` на 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153 и CNAME `www` на `appacc77-dotcom.github.io.`
- Почта hello@syntonia.ru на «Почта-1» REG.RU: записи MX, SPF, DKIM и DMARC не трогать.
- Адрес сайта в сборке: `SITE_URL` и `BASE_PATH` в `site/scripts/publish.mjs`.
- `noindex` стоит на всех страницах, снимать только с согласия владельца.
- Откат: `git revert` до нужной метки `lab-vN`.
- Ветка `hosting`: только готовый сайт, без исходников. Из неё будет публиковать Tuqo (подключение начато 2026-12-30, домен пока на GitHub Pages). Обновить после коммита в `main`: `bash site/scripts/publish-hosting.sh`. Руками ветку не править.
