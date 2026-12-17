import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// Without a scene, iOS 27 stops the app at launch (App Review, build 4).
// Simulators older than that still open it, so check the files themselves.
const read = (path) =>
  readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("the iOS app declares its scene and makes its window there", () => {
  const plist = read("ios/Info.plist");
  assert.match(plist, /<key>UIApplicationSceneManifest<\/key>/);
  assert.match(plist, /\$\(PRODUCT_MODULE_NAME\)\.SceneDelegate/);
  const app = read("ios/BieltructorApp.swift");
  assert.match(app, /class SceneDelegate: UIResponder, UIWindowSceneDelegate/);
  assert.match(app, /UIWindow\(windowScene: /);
  assert.match(read("project.yml"), /INFOPLIST_FILE: ios\/Info\.plist/);
  assert.match(
    read("Bieltructor.xcodeproj/project.pbxproj"),
    /INFOPLIST_FILE = ios\/Info\.plist/,
  );
});
