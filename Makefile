# Commands only. Keep every target in this file so shell completion finds it.
# Logic that needs more than one line lives in make-scripts/<action>.sh.
.POSIX:

NODE = node
SCRIPTS = make-scripts/*.sh

all: test

help: ## Show this help
	@grep -E '^[a-z0-9-]+:.*## ' Makefile | awk -F ':.*## ' '{ printf "make %-12s %s\n", $$1, $$2 }'

install: ## Link the harness into the global OpenCode folder
	@bash make-scripts/install.sh install

uninstall: ## Remove the links of the harness
	@bash make-scripts/install.sh uninstall

check: ## Report each link that is missing or broken
	@bash make-scripts/install.sh check

lint: ## Syntax-check shell scripts (bash -n)
	@for f in $(SCRIPTS); do bash -n "$$f" || exit 1; done

test: lint ## Run lint and all unit tests
	@NODE="$(NODE)" make-scripts/test.sh

hooks: ## Install the git pre-push hook
	git config core.hooksPath .githooks
	@echo "pre-push hook installed (.githooks/pre-push)"

.PHONY: all help install uninstall check lint test hooks
