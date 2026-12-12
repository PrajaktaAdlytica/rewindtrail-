#!/bin/zsh
cd "${0:A:h}" || exit 1
port=4173
if curl -fsS "http://127.0.0.1:$port/" 2>/dev/null | grep -q 'Trace each splice through every rewind and slit | RewindTrail'; then
  open "http://127.0.0.1:$port/"
  exit
fi
runtime=$(command -v node)
if [[ -x "$HOME/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node" ]]; then
  runtime="$HOME/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node"
fi
"$runtime" server.cjs &
server_pid=$!
trap 'kill "$server_pid" 2>/dev/null' EXIT INT TERM
for attempt in {1..40}; do
  if curl -fsS "http://127.0.0.1:$port/" 2>/dev/null | grep -q 'Trace each splice through every rewind and slit | RewindTrail'; then
    open "http://127.0.0.1:$port/"
    break
  fi
  sleep .15
done
wait "$server_pid"
