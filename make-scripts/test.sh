#!/usr/bin/env bash
# Run all unit tests with the Node test runner.
set -euo pipefail

node_bin="${NODE:-node}"
tests="$(find tests -type f -name '*.test.mjs' -print | sort)"
[ -n "$tests" ] || { echo "no tests found" >&2; exit 1; }
# shellcheck disable=SC2086
"$node_bin" --test $tests
