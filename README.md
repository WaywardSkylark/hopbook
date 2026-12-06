# Hopbook

A flipbook animation pad with a rabbit on it. Draw a little on each page, press Play and watch it hop.
It runs in a browser, offline, with nothing to install.

![Hopbook with the Hop along example open](docs/screenshot.png)

## Get it

Open **[waywardskylark.github.io/hopbook](https://waywardskylark.github.io/hopbook/)**. That is all: no
install, no account.

To use it offline, download the zip from the green **Code** button and open `index.html` in a browser.

**As its own window, without a browser (Linux):** run `./hopbook.py` from the downloaded folder.

```sh
# Arch / CachyOS
sudo pacman -S python-gobject gtk4 webkitgtk-6.0
# Debian / Ubuntu
sudo apt install python3-gi gir1.2-gtk-4.0 gir1.2-webkit-6.0
```

Your books are kept in that browser (or, in the window version, on your computer). "Save" in the Book section, or "Back up everything" in the gallery,
writes them to a file you can keep.

## Learn it

- Press **Help** on the title page or in the editor: every tool and key, one line each.
- The gallery has five examples; open a copy of one and take it apart.
- For developers: `./test.sh` runs the self-check in headless Chromium and prints PASS or FAIL;
  `./hopbook.py --check` does the same in the window version.

## License

MIT — see [LICENSE](LICENSE).
