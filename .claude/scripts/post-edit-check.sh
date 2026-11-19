#!/usr/bin/env bash
# PostToolUse hook for Write|Edit on TS/JS sources.
# Runs `tsc --noEmit` (in the edited file's workspace package) and `oxlint` (on the edited file).
# On success: exits silently.
# On issues: emits hookSpecificOutput.additionalContext JSON so Claude sees the errors.

set -uo pipefail

cd "$(dirname "$0")/../.." || exit 0
root=$(pwd)

input=$(cat)
file=$(printf '%s' "$input" | node -e '
let s = "";
process.stdin.on("data", (d) => (s += d)).on("end", () => {
    try {
        const j = JSON.parse(s);
        process.stdout.write(j.tool_response?.filePath || j.tool_input?.file_path || "");
    } catch {}
});
')

[ -z "$file" ] && exit 0

case "$file" in
    /*) ;;
    *) file="$root/$file" ;;
esac

case "$file" in
    "$root"/*) ;;
    *) exit 0 ;;
esac

case "$file" in
    *.ts|*.tsx|*.mts|*.cts|*.js|*.jsx) ;;
    *) exit 0 ;;
esac

# Skip generated files
case "$file" in
    */routeTree.gen.*|*/.gen.*|*/dist/*|*/node_modules/*) exit 0 ;;
esac

pkg_dir=""
dir=$(dirname "$file")
while [ "${dir#"$root"/}" != "$dir" ]; do
    if [ -f "$dir/tsconfig.json" ]; then
        pkg_dir=$dir
        break
    fi
    dir=$(dirname "$dir")
done

if [ -n "$pkg_dir" ]; then
    ts_out=$(cd "$pkg_dir" && pnpm exec tsc --noEmit -p tsconfig.json 2>&1)
    ts_status=$?
else
    ts_out=""
    ts_status=0
fi

if [ -f "$file" ]; then
    lint_out=$(pnpm exec oxlint "$file" 2>&1)
    lint_status=$?
else
    lint_out=""
    lint_status=0
fi

if [ $ts_status -eq 0 ] && [ $lint_status -eq 0 ]; then
    exit 0
fi

msg="Lint/typecheck issues after editing $file. Review and fix before continuing."$'\n'

if [ $ts_status -ne 0 ]; then
    msg+=$'\n=== tsc --noEmit ('"${pkg_dir#"$root"/}"$') ===\n'
    msg+=$(printf '%s' "$ts_out" | grep -E "error TS|^Found " | head -60)
    msg+=$'\n'
fi

if [ $lint_status -ne 0 ]; then
    msg+=$'\n=== oxlint '"$file"$' ===\n'
    msg+=$(printf '%s' "$lint_out" | head -80)
    msg+=$'\n'
fi

HOOK_MSG="$msg" node -e '
process.stdout.write(JSON.stringify({
    hookSpecificOutput: {
        hookEventName: "PostToolUse",
        additionalContext: process.env.HOOK_MSG,
    },
}));
'
