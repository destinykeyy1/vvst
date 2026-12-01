# Портативная сборка для Windows

Скрипт сборки для Windows создаёт самодостаточную папку с исполняемым
файлом приложения, PostgreSQL, фронтендом, шаблонами документов, значком
и ярлыком.

## Требования

- 64-разрядная Windows 10 и Python
- GNU Make, если используются команды Make ниже
- Bun, установленный в `%USERPROFILE%\.bun` или доступный в `PATH`
- Установка PostgreSQL или портативная папка PostgreSQL, содержащая
  `bin`, `lib` и `share`
- Python-зависимости из `requirements-build.txt` (устанавливаются
  скриптом сборки)

## Команды Make

Из корня проекта:

```powershell
make compile
make portable
make stop
```

`make compile` собирает фронтенд и портативный исполняемый файл в
`portable\MilitaryPlanner`. `make portable` запускает его без постоянного
окна командной строки. `make stop` останавливает серверную часть и
PostgreSQL. Альтернативно `make run` запускает портативное приложение.

Для сборки и запуска Docker-версии используйте `make build`, `make run`
и `make stop`.

По умолчанию скрипт собирает фронтенд из `frontend/` и упаковывает
свежую статическую сборку текущих компонентов маршрутов:

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\build_portable.ps1
```

По умолчанию скрипт читает PostgreSQL из соседней папки
`..\MilitaryPlanner\postgres` и записывает пакет в
`portable\MilitaryPlanner`. Если папка отсутствует, скрипт проверяет
`..\MilitaryPlanner-24.11\postgres` и `portable\MilitaryPlanner\postgres`.
Для использования другого дистрибутива PostgreSQL:

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\build_portable.ps1 -PostgresRoot 'C:\PostgreSQL\17'
```

Чтобы упаковать существующую статическую папку `release/` без
пересборки фронтенда, передайте:

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\build_portable.ps1 -UseExistingFrontend
```

## Шаблоны отчётов

Шаблоны Word и Excel находятся в папке `portable\MilitaryPlanner\templates`
рядом с `MilitaryPlanner.exe`. Замените нужный файл, сохранив его имя и
расширение. Следующий экспорт подхватит изменения без перезапуска.

Можно менять оформление, логотипы и постоянный текст. Сохраняйте структуру
таблиц, листов и ячеек, которые заполняет приложение. Например,
`condition-act-template.docx` используется для акта технического состояния,
а `order-template.xlsm` для наряда.

При пересборке в ту же папку изменённые шаблоны переносятся в новую сборку.
Чтобы вернуться к штатному шаблону, удалите изменённый файл из `templates`.
Приложение возьмёт встроенную копию. Папка `_internal` содержит среду Python,
библиотеки и штатные шаблоны. Она нужна для запуска приложения.

## Запуск и остановка

Для первого входа администратора положите локальный файл `secret` рядом с
`MilitaryPlanner.exe`. В файле должна быть одна строка с паролем в UTF-8.
После успешного входа приложение использует хеш пароля в базе, поэтому
файл можно убрать. При запуске из исходников файл читается из корня проекта.
В Docker Compose файл `secret` из корня проекта монтируется в контейнер
backend по пути `/app/secret` только для чтения — просто положите его рядом
с `docker-compose.yml`. В образ файл не встраивается.

Дважды щёлкните `Планирование ВВСТ.lnk` или `MilitaryPlanner.exe`.
Запускатель поднимает отсоединённую фоновую службу, пишет её вывод в
`%LOCALAPPDATA%\MilitaryPlanner\logs\service.log`, открывает браузер и
закрывает собственную консоль после запуска. Данные PostgreSQL хранятся
отдельно в `%LOCALAPPDATA%\MilitaryPlanner\postgres-data`.

Чтобы остановить приложение и его экземпляр PostgreSQL, выполните:

```powershell
.\MilitaryPlanner.exe --stop
```

`launcher.log` фиксирует ошибки запускателя; PostgreSQL пишет свой журнал
сервера в каталог данных. Закрытие стартовой консоли не останавливает ни
одну из служб.
