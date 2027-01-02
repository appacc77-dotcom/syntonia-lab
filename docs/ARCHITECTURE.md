# Устройство репозитория

Как собран сайт, какие в нём слои и что откуда берётся. Правила работы: [AGENTS.md](../AGENTS.md). Ширины и масштаб: [RESPONSIVE.md](RESPONSIVE.md).

## Главное за минуту

- Разметка страниц получена из Figma под ширину 1440 px и лежит в `site/src/generated`. Её не правят.
- Всё, что отличает сайт от статичного макета, лежит слоями поверх: телефонная вёрстка, полировка, масштаб, интерактив, эффекты.
- Сборка превращает React в готовые HTML-страницы и раскладывает их в корень репозитория. GitHub Pages публикует корень ветки `main`.
- Исходники и результат сборки лежат в одном репозитории и попадают в один коммит.

## Папки

```
syntonia-lab/
├── AGENTS.md            инструкция для агента
├── README.md            краткое описание и версии
├── docs/                документация
├── book/                публичный фрагмент книги (читалка берёт файл при открытии страницы)
├── site/                исходники: React, Vite, скрипты
│   ├── src/
│   │   ├── generated/   разметка из Figma, не править
│   │   ├── interactive/ живые компоненты, эффекты, читалка, меню
│   │   ├── base.css     общие правила поверх макета
│   │   ├── mobile.css   телефонная вёрстка, до 860 px
│   │   ├── polish.css   тон, типографика, структура
│   │   ├── layouts.css  планшетная вёрстка основных страниц, 601–1199 px
│   │   ├── scale.css    пропорциональный масштаб, создаёт команда
│   │   ├── main.jsx     вход в браузере, порядок подключения стилей
│   │   ├── App.jsx      выбор страницы по адресу
│   │   └── entry-server.jsx  вход для статической генерации
│   ├── data/            маршруты, SEO, варианты картинок, правки текста макета
│   ├── scripts/         сборка, публикация, расчёты, проверки
│   ├── public/          шрифты, значки, картинки для соцсетей
│   ├── media-originals/ исходники картинок до цветокоррекции
│   ├── dist/, .ssr/     результат сборки, в git не попадает
│   └── .qa/, .gates/    отчёты проверок, в git не попадают
├── index.html, *.html, library/*.html   опубликованные страницы (результат сборки)
├── 404.html             копия not-found.html с абсолютными путями
├── assets/              картинки и собранные main-*.js, main-*.css
├── fonts/, icons/, social/               опубликованные шрифты, значки, соцпревью
└── .nojekyll            GitHub Pages отдаёт файлы как есть
```

В корне нельзя ничего править руками: файлы перезаписывает `npm run deploy`.

## Слои и порядок стилей

Порядок подключения задан в `site/src/main.jsx`. Позднее правило побеждает раннее при равной специфичности.

| № | Файл | Слой | Кто пишет |
|---|---|---|---|
| 1 | `fonts.css` | подключение шрифтов | вручную |
| 2 | `generated/theme.css`, `font-metrics.css`, `vector-*.css`, `practice-arrows.css`, `quiz-overrides.css` | цвета, метрики шрифтов, векторные значки из макета | конвейер Figma, на паузе |
| 3 | `base.css` | общие правила: скрытый текст для дикторов, фоны на широких экранах, ссылка «к содержанию» | вручную |
| 4 | `mobile.css` | телефонная вёрстка, `@media (max-width: 860px)` | вручную |
| 5 | `polish.css` | тон, типографика, структура (lab-v25) | вручную |
| 6 | `scale.css` | масштаб между опорными ширинами | `npm run scale:fit` |
| 7 | `layouts.css` | планшетная вёрстка семи основных страниц, 601–1199 px | вручную |
| 8 | `interactive/styles/motion.css` | базовое движение | вручную |
| 9 | `interactive/navigation/site-links.css` | якоря, сообщения, появление страницы | вручную |

Стили компонентов (`SiteHeader.css`, `SiteFooter.css`, `MenuPanel.css`, `effects/*.css`, `reader.css`) подключаются из своих компонентов.

## Страница изнутри

```
body
└── #root
    ├── a.skip-link                 «Перейти к содержанию»
    └── div.m3-page-reveal          растворение при переходе между страницами
        └── div.fx (display: contents)   корень эффектов, SiteEffects.jsx
            ├── main#main
            │   ├── div.site-header-place > header.site-header   шапка, position: fixed
            │   ├── секции страницы с атрибутами data-node
            │   └── footer.site-footer
            └── i.fx-line           полоса прогресса чтения
```

