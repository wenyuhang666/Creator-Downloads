#!/bin/bash
set -euo pipefail
# Build from the exact standalone program and notices already distributed on Windows.
cd "$(dirname "$0")/.."
[[ "$(uname)" = Darwin && "$(bun --version)" = "1.3.10" ]]
sourcezip=Creator-0.4.4-Windows-x64.zip
curl --fail --silent --show-error --location --retry 3 --proto '=https' -o "$sourcezip" "https://github.com/wenyuhang666/Creator-Downloads/releases/download/v0.4.4/$sourcezip"
echo "355c323b2b82dc85d5ef56024d2d3cc5e5ddfcfa6f92c396cecfdf9bbd5fae0e  $sourcezip" | shasum -a 256 -c -
app=volume/Creator.app
bin="$app/Contents/MacOS"
res="$app/Contents/Resources"
mkdir -p "$bin" "$res/Notices" output
unzip -p "$sourcezip" Notices/Creator.mjs.txt > Creator-base.mjs
node macos/adapt.mjs
bun build --no-env-file --target=bun --outfile=Creator.mjs Creator-input.mjs
cp Creator.mjs "$res/Notices/Creator.mjs.txt"
for f in Bun-LICENSE.md Frontend-LICENSES.md; do
  unzip -p "$sourcezip" "Notices/$f" > "$res/Notices/$f"
done
cp macos/REBUILD.txt "$res/Notices/"
cp macos/Info.plist "$app/Contents/"
plutil -lint "$app/Contents/Info.plist"
cp macos/guide.txt "volume/开始使用.txt"
cp macos/guide.txt "$res/开始使用.txt"
ln -s /Applications volume/Applications
node macos/icon.mjs
iconutil -c icns Creator.iconset -o "$res/Creator.icns"
for cpu in arm64 x64; do
  target="bun-darwin-$cpu"
  if [[ "$cpu" = x64 ]]; then target=bun-darwin-x64-baseline; fi
  bun build --no-env-file --compile --target="$target" --no-compile-autoload-dotenv --no-compile-autoload-bunfig --outfile="$bin/Creator-$cpu" Creator.mjs
  codesign -f -s - --timestamp=none "$bin/Creator-$cpu"
done
clang -O2 -Wall -Werror -arch arm64 -arch x86_64 -mmacosx-version-min=15.0 macos/launcher.c -o "$bin/Creator"
codesign -f -s - --timestamp=none "$app"
codesign --verify --strict --deep "$app"
# Keep artifacts read-only, including the symlink to Applications for drag installation.
dmg=Creator-0.4.4-macOS-Universal.dmg
hdiutil create -quiet -volname 'Creator 0.4.4' -fs HFS+ -format UDZO -srcfolder volume "output/$dmg"
(cd output && shasum -a 256 "$dmg" > "$dmg.sha256")
