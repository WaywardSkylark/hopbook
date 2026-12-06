// Hopbook for Windows: opens index.html (kept beside this program) in a window of its own,
// drawn by the Edge engine that ships with Windows 10 and 11. Books are kept in %LOCALAPPDATA%\Hopbook.
#include <windows.h>
#include <shellapi.h>
#include <shlwapi.h>
#include <stdio.h>

int WINAPI wWinMain(HINSTANCE inst, HINSTANCE prev, PWSTR cmd, int show) {
    wchar_t dir[MAX_PATH], page[MAX_PATH], url[2200], data[MAX_PATH], args[4096];
    DWORD n = 2200;
    (void)inst; (void)prev; (void)cmd; (void)show;
    GetModuleFileNameW(NULL, dir, MAX_PATH);
    PathRemoveFileSpecW(dir);
    PathCombineW(page, dir, L"index.html");
    if (!PathFileExistsW(page) || UrlCreateFromPathW(page, url, &n, 0) != S_OK) {
        MessageBoxW(NULL, L"index.html is missing. Keep Hopbook.exe in the folder it came in.", L"Hopbook", MB_ICONERROR);
        return 1;
    }
    ExpandEnvironmentStringsW(L"%LOCALAPPDATA%\\Hopbook", data, MAX_PATH);
    swprintf(args, 4096, L"--app=\"%ls\" --user-data-dir=\"%ls\" --no-first-run --no-default-browser-check --window-size=1280,860", url, data);
    if ((INT_PTR)ShellExecuteW(NULL, L"open", L"msedge.exe", args, NULL, SW_SHOWNORMAL) <= 32)
        ShellExecuteW(NULL, L"open", page, NULL, NULL, SW_SHOWNORMAL);   // no Edge: fall back to the default browser
    return 0;
}