- `data-node` — номер узла Figma. По нему блоки адресуются в стилях, эффектах и отчётах проверок. Номера стабильны, пока не пересобирается разметка из Figma.
- Панель меню рисуется в `body` (портал), а не внутри `main`. Поэтому на неё не действует масштаб страницы.
- Читалка использует `main.reader` со своими `.reader-header` и `.reader-bar` (закреплена сверху). Шапка и подвал в ней те же.
- Размеры в разметке из Figma заданы только в px. Единиц `vw` и `vh` там нет, поэтому страница масштабируется целиком без перекосов.

## Сгенерированное и живое

`site/src/generated/pages/<страница>.jsx` собирает страницу из секций `generated/pages/<страница>/SectionNN.jsx`. Там, где нужен интерактив, секция заменена компонентом из `site/src/interactive`:

| Что | Где |
|---|---|
| Шапка, подвал | `interactive/components/SiteHeader.jsx`, `SiteFooter.jsx` |
| Меню и кабинет | `interactive/navigation/MenuPanel.jsx`, пункты в `menu.js` |
| Вкладки форматов на главной | `interactive/components/FormatSlider.jsx`, тексты в `content/formats.js` |
| Лента отзывов «Голоса» | `interactive/components/VoiceSlider.jsx`, тексты в `content/voices.js` |
| Лента практик | `interactive/components/PracticeSlider.jsx`, `practiceCards.jsx` |
| Раскрывающиеся списки | `interactive/components/Accordion.jsx`, `FounderAccordion.jsx`, вопросы в `content/faq.js` |
| Карточки пакетов на «Практиках» | `interactive/components/PackageCards.jsx`, вид в `polish.css` |
| Запись | `interactive/components/BookingForm.jsx`, `BookingFormats.jsx`, `bookingPanels.jsx`; настройки в `data/form-config.json` |
| Тест | `interactive/components/QuizWizard.jsx`, итог в `QuizResult.jsx`; вопросы в `content/quiz.js`, коды, тексты и правило подсчёта в `content/quizCodes.js` |
| Предложение после теста | цены в `content/quizOffer.js`, карточка в `components/QuizResult.jsx`, заказ на странице оплаты в `components/CheckoutOrder.jsx` (`?code=pain&offer=quiz`) |
| Подарок после теста | `interactive/pages/gift/GiftPage.jsx`, плеер `components/AudioPlayer.jsx`; код берётся из адреса `gift.html?code=pain`, какая бесплатная практика ему подходит: `content/quizGift.js`; тексты и запись практики: `content/freePractices.js`, файлы записей в `site/public/audio/` |
| Плеер | `interactive/components/AudioPlayer.jsx`, вид `mini` для списков кабинета. Пока везде одна тестовая запись: `content/testAudio.js`, файл `site/public/audio/test-forest.mp3` ([Forest and Stream #1](https://bigsoundbank.com/forest-and-stream-1-s2713.html), Pierre Sibanarco, CC0; отрезок 1:16) |
| Личный кабинет | `interactive/pages/account/`, вид в `account.css`, пример данных в `content/account.js`. Сервера входа нет: формы ничего не отправляют, имя и покупки вымышленные. Пустые виды: `?state=empty`; коллекция `account-package.html?id=full-life` или `codes`; практика `practice-detail.html?id=pain` |
| Оплата | согласия и кнопка: `interactive/components/CheckoutConsent.jsx` |
| Фото перед вопросами | `interactive/components/PhotoLine.jsx` |
| Читалка | `interactive/reader/BookReaderPage.jsx`, `markdown.js`, `reader.css` |
| Эффекты | `interactive/effects/SiteEffects.jsx`, `useSoftPairs.js`, `cardPreview.js` и стили рядом |
| Растворение страниц | `interactive/components/PageReveal.jsx` |
| Ссылки с учётом вложенности адреса | `interactive/links.jsx` (`useHref`) |

Точечные правки разметки из Figma (ссылки, `<main>`, `<header>`, `<h1>`) делает `scripts/apply-site-patches.mjs`. Его запускают только после пересборки разметки из Figma.

## Страницы

42 адреса, список в `site/data/routes.json`. Заголовки и описания в `site/data/seo.json`.

| Группа | Страницы |
|---|---|
| Основные | `index`, `method`, `masters`, `practice`, `library`, `booking`, `quiz`, `gift` |
| Книга | `library/book` (читалка), `library/book-chapter-intro`, `library/book-chapter`, `library/book-chapter-story`, `library/book-chapter-technique` |
| Кабинет и покупка | `login`, `account-profile`, `account-practices`, `account-history`, `account-package`, `checkout-confirm`, `thanks-booking`, `thanks-purchase`, `practice-detail` |
| Правовые | `legal-terms`, `legal-privacy`, `legal-consent`, `legal-refund` |
| Служебные | `not-found`, `404` |

Старые адреса глав `book-chapter-story` и `book-chapter-technique` перенаправляют в читалку на нужную главу (`OLD_PAGES` в `BookReaderPage.jsx`).

## Сборка

`npm run build` выполняет по порядку и останавливается на первой ошибке:

1. `header-fit.mjs --check` — расчёт ширин шапки свежий.
2. `scale-fit.mjs --check` — `scale.css` соответствует параметрам.
3. `check-book.mjs` — файл книги читается, картинки на месте.
4. `vite build` — клиентская сборка, по HTML-входу на адрес.
5. `vite build --config vite.ssr.config.js` — сборка для генерации.
6. `ssg.mjs` — готовая разметка каждой страницы вписывается в её HTML.
7. `check-meta.mjs` — у каждой страницы есть заголовок, описание, соцпревью.
8. `check-dist.mjs` — все страницы на месте, один `main-*.js` и один `main-*.css`, нет путей от корня домена, скрипт не тяжелее 300 КБ в сжатом виде.

`npm run deploy` = `build` + `publish.mjs`:

- копирует HTML, CSS, JS из `site/dist` в корень репозитория;
- переименовывает ссылки на картинки по `site/asset-map.json`;
- делает пути относительными, чтобы сайт работал под `/syntonia-lab/`;
- вписывает canonical, og:url, og:image, robots, структурированные данные по `SITE_URL`;
- создаёт `404.html` с абсолютными путями;
- подставляет лёгкие копии картинок и телефонные варианты (`media-rewrite.mjs`);
- удаляет прежние `main-*.js` и `main-*.css`.

Ничего не отправляет в GitHub: это делает `git push`.

## Картинки

- Исходные картинки лежат в `assets/` и не изменяются.
- `scripts/optimize-media.mjs` для каждой картинки тяжелее 40 КБ создаёт `<имя>-d.webp` (до 2200 px, для компьютера и планшета) и `<имя>-m.webp` (до 1080 px, для телефона). Список копий: `site/data/media-variants.json`.
- `scripts/media-rewrite.mjs` при публикации подставляет копии. Телефонные копии отдаются до 600 px включительно. Планшет в книжной ориентации получает большие копии: он показывает телефонную вёрстку увеличенной.
- Первая картинка страницы подгружается заранее, остальные по мере прокрутки.
- Тёплая цветокоррекция двух первых экранов: `scripts/warm-grade.py`, исходники в `site/media-originals/`. Порядок в [POLISH.md](POLISH.md).

## Шрифты

| Шрифт | Где |
|---|---|
| Literata | заголовки |
| Golos Text | основной текст и интерфейс |
| Lora | читалка |
| Great Vibes | рукописные акценты |
| Hurricane | только подпись «by Ekaterina Lebedeva» на главной |
| Cormorant Garamond | отдельные надписи макета |

Файлы в `site/public/fonts`, подключение в `site/src/fonts.css`, метрики для запасных шрифтов в `generated/font-metrics.css`.

## Цвета

Переменные заданы в `generated/theme.css` и уточнены в `polish.css`.

| Переменная | Значение | Назначение |
|---|---|---|
| `--color-bg-page` | #FBF8F1 | фон страницы |
| `--color-bg-surface` | #F4EEE3 | подложки |
| `--color-bg-muted` | #E1D6C6 | приглушённые подложки |
| `--color-bg-dark` | #2D2822 | тёмные панели |
| `--color-bg-inverse` | #3A3323 | шапка, подвал |
| `--color-text-heading` | #3A2214 | заголовки |
| `--color-text-primary` | #433D34 | текст |
| `--color-text-deep` | #6B6357 | приглушённый текст |
| `--color-accent` | #5A5A36 | кнопки |
| `--color-accent-muted` | #8A8560 | второстепенные акценты |
| золотая нить | #D8BC83 | линии, подложки карточек |

## Проверки в репозитории

| Команда | Что проверяет | Нужно |
|---|---|---|
| `npm run qa:widths` | вёрстку на сетке ширин | Chromium, для Safari — WebKit |
| `npm run qa:motion` | движение, шапку, меню | то же |
| `npm run gate:a11y` | доступность | ничего |
| `npm run gate`, `gate:golden`, `gate:contract`, `golden` | попиксельную сверку с эталоном Figma на 1440 px | папку эталона `M2_REFERENCE` из конвейера; конвейер на паузе, эталона в репозитории нет |

Страницы `masters` и `practice` исключены из сверки с эталоном: на них скрыты блоки (`scripts/gates/manual-hidden.mjs`).

## Что зависит от адреса публикации

При смене репозитория или домена правятся: `site/scripts/publish.mjs` (`SITE_URL`, `BASE_PATH`), `site/data/seo.json`, `site/scripts/check-dist.mjs`, `site/scripts/gates/live.mjs`, `site/package.json`, `README.md`. Подробно: [WORKFLOW.md](WORKFLOW.md#перенос-на-боевой-сайт).
