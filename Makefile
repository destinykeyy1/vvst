SHELL := bash
.DEFAULT_GOAL := help

BUN ?= $(shell for c in "$$HOME/.bun/bin/bun.exe" "$$(cygpath -u "$$USERPROFILE" 2>/dev/null)/.bun/bin/bun.exe"; do [ -x "$$c" ] && printf '%s' "$$c" && break; done)
RUFF ?= .venv/Scripts/ruff.exe

PORTABLE_OUTPUT ?= portable\MilitaryPlanner
PORTABLE_EXE = $(PORTABLE_OUTPUT)\MilitaryPlanner.exe

.PHONY: help build run compile compilezip portable stop docker-run docker-stop portable-stop format lint fmt-check

help:
	@echo "make build                 Build Docker images"
	@echo "make run                   Start the Docker application"
	@echo "make run PORTABLE=1        Start the portable application"
	@echo "make compile               Build the portable application"
	@echo "make compilezip            Build the portable application and create a zip archive"
	@echo "make portable              Start the portable application"
	@echo "make stop                  Stop Docker services"
	@echo "make stop PORTABLE=1       Stop the portable application"
	@echo "make format                Auto-format frontend (prettier+eslint) and backend (ruff)"
	@echo "make lint                  Run linters without fixing"
	@echo "make fmt-check             Check formatting without writing changes"

build:
	docker compose build

run:
	docker compose up --build -d

stop:
	docker compose down

compile:
	powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\build_portable.ps1 -OutputPath "$(PORTABLE_OUTPUT)" -SkipArchive

compilezip:
	powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\build_portable.ps1 -OutputPath "$(PORTABLE_OUTPUT)"

portable:
	powershell.exe -NoProfile -ExecutionPolicy Bypass -Command "$$exe = '$(PORTABLE_EXE)'; if (-not (Test-Path -LiteralPath $$exe -PathType Leaf)) { throw 'Portable executable not found. Run make compile first.' }; $$exe = (Resolve-Path -LiteralPath $$exe).Path; Start-Process -FilePath $$exe -WorkingDirectory (Split-Path -Parent $$exe) -WindowStyle Hidden"

portable-stop:
	powershell.exe -NoProfile -ExecutionPolicy Bypass -Command "$$exe = '$(PORTABLE_EXE)'; if (-not (Test-Path -LiteralPath $$exe -PathType Leaf)) { throw 'Portable executable not found. Run make compile first.' }; & $$exe --stop; if ($$LASTEXITCODE -ne 0) { exit $$LASTEXITCODE }"

format:
	cd frontend && "$(BUN)" x prettier --write . && "$(BUN)" x eslint . --fix
	"$(RUFF)" format .
	"$(RUFF)" check --fix .

lint:
	cd frontend && "$(BUN)" x eslint .
	"$(RUFF)" check .

fmt-check:
	cd frontend && "$(BUN)" x prettier --check . && "$(BUN)" x eslint .
	"$(RUFF)" format --check . && "$(RUFF)" check .

ifeq ($(PORTABLE),1)
run: portable
stop: portable-stop
else
run: docker-run
stop: docker-stop
endif
