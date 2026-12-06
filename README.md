# Hopbook

A flipbook animation pad with a rabbit on it. Draw a little on each page, press Play and watch it hop.
It runs in a browser, on a computer, or a phone. 

![Hopbook with the Hop along example open](docs/screenshot.png)

## Get it

Open **[waywardskylark.github.io/hopbook](https://waywardskylark.github.io/hopbook/)**. That is all: no
install, no account.

**Windows, as its own window:** download the zip from the
[latest release](https://github.com/WaywardSkylark/hopbook/releases/latest), unzip it and run `Hopbook.exe`.

**Android (new, not yet tried on many phones):** download the `.apk` from the
[latest release](https://github.com/WaywardSkylark/hopbook/releases/latest) and open it; Android will ask
you to allow installing it. Needs Android 10 or newer.

**Linux, as its own window:** download the source (the green **Code** button) and run `./hopbook.py`.

```sh
# Arch / CachyOS
sudo pacman -S python-gobject gtk4 webkitgtk-6.0
# Debian / Ubuntu
sudo apt install python3-gi gir1.2-gtk-4.0 gir1.2-webkit-6.0
```

Your books are kept in that browser, or on your computer in the window versions. Opening `index.html`
from the download in any browser works offline too. "Save" in the Book section, or "Back up everything" in the gallery,
writes them to a file you can keep.

## Learn it

- Press **Help** on the title page or in the editor: every tool and key, one line each.
- The gallery has five examples; open a copy of one and take it apart.
- For developers: `./test.sh` runs the self-check in headless Chromium and prints PASS or FAIL;
  `./hopbook.py --check` does the same in the Linux window. `win/build.sh` builds the Windows zip and `android/build.sh` the APK.

## License

MIT — see [LICENSE](LICENSE).
