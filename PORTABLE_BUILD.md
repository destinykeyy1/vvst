# Portable Windows build

The Windows packaging script creates a self-contained folder with the
application executable, PostgreSQL, frontend, document templates, icon, and
shortcut.

## Requirements

- 64-bit Windows 10 and Python
- GNU Make, if using the Make commands below
- Bun installed in `%USERPROFILE%\.bun` or available on `PATH`
- A PostgreSQL installation or portable PostgreSQL folder containing `bin`,
  `lib`, and `share`
- The Python dependencies in `requirements-build.txt` (installed by the build
  script)

## Make commands

From the project root:

```powershell
make compile
make portable
make stop
```

`make compile` builds the frontend and portable executable into
`portable\MilitaryPlanner`. `make portable` starts it without a persistent
command window. `make stop` stops its backend and PostgreSQL.
Alternatively, `make run` starts the portable application.

To build and run the Docker version, use `make build`, `make run`, and
`make stop`.

By default, the script builds the frontend from `frontend/` and packages a
fresh static build of the current route components:

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\build_portable.ps1
```

By default, the script reads PostgreSQL from the adjacent
`..\MilitaryPlanner\postgres` folder and writes the package to
`portable\MilitaryPlanner`. To use another PostgreSQL distribution:

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\build_portable.ps1 -PostgresRoot 'C:\PostgreSQL\17'
```

To package the existing static `release/` folder without rebuilding the
frontend, pass:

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

## Running and stopping

Double-click `Планирование ВВСТ.lnk` or `MilitaryPlanner.exe`. The launcher
starts a detached background service, writes its output to
`%LOCALAPPDATA%\MilitaryPlanner\logs\service.log`, opens the browser, and
closes its own console after startup. PostgreSQL data is kept separately in
`%LOCALAPPDATA%\MilitaryPlanner\postgres-data`.

To stop the application and its PostgreSQL instance, run:

```powershell
.\MilitaryPlanner.exe --stop
```

`launcher.log` records launcher errors; PostgreSQL writes its server log into
its data directory. Closing the startup console does not stop either service.
