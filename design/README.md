# Макеты

У каждой страницы своя папка. В ней один файл FigCraft со всеми ширинами, картинки-эталоны для сверки и описание.

<!-- design:index начало, руками не править -->
| Страница | На сайте | Ширины | Состояние |
|---|---|---|---|
| [Главная](index/) | [index.html](https://appacc77-dotcom.github.io/syntonia-lab/index.html) | 1440, 390, 820, 1024, 1080, 1920 | на сайте, кроме 1920 |
| [Метод](method/) | [method.html](https://appacc77-dotcom.github.io/syntonia-lab/method.html) | 1440, 390, 820, 1024, 1080, 1920 | на сайте, кроме 1920 |
| [Мастера](masters/) | [masters.html](https://appacc77-dotcom.github.io/syntonia-lab/masters.html) | 1440, 390, 820, 1024, 1080, 1920 | на сайте, кроме 1920 |
| [Практики](practice/) | [practice.html](https://appacc77-dotcom.github.io/syntonia-lab/practice.html) | 1440, 390, 820, 1024, 1080, 1920 | на сайте, кроме 1920 |
| [Библиотека](library/) | [library.html](https://appacc77-dotcom.github.io/syntonia-lab/library.html) | 1440, 390, 820, 1024, 1080, 1920 | на сайте, кроме 1920 |
| [Запись](booking/) | [booking.html](https://appacc77-dotcom.github.io/syntonia-lab/booking.html) | 1440, 390, 820, 1024, 1080, 1920 | на сайте, кроме 1920 |
| [Тест состояния](quiz/) | [quiz.html](https://appacc77-dotcom.github.io/syntonia-lab/quiz.html) | 1440, 390, 820, 1024, 1080, 1920 | на сайте, кроме 1920 |
| [Вход](login/) | [login.html](https://appacc77-dotcom.github.io/syntonia-lab/login.html) | — | ждём макет |
| [Кабинет: профиль](account-profile/) | [account-profile.html](https://appacc77-dotcom.github.io/syntonia-lab/account-profile.html) | — | ждём макет |
| [Кабинет: мои практики](account-practices/) | [account-practices.html](https://appacc77-dotcom.github.io/syntonia-lab/account-practices.html) | — | ждём макет |
| [Кабинет: история](account-history/) | [account-history.html](https://appacc77-dotcom.github.io/syntonia-lab/account-history.html) | — | ждём макет |
| [Карточка практики](practice-detail/) | [practice-detail.html](https://appacc77-dotcom.github.io/syntonia-lab/practice-detail.html) | — | ждём макет |
| [Оформление покупки](checkout-confirm/) | [checkout-confirm.html](https://appacc77-dotcom.github.io/syntonia-lab/checkout-confirm.html) | — | ждём макет |
| [Спасибо за заявку](thanks-booking/) | [thanks-booking.html](https://appacc77-dotcom.github.io/syntonia-lab/thanks-booking.html) | — | ждём макет |
| [Спасибо за покупку](thanks-purchase/) | [thanks-purchase.html](https://appacc77-dotcom.github.io/syntonia-lab/thanks-purchase.html) | — | ждём макет |
| [Страница 404](not-found/) | [not-found.html](https://appacc77-dotcom.github.io/syntonia-lab/not-found.html) | — | ждём макет |
| [Условия использования](legal-terms/) | [legal-terms.html](https://appacc77-dotcom.github.io/syntonia-lab/legal-terms.html) | — | ждём макет |
| [Политика конфиденциальности](legal-privacy/) | [legal-privacy.html](https://appacc77-dotcom.github.io/syntonia-lab/legal-privacy.html) | — | ждём макет |
| [Политика возвратов](legal-refund/) | [legal-refund.html](https://appacc77-dotcom.github.io/syntonia-lab/legal-refund.html) | — | ждём макет |
| [Согласие на обработку данных](legal-consent/) | [legal-consent.html](https://appacc77-dotcom.github.io/syntonia-lab/legal-consent.html) | — | ждём макет |
<!-- design:index конец -->

«Кроме 1920» означает, что макет для большого экрана одобрен, но на сайт ещё не перенесён.

## Что в папке страницы

| Файл | Что это |
|---|---|
| `<страница>.figcraft` | макет: рядом рамки всех ширин. Это источник, правится только он |
| `reference/<ширина>.webp` | эталон без потерь, 1 px макета = 1 px картинки. Создаётся командой, руками не менять |
| `preview.jpg` | все ширины на одном листе |
| `README.md` | состояние, размеры, ссылки |

Рядом: [pages.json](pages.json) — список страниц и их состояние, [baseline.json](baseline.json) — принятая разница с сайтом, [fonts/](fonts/) — шрифты макетов.

## Открыть в FigCraft

1. Один раз установить шрифты из [fonts/](fonts/). Без них текст покажется другим шрифтом.
2. Открыть папку страницы, нажать на файл `.figcraft`, затем «Download raw file».
3. Открыть скачанный файл в FigCraft 0.21 или новее. Со скачанным репозиторием файл открывается сразу из папки `design/`.

Ширина рамки задаёт ширину экрана. Две рамки одинаковой ширины в одном файле не допускаются. Первой стоит 1440.

## Изменить макет страницы, которая уже есть

1. Сохранить правку в тот же файл с тем же именем и загрузить его в папку страницы: «Add file › Upload files».
2. Обновить эталоны: `npm run design:refs -- --pages <страница>`.
3. Перенести изменение на сайт и сверить: `npm run design:compare -- --pages <страница>`.

Новый раздел на существующей странице добавляется так же: он рисуется в файле этой страницы на своём месте, во всех нужных ширинах.

## Добавить макет новой страницы

Папки со словами «ждём макет» уже готовы: нужен только файл с именем папки, например `login/login.figcraft`. Для страницы, которой нет в списке:

```
cd site
npm run design:new -- --id payment --name "Оплата" --file ~/Desktop/Оплата.figcraft
```

Что нужно в файле:

- одна страница FigCraft, на ней рамки верхнего уровня, по одной на ширину;
- минимум 1440 и 390. Полный набор: 1440, 390, 820, 1024, 1080, 1920;
- состояния одной ширины (ошибка в форме, пустой список) лежат в отдельном файле `<страница>-states.figcraft` в той же папке. Для них эталоны не создаются;
- настоящие тексты, а не заглушки.

Дальше по порядку:

1. `design:refs` выгружает эталоны, страница получает состояние «макет получен».
2. Страница собирается на сайте из общих шапки, подвала, цветов и эффектов ([docs/ARCHITECTURE.md](../docs/ARCHITECTURE.md)).
3. В `pages.json` заполняется `route`, выполняется `design:compare`, отличия разбираются глазами.
4. После согласия владельца: `design:compare -- --accept`, состояние «на сайте», выпуск версии.

## Попиксельная сверка

Из папки `site/`, после `npm run deploy`:

| Команда | Что делает |
|---|---|
| `npm run design:compare` | все страницы и ширины |
| `npm run design:compare -- --pages booking --widths 1440,390` | выборочно |
| `npm run design:compare -- --url https://appacc77-dotcom.github.io/syntonia-lab/` | опубликованный сайт |
| `npm run design:compare -- --accept` | принять текущую разницу после просмотра |
| `npm run design:index -- --check` | файлы на месте, эталоны соответствуют макетам |

Результат в `.qa/design`: для каждой ширины лист «макет, сайт, отличия» и общий `report.md`.

FigCraft и браузер рисуют буквы немного по-разному, заголовки в FigCraft чуть плотнее. Поэтому сверка показывает небольшой процент отличий и на верной вёрстке. Он записан в `baseline.json`, а ошибкой считается то, что появилось сверх него: другая высота страницы или изменение больше 0,1 пункта в любой полосе высотой 100 px. Так ловятся и мелочи: другой цвет заголовка, межбуквенное расстояние.

Другую высоту командой `--accept` принять нельзя: это расхождение вёрстки, его надо исправить на сайте или в макете. Числа в `baseline.json` сняты в Linux. На Mac буквы сглаживаются иначе, там добавлять `--band 4`. Слабое изменение фотографии (например, прозрачность 90%) сверка может не заметить, картинки проверять глазами.

Пока открыто одно расхождение: «Практики» 820, пункт 21 в [docs/BACKLOG.md](../docs/BACKLOG.md).

Для `design:refs` нужны FigCraft и установленные шрифты. На Mac программа находится сама, в других системах путь задаётся переменной `FIGCRAFT_CLI`.

## Репозиторий открытый

Всё, что лежит в этой папке, видно любому, в том числе до выпуска страницы, и доступно по адресу сайта. Не класть сюда главы книги после кода 3, личные данные и то, что рано показывать.
