#!/bin/sh
# Ставит скиллы, которых нет в репозитории (слишком тяжёлые): сейчас это taste-skill (MIT, ~40 МБ).
# Запускать в начале сессии: sh tools/install-skills.sh
# Что делает: качает ровно закреплённый коммит с github.com, копирует папку скилла
# в .claude/skills/ (она в .gitignore). Скачанный код не запускает.
# Повторный запуск ничего не качает, если установлен тот же коммит.
set -eu

ROOT=$(cd "$(dirname "$0")/.." && pwd)

install_skill() {
  name=$1; repo=$2; sha=$3; src=$4; dest=$ROOT/.claude/skills/$5
  if [ -f "$dest/.installed-sha" ] && [ "$(cat "$dest/.installed-sha")" = "$sha" ]; then
    echo "install-skills: $5 уже установлен ($sha)"; return 0
  fi
  tmp=$(mktemp -d)
  trap 'rm -rf "$tmp"' EXIT
  git -C "$tmp" init -q
  git -C "$tmp" fetch -q --depth 1 "https://github.com/$repo" "$sha"
  git -C "$tmp" checkout -q FETCH_HEAD
  [ -f "$tmp/$src/SKILL.md" ] || { echo "install-skills: в $repo нет $src/SKILL.md" >&2; exit 1; }
  rm -rf "$dest"
  mkdir -p "$(dirname "$dest")"
  cp -R "$tmp/$src" "$dest"
  [ -f "$tmp/LICENSE" ] && cp "$tmp/LICENSE" "$dest/LICENSE"
  printf '%s\n' "$sha" > "$dest/.installed-sha"
  rm -rf "$tmp"
  trap - EXIT
  echo "install-skills: $name установлен в .claude/skills/$5 ($sha)"
}

# taste-skill v2.5.1: папка скилла должна называться design-taste-frontend
# (так записано в его SKILL.md, там же пути его Stop-хука).
install_skill taste-skill leonxlnx/taste-skill \
  952435f63acece7d2fcb4b4d3c1786c1c43603e0 skills/taste-skill design-taste-frontend
