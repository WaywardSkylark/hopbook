#!/bin/sh
# android/build.sh: builds Hopbook's APK without Gradle: aapt2 for the package, javac, d8,
# zipalign and apksigner. The page files are copied into the APK's assets at build time; they are
# not duplicated in git. The debug key is made on the first build and kept under build/.
#
#   android/build.sh -> android/build/hopbook-VERSION-android.apk
set -eu
here=$(cd "$(dirname "$0")" && pwd)
root=$(cd "$here/.." && pwd)
out=$here/build
SDK=${ANDROID_HOME:-$HOME/.local/opt/android-sdk}
[ -n "${JAVA_HOME:-}" ] || { [ -x "$HOME/.local/opt/jdk/bin/java" ] && JAVA_HOME=$HOME/.local/opt/jdk; }
[ -n "${JAVA_HOME:-}" ] && PATH=$JAVA_HOME/bin:$PATH
BT=${BUILD_TOOLS:-$(ls -d "$SDK"/build-tools/* 2>/dev/null | sort -V | tail -1)}
JAR=${ANDROID_JAR:-$(ls -d "$SDK"/platforms/android-* 2>/dev/null | sort -V | tail -1)/android.jar}
[ -x "$BT/aapt2" ] && [ -f "$JAR" ] || { echo "build.sh: no Android build-tools or platform under $SDK"; exit 2; }
command -v javac >/dev/null || { echo "build.sh: no javac (a JDK: JAVA_HOME)"; exit 2; }
version=$(tr -d '[:space:]' <"$root/VERSION")
vercode=$(awk -F. '{printf "%d", $1*10000 + $2*100 + $3}' "$root/VERSION")
apk=$out/hopbook-$version-android.apk

mkdir -p "$out/assets" "$out/classes"
rm -rf "$out/assets" "$out/classes" "$out/base.apk" "$out/res.zip" "$out/aligned.apk" "$out/classes.dex" "$out"/*.idsig
mkdir -p "$out/assets"
cp "$root/index.html" "$root/style.css" "$root/app.js" "$root/icon.svg" "$out/assets/"

"$BT/aapt2" compile --dir "$here/res" -o "$out/res.zip"
"$BT/aapt2" link -I "$JAR" --manifest "$here/AndroidManifest.xml" "$out/res.zip" \
  -A "$out/assets" --min-sdk-version 29 --target-sdk-version 36 \
  --version-code "$vercode" --version-name "$version" -o "$out/base.apk"

javac -nowarn -source 11 -target 11 -encoding UTF-8 -classpath "$JAR" -d "$out/classes" \
  $(find "$here/src" -name '*.java')
"$BT/d8" --release --min-api 29 --lib "$JAR" --output "$out" $(find "$out/classes" -name '*.class')
python3 - "$out/base.apk" "$out/classes.dex" <<'PY'
import sys, zipfile
with zipfile.ZipFile(sys.argv[1], "a", zipfile.ZIP_DEFLATED) as z:
    z.write(sys.argv[2], "classes.dex")
PY
"$BT/zipalign" -f -p 4 "$out/base.apk" "$out/aligned.apk"

# A release is signed with a key kept outside the repo: HOPBOOK_KEYSTORE and HOPBOOK_KEYPASS_FILE (a file holding
# its password). Updates only install over a copy signed with the same key. Without them, a throwaway debug key.
if [ -n "${HOPBOOK_KEYSTORE:-}" ]; then
  [ -f "$HOPBOOK_KEYSTORE" ] && [ -f "${HOPBOOK_KEYPASS_FILE:-}" ] || { echo "build.sh: HOPBOOK_KEYSTORE or HOPBOOK_KEYPASS_FILE is missing"; exit 2; }
  "$BT/apksigner" sign --ks "$HOPBOOK_KEYSTORE" --ks-pass "file:$HOPBOOK_KEYPASS_FILE" --ks-key-alias hopbook --out "$apk" "$out/aligned.apk"
else
  key=$out/hopbook-debug.keystore
  if [ ! -f "$key" ]; then
    keytool -genkeypair -keystore "$key" -storepass android -keypass android \
      -alias hopbookdebug -keyalg RSA -keysize 2048 -validity 10000 \
      -dname "CN=Hopbook Debug" >/dev/null 2>&1
    chmod 600 "$key"
    echo "build.sh: made a debug key at $key"
  fi
  "$BT/apksigner" sign --ks "$key" --ks-pass pass:android --key-pass pass:android \
    --ks-key-alias hopbookdebug --out "$apk" "$out/aligned.apk"
fi
"$BT/apksigner" verify "$apk"
rm -rf "$out/assets" "$out/classes" "$out/base.apk" "$out/res.zip" "$out/aligned.apk" "$out/classes.dex" "$out"/*.idsig
echo "build.sh: $apk ($(wc -c <"$apk") bytes, sha256 $(sha256sum "$apk" | cut -d' ' -f1))"
