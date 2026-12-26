#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
dmg=Creator-0.4.4-macOS-Universal.dmg
(cd output && shasum -a 256 -c "$dmg.sha256")
hdiutil verify -quiet "output/$dmg"
mount=$(mktemp -d)
target=$(mktemp -d)
hdiutil attach -quiet -nobrowse -readonly -mountpoint "$mount" "output/$dmg"
trap 'hdiutil detach -quiet "$mount"' EXIT
[[ "$(readlink "$mount/Applications")" = /Applications && -s "$mount/开始使用.txt" ]]
app="$target/小说 写作/Creator.app"
ditto "$mount/Creator.app" "$app"
hdiutil detach -quiet "$mount"
trap - EXIT
codesign --verify --strict --deep "$app"
bin="$app/Contents/MacOS"
lipo "$bin/Creator" -verify_arch arm64 x86_64
lipo "$bin/Creator-arm64" -verify_arch arm64
lipo "$bin/Creator-x64" -verify_arch x86_64
if [[ "$#" -eq 1 ]]; then
  case "$1" in
    *-intel) [[ "$(uname -m)" = x86_64 ]] ;;
    *) [[ "$(uname -m)" = arm64 ]] ;;
  esac
fi
echo "Running on $(uname -m) / macOS $(sw_vers -productVersion)"
LC_ALL=C /bin/df -kP "$TMPDIR"
bun -e 'import {statfsSync} from "node:fs"; import {macDiskSpace} from "./macos/disk-space.ts"; const dir=process.env.TMPDIR; for (const lookup of [statfsSync,macDiskSpace]) {const {bavail,bsize}=lookup(dir); console.log(lookup.name, "available bytes", bavail*bsize)}'
node macos/smoke.mjs "$bin/Creator"
# LaunchServices smoke belongs only on a disposable GitHub-hosted Mac.
# No test on a developer's machine should open the owner's actual library.
if [[ "${GITHUB_ACTIONS:-}" = true && "${RUNNER_ENVIRONMENT:-}" = github-hosted ]]; then
  library="$HOME/Library/Application Support/Creator/Library"
  [[ ! -e "$library" ]]
  open -n -W "$app"
  for attempt in {1..40}; do
    if [[ -s "$library/library.sqlite" ]] && pgrep -x Safari >/dev/null; then break; fi
    sleep 1
  done
  sleep 2
  [[ -s "$library/library.sqlite" && "$(stat -f %Lp "$library")" = 700 ]]
  pgrep -x Safari >/dev/null
  pgrep -x 'Creator-(arm64|x64)' >/dev/null
  echo "PASS LaunchServices, Safari process, private local library, detached engine"
fi
