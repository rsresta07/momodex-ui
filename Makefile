ifeq ($(OS),Windows_NT)
	CLEAR := cls
else
	CLEAR := clear
endif

.PHONY: all
all: build

.PHONY: dev
dev:
	npm run dev

.PHONY: build
build:
	npm run build

.PHONY: start
start:
	npm run start

.PHONY: lint
lint:
	npm run lint
