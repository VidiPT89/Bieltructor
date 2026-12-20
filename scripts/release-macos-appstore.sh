#!/bin/bash
# Archives the Mac app for the Mac App Store: the same app as
# release-macos.sh, but inside the App Sandbox.
# It only sends the build to App Store Connect when you ask for it:
#   scripts/release-macos-appstore.sh --upload
# Needs Xcode signed in to your Apple Developer account and TEAM_ID set.
set -euo pipefail
cd "$(dirname "$0")/.."
: "${TEAM_ID:?Set TEAM_ID to your Apple Developer team ID (Xcode > Settings > Accounts)}"
DESTINATION=export
if [ "${1:-}" = "--upload" ]; then DESTINATION=upload; fi
npm run prepare:ios
mkdir -p build/release
xcodebuild -project Bieltructor.xcodeproj -scheme Bieltructor-macOS -configuration Release \
  -destination "generic/platform=macOS" -archivePath build/release/Bieltructor-macOS-AppStore.xcarchive \
  DEVELOPMENT_TEAM="$TEAM_ID" CODE_SIGN_ENTITLEMENTS=macos/BieltructorAppStore.entitlements \
  -allowProvisioningUpdates archive
cat > build/release/ExportOptions-macOS-AppStore.plist <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>method</key><string>app-store-connect</string>
  <key>destination</key><string>$DESTINATION</string>
  <key>teamID</key><string>$TEAM_ID</string>
  <key>signingStyle</key><string>automatic</string>
</dict></plist>
PLIST
xcodebuild -exportArchive -archivePath build/release/Bieltructor-macOS-AppStore.xcarchive \
  -exportOptionsPlist build/release/ExportOptions-macOS-AppStore.plist \
  -exportPath build/release/macos-appstore -allowProvisioningUpdates
printf '\nMac App Store build done (%s).\n' "$DESTINATION"
