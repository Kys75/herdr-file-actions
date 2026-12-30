#!/bin/sh
# The optional Apple Silicon app is a separate, ad-hoc signed bundle.
set -eu
cd "$(dirname "$0")/.."
root=$PWD
host=$(cd "${1:?Provide the disposable patched Herdr checkout}" && pwd -P)
output=${2:?Provide an empty destination directory}
test "$(uname -sm)" = "Darwin arm64"
test "$(git -C "$host" rev-parse HEAD)" = 4e6c8b3b3a146925aeae9069d4c06d328c2c44a1
git -C "$host" -c diff.suppressBlankEmpty=true diff --binary HEAD | cmp - "$root/host/herdr-app-0.1.21.patch"
target=${CARGO_TARGET_DIR:-$host/target}
mkdir -p "$target"
target=$(cd "$target" && pwd -P)
export CARGO_TARGET_DIR="$target"
# Generated Rust files can embed a full OUT_DIR even after the home prefix
# has been removed. The last matching remap takes precedence.
export RUSTFLAGS="${RUSTFLAGS:-} --remap-path-prefix=$HOME=/build --remap-path-prefix=$host=/build/app --remap-path-prefix=$target=/build/target -C link-arg=-Wl,-S"
export CFLAGS="${CFLAGS:-} -ffile-prefix-map=$HOME=/build"
export CXXFLAGS="${CXXFLAGS:-} -ffile-prefix-map=$HOME=/build"
(cd "$host" && cargo build --release --locked --bin herdr-app)
version=$(node -p 'require("./package.json").version')
app="$output/Herdr File Actions.app"
mkdir -p "$output"
mkdir "$app"
bin="$app/Contents/MacOS"
resources="$app/Contents/Resources"
mkdir -p "$bin" "$resources"
cp "$target/release/herdr-app" "$bin/"
cp "$host/assets/icons/Herdr.icns" "$host/LICENSE" "$host/THIRD-PARTY-NOTICES" "$resources/"
cp host/herdr-app-0.1.21.patch host/launcher.c "$resources/"
cp LICENSE "$resources/File-Actions-LICENSE"
printf '%s\n' "Herdr File Actions $version. Independent macOS integration based on Herdr App 0.1.21 (4e6c8b3), pointer protocol v1 with selection support. Modifications by the Herdr File Actions contributors, 2026." > "$resources/NOTICE"
clang -Wall -Wextra -Werror -O2 host/launcher.c -o "$bin/FileActions"
cat > "$app/Contents/Info.plist" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>CFBundleExecutable</key><string>FileActions</string>
  <key>CFBundleIdentifier</key><string>io.github.kys75.herdr-file-actions</string>
  <key>CFBundleName</key><string>Herdr File Actions</string>
  <key>CFBundleDisplayName</key><string>Herdr File Actions</string>
  <key>CFBundleIconFile</key><string>Herdr</string>
  <key>CFBundlePackageType</key><string>APPL</string>
  <key>CFBundleVersion</key><string>$version</string>
  <key>CFBundleShortVersionString</key><string>$version</string>
  <key>NSHighResolutionCapable</key><true/>
  <key>NSPrincipalClass</key><string>NSApplication</string>
  <key>NSMicrophoneUsageDescription</key><string>Terminal programs may request microphone input.</string>
  <key>NSCameraUsageDescription</key><string>Terminal programs may request camera input.</string>
  <key>NSAppleEventsUsageDescription</key><string>Terminal programs may request control of other apps.</string>
</dict></plist>
EOF
plutil -lint "$app/Contents/Info.plist"
codesign --force --sign - "$bin/herdr-app"
codesign --force --sign - "$app"
codesign --verify --strict --deep "$app"
node scripts/check-client-paths.mjs "$app" "$host" "$target"
"$bin/FileActions" --version
ditto -c -k --keepParent --norsrc "$app" "$output/Herdr-File-Actions-$version-macos-arm64.zip"
shasum -a 256 "$output/Herdr-File-Actions-$version-macos-arm64.zip"
