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
lipo -verify_arch arm64 x86_64 "$bin/Creator"
lipo -verify_arch arm64 "$bin/Creator-arm64"
lipo -verify_arch x86_64 "$bin/Creator-x64"
echo "Running on $(uname -m) / macOS $(sw_vers -productVersion)"
node macos/smoke.mjs "$bin/Creator"
