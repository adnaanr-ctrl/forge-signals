#!/bin/bash
# PreToolUse hook: keeps inputs/ read-only.
# Blocks Write and Edit on inputs/, and shell commands that could write to it.
payload=$(cat)
block() {
  echo "inputs/ is read-only. Agents write to work/ or output/." >&2
  exit 2
}

# 1. Write or Edit on a file inside inputs/
if echo "$payload" | grep -Eiq '"file_path" *: *"([^"]*[/\\])?inputs[/\\]'; then
  block
fi

# 2. A shell command that could write, and that names the inputs folder
#    or runs inside it (after a cd). Harmless redirects and email
#    addresses like <name@x.com> are ignored first.
cmd=$(echo "$payload" | grep -Eo '"command" *: *"([^"\\]|\\.)*"')
cmd=$(echo "$cmd" | sed -E 's/<[^<> ]+@[^<> ]+>//g; s/[0-9]*>&[0-9-]+//g; s#[0-9]*> */dev/null##g')
cwd=$(echo "$payload" | grep -Eo '"cwd" *: *"[^"]*"')
writes='>|sed -i|(^|[^a-z])(tee|mv|cp|rm|truncate|dd|rsync|ln|install|curl|wget|python3?|node|ruby|perl|awk)( |$)'
names='(^|[^a-z0-9_-])inputs([^a-z0-9_-]|$)'
if echo "$cmd" | grep -Eiq "$writes"; then
  if echo "$cmd" | grep -Eiq "$names" || echo "$cwd" | grep -Eiq '[/\\]inputs("|[/\\])'; then
    block
  fi
fi
exit 0
