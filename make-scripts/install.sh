#!/usr/bin/env bash
# Link the harness into the global OpenCode folder, remove the links, or check them.
# This script creates and removes symbolic links only. It writes no configuration file.
set -euo pipefail

action="${1:-}"
repo="$(cd "$(dirname "$0")/.." && pwd -P)"
dest_root="${XDG_CONFIG_HOME:-$HOME/.config}/opencode"

# Print one "source<TAB>link path" line for each item that the harness installs.
expected() {
  local src
  for src in "$repo"/skills/oc-*/; do
    [ -d "$src" ] || continue
    src="${src%/}"
    printf '%s\t%s\n' "$src" "$dest_root/skills/$(basename "$src")"
  done
  for src in "$repo"/agents/*.md; do
    [ -f "$src" ] || continue
    printf '%s\t%s\n' "$src" "$dest_root/agents/$(basename "$src")"
  done
  for src in "$repo"/commands/*.md; do
    [ -f "$src" ] || continue
    printf '%s\t%s\n' "$src" "$dest_root/commands/$(basename "$src")"
  done
}

# State of a link path: absent, correct, broken, own (ours, wrong source), foreign.
link_state() {
  local src="$1" dest="$2" current
  if [ -L "$dest" ]; then
    current="$(readlink "$dest")"
    case "$current" in
      "$src") if [ -e "$dest" ]; then printf 'correct'; else printf 'broken'; fi ;;
      "$repo"/*) if [ -e "$dest" ]; then printf 'own'; else printf 'broken'; fi ;;
      *) printf 'foreign' ;;
    esac
    return 0
  fi
  if [ -e "$dest" ]; then printf 'foreign'; else printf 'absent'; fi
}

# Print each link into this repository that the harness does not install now.
stale() {
  local dir dest want
  want="$(expected | cut -f2)"
  for dir in skills agents commands; do
    [ -d "$dest_root/$dir" ] || continue
    for dest in "$dest_root/$dir"/*; do
      [ -L "$dest" ] || continue
      case "$(readlink "$dest")" in
        "$repo"/*) ;;
        *) continue ;;
      esac
      grep -Fxq -- "$dest" <<<"$want" || printf '%s\n' "$dest"
    done
  done
}

print_fragment() {
  cat <<'FRAGMENT'

Paste this into opencode.json and start OpenCode again.

{
  "instructions": [".ai/standards/*.md"],
  "agents": {
    "lens":    { "model": "<provider>/<cheap model>" },
    "review":  { "model": "<provider>/<strong model>" },
    "general": { "model": "<provider>/<mid model>" }
  }
}
FRAGMENT
}

do_install() {
  local src dest state
  # Check all link paths before the first change.
  while IFS=$'\t' read -r src dest; do
    state="$(link_state "$src" "$dest")"
    if [ "$state" = foreign ]; then
      echo "install: $dest exists and is not a link into $repo" >&2
      exit 1
    fi
  done < <(expected)
  mkdir -p "$dest_root/skills" "$dest_root/agents" "$dest_root/commands"
  while IFS=$'\t' read -r src dest; do
    state="$(link_state "$src" "$dest")"
    [ "$state" = correct ] && continue
    [ "$state" = absent ] || rm "$dest"
    ln -s "$src" "$dest"
    echo "linked $dest"
  done < <(expected)
  while IFS= read -r dest; do
    rm "$dest"
    echo "removed $dest"
  done < <(stale)
  print_fragment
}

do_uninstall() {
  local dir dest current
  for dir in skills agents commands; do
    [ -d "$dest_root/$dir" ] || continue
    for dest in "$dest_root/$dir"/*; do
      [ -L "$dest" ] || continue
      current="$(readlink "$dest")"
      case "$current" in
        "$repo"/*) rm "$dest"; echo "removed $dest" ;;
      esac
    done
  done
}

do_check() {
  local src dest state failed=0
  while IFS=$'\t' read -r src dest; do
    state="$(link_state "$src" "$dest")"
    case "$state" in
      correct) ;;
      absent) echo "missing: $dest"; failed=1 ;;
      *) echo "$state: $dest"; failed=1 ;;
    esac
  done < <(expected)
  while IFS= read -r dest; do
    echo "stale: $dest"
    failed=1
  done < <(stale)
  [ "$failed" -eq 0 ] && echo "all links are correct"
  return "$failed"
}

case "$action" in
  install) do_install ;;
  uninstall) do_uninstall ;;
  check) do_check ;;
  *) echo "usage: install.sh install|uninstall|check" >&2; exit 2 ;;
esac
