#!/usr/bin/env python3
"""Hopbook in its own window, no browser needed. Linux: needs python-gobject, GTK 4 and WebKitGTK 6.

    ./hopbook.py            open Hopbook
    ./hopbook.py --check    run the app's self-check in this window and print PASS or FAIL
"""
import os
import sys

import gi

gi.require_version('Gtk', '4.0')
gi.require_version('WebKit', '6.0')
from gi.repository import Gio, GLib, Gtk, WebKit  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(GLib.get_user_data_dir(), 'hopbook')   # the books live here, apart from any browser
CHECK = '--check' in sys.argv


def save_as(download, name, window):
    """Save file, GIF, PNG and video all arrive as downloads: ask where each one goes."""
    dialog = Gtk.FileDialog(initial_name=name)
    folder = GLib.get_user_special_dir(GLib.UserDirectory.DIRECTORY_DOWNLOAD)
    if folder:
        dialog.set_initial_folder(Gio.File.new_for_path(folder))

    def chosen(dlg, result):
        try:
            download.set_allow_overwrite(True)   # the dialog has already asked about replacing
            download.set_destination(dlg.save_finish(result).get_path())
        except GLib.Error:
            download.cancel()

    dialog.save(window, None, chosen)
    return True


def allow_microphone(view, request):
    # only the microphone, and only because the page is Hopbook's own local file
    if isinstance(request, WebKit.UserMediaPermissionRequest) and request.props.is_for_audio_device:
        request.allow()
    else:
        request.deny()
    return True


def report(view, result, app):
    try:
        text = view.call_async_javascript_function_finish(result).to_string()
    except GLib.Error as err:
        text = 'FAIL: ' + err.message
    print(text)
    app.exit_code = 0 if text.startswith('PASS') else 1
    app.quit()


def loaded(view, event, app):
    if event == WebKit.LoadEvent.FINISHED:
        # the page's own verdict, plus whether books can really be kept in this window
        js = ("return await new Promise(done => { const t = document.getElementById('selftest').textContent.split('\\n');"
              "const r = indexedDB.open('hopbook-check'); r.onsuccess = () => done(t[0] + ', ' + (t.length - 1) + ' lines, storage ok');"
              "r.onerror = () => done('FAIL: no storage'); })")
        GLib.timeout_add(1500, lambda: view.call_async_javascript_function(js, -1, None, None, None, None, report, app) and False)


def activate(app):
    window = Gtk.ApplicationWindow(application=app, title='Hopbook', default_width=1280, default_height=860)
    session = WebKit.NetworkSession.new(DATA, os.path.join(GLib.get_user_cache_dir(), 'hopbook'))
    session.connect('download-started', lambda s, d: d.connect('decide-destination', save_as, window))
    view = WebKit.WebView(network_session=session)
    view.connect('permission-request', allow_microphone)
    if CHECK:
        view.connect('load-changed', loaded, app)
    view.load_uri(GLib.filename_to_uri(os.path.join(HERE, 'index.html')) + ('?selftest' if CHECK else ''))
    window.set_child(view)
    window.present()


# a check runs on its own even while Hopbook is open; otherwise it would only open another window there
app = Gtk.Application(application_id='io.github.waywardskylark.Hopbook',
                      flags=Gio.ApplicationFlags.NON_UNIQUE if CHECK else Gio.ApplicationFlags.DEFAULT_FLAGS)
app.exit_code = 0
app.connect('activate', activate)
app.run([])
sys.exit(app.exit_code)
