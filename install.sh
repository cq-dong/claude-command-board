#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SKILL_SRC="$SCRIPT_DIR/skill"
SKILL_NAME="claude-command-board"
TARGETS=()

for arg in "$@"; do
  case "$arg" in
    --claude) TARGETS+=("$HOME/.claude/skills/$SKILL_NAME") ;;
    --codex) TARGETS+=("$HOME/.codex/skills/$SKILL_NAME") ;;
    --agents) TARGETS+=("$HOME/.agents/skills/$SKILL_NAME") ;;
    *)
      echo "Usage: $0 [--claude] [--codex] [--agents]" >&2
      exit 1
      ;;
  esac
done

if [ ${#TARGETS[@]} -eq 0 ]; then
  TARGETS=("$HOME/.claude/skills/$SKILL_NAME" "$HOME/.codex/skills/$SKILL_NAME")
fi

for target in "${TARGETS[@]}"; do
  mkdir -p "$(dirname "$target")"
  if [ -L "$target" ]; then
    unlink "$target"
  elif [ -d "$target" ]; then
    echo "Skip existing directory: $target (remove manually if you want to symlink)" >&2
    continue
  fi
  ln -s "$SKILL_SRC" "$target"
  echo "Installed $SKILL_NAME -> $target"
done

cat <<EOF

Next steps:
1) Install CLI package (Python >= 3.10, zero third-party dependencies):
   pip install -e "$SCRIPT_DIR"

2) Launch zero-privacy demo board:
   claude-board --demo --port 8765 --open

3) Launch with local workspace + optional wechat-sync-kit database:
   claude-board --workspace ~/Desktop/Project --port 8765 --open
EOF
