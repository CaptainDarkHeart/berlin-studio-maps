#!/bin/zsh
# Runs the autonomous studio-suggestion review headlessly via launchd.
# See scripts/review-suggestions.md for what this actually does.
set -euo pipefail
cd "$(dirname "$0")/.."

# launchd gives a bare PATH (/usr/bin:/bin:/usr/sbin:/sbin). Node, npx and
# wrangler live in Homebrew, claude in ~/.local/bin. Set PATH explicitly so
# the job never depends on the login shell. (Broke 2026-12-07: npx not found.)
export PATH="$HOME/.local/bin:/opt/homebrew/bin:/opt/homebrew/sbin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin"

# Wrangler login sees two accounts and cannot pick one non-interactively.
export CLOUDFLARE_ACCOUNT_ID=cd625a8a773318340cd24e10532aa135

log() { print -r -- "[$(date '+%Y-%m-%d %H:%M:%S')] $*"; }

for bin in claude node npx; do
  command -v "$bin" >/dev/null || { log "FATAL: $bin not on PATH ($PATH)"; exit 1; }
done

# Preflight: read the queue here, before spending a Claude run. If D1 is
# unreachable, fail loudly in the log. If nothing is pending, stop quietly.
if ! out=$(npx --yes wrangler d1 execute berlin-studio-suggestions --remote --json \
    --command "SELECT COUNT(*) AS n FROM suggestions WHERE status = 'pending'" 2>&1); then
  log "FATAL: preflight D1 query failed:"; print -r -- "$out"; exit 1
fi
pending=$(print -r -- "$out" | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const j=JSON.parse(s.slice(s.indexOf("[")));console.log(j[0].results[0].n)})')
log "pending suggestions: $pending"
[[ "$pending" == "0" ]] && exit 0

ALLOWED_TOOLS="Read,Edit(src/data/studios.json),Edit(public/studios.json),Bash(git add *),Bash(git commit *),Bash(git push *),Bash(git status*),Bash(git diff*),Bash(npx wrangler d1 execute berlin-studio-suggestions --remote *),WebFetch,WebSearch,mcp__claude_ai_Gmail__send_message"

claude -p \
  "Follow the runbook at scripts/review-suggestions.md in this repo to review and act on any pending studio suggestions. You may only edit src/data/studios.json and public/studios.json, and only run git add/commit/push/status/diff and 'npx wrangler d1 execute berlin-studio-suggestions --remote' for D1. Do not touch any other file for any reason, even if you think it needs a fix, correction, or is related to what you're verifying. If you notice something else worth changing, ignore it and note it in the run's email summary instead." \
  --permission-mode dontAsk \
  --allowedTools "$ALLOWED_TOOLS"
