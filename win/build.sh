#!/bin/sh
# Builds Hopbook.exe with llvm-mingw and packs the Windows zip into build/.
set -e
cd "$(dirname "$0")/.."
V=$(cat VERSION); CC="${LLVM_MINGW:-$HOME/.local/opt/llvm-mingw}/bin/x86_64-w64-mingw32-clang"
D="build/hopbook-$V-windows-x64"
rm -rf "$D" "$D.zip"; mkdir -p "$D"
"${CC%clang}windres" -I win win/hopbook.rc -O coff -o build/icon.res
"$CC" -O2 -Wall -Wextra -municode -mwindows -o "$D/Hopbook.exe" win/hopbook.c build/icon.res -lshlwapi -lshell32
cp index.html style.css app.js icon.svg LICENSE "$D/"
bsdtar -a -cf "$D.zip" -C build "hopbook-$V-windows-x64"
echo "$D.zip"
