#!/usr/bin/env bash
set -uo pipefail

input=$(cat)

cd "${CLAUDE_PROJECT_DIR:-$(dirname "$0")/../..}" || exit 0

state=.claude/.last-verified-tree
max_attempts=3

session_id=$(printf '%s' "$input" | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{try{process.stdout.write(String(JSON.parse(s).session_id??""))}catch{}})')
attempts_file="$(git rev-parse --git-dir)/claude-stop-check-attempts-${session_id:-default}"

tree_hash() {
    local index
    index="$(git rev-parse --git-dir)/claude-stop-check-index"
    cp "$(git rev-parse --git-path index)" "$index" 2>/dev/null
    GIT_INDEX_FILE=$index git add -A >/dev/null 2>&1
    GIT_INDEX_FILE=$index git write-tree
    rm -f "$index"
}

[ "$(tree_hash)" = "$(cat "$state" 2>/dev/null)" ] && exit 0

failed=0
report() {
    printf '=== %s ===\n%s\n%s\n\n' "$1" "$2" "$(printf '%s' "$3" | tail -80)" >&2
    failed=1
}

run() {
    local out
    if ! out=$("$@" 2>&1); then
        report "$*" "Command failed." "$out"
    fi
}

run_tests() {
    local allow_skips=$1
    shift
    local out
    if ! out=$("$@" 2>&1); then
        report "$*" "Tests failed." "$out"
        return
    fi
    if printf '%s' "$out" | grep -qE '^stderr \|'; then
        report "$*" "Tests passed but emitted warnings/errors on stderr. Fix them." "$(printf '%s' "$out" | grep -A15 -E '^stderr \|')"
    fi
    if [ "$allow_skips" = no ] && printf '%s' "$out" | grep -qE '^\s+Tests .*\b(skipped|todo)\b'; then
        report "$*" "Some tests were skipped or marked todo." "$out"
    fi
}

run pnpm fmt
run pnpm knip --treat-config-hints-as-errors
run pnpm -r typecheck
run pnpm lint --deny-warnings
run_tests no pnpm --filter @mbs/client test:run --reporter=default

if [ $failed -ne 0 ]; then
    attempts=$(($(cat "$attempts_file" 2>/dev/null || echo 0) + 1))
    if [ "$attempts" -gt "$max_attempts" ]; then
        rm -f "$attempts_file"
        node -e 'process.stdout.write(JSON.stringify({systemMessage: process.argv[1]}))' \
            "⚠️ Verification still fails after $max_attempts fix attempts. Stopped auto-fixing; review the errors above."
        exit 0
    fi
    echo "$attempts" >"$attempts_file"
    echo "Verification failed (attempt $attempts of $max_attempts). Fix every error and warning above before finishing." >&2
    exit 2
fi

rm -f "$attempts_file"
tree_hash >"$state"
