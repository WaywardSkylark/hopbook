#!/bin/sh
# Runs the app's self-check in a headless browser. Prints each check and ends with PASS or FAIL (exit 1).
# test.sh --gifs DIR also writes the test book and the five examples as GIFs into DIR, to look at.
cd "$(dirname "$0")" || exit 2
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
timeout 120 chromium --headless=new --disable-gpu --no-first-run --user-data-dir="$T/p" --virtual-time-budget=8000 --dump-dom "file://$PWD/index.html?selftest" 2>/dev/null > "$T/out.html"
python3 -I - "$T/out.html" "$@" <<'PY'
import base64, html, re, sys
s = open(sys.argv[1]).read(); m = re.search(r'<pre id="selftest">(.*?)(?:GIF:|</pre>)', s, re.S)
if not m: print('FAIL: the self-check printed nothing (a script error?)'); sys.exit(1)
print(html.unescape(m.group(1)).strip())
if len(sys.argv) > 3 and sys.argv[2] == '--gifs':
    for i, g in enumerate(re.findall(r'GIF:([A-Za-z0-9+/=]+)', s)): open('%s/%d.gif' % (sys.argv[3], i), 'wb').write(base64.b64decode(g))
sys.exit(0 if m.group(1).startswith('PASS') else 1)
PY
