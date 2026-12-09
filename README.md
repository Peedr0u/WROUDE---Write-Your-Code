# WROUDE — Write Your Code

**WROUDE** is an integrated development environment (IDE) for Linux, distributed as an **AppImage**. It combines a Firefox-based desktop interface with local PHP services, an interactive Bash terminal, file editing and exploration, Git, SQLite, project scaffolding, Arduino, HTML preview, image preview, process inspection, window controls, and multilingual settings.

WROUDE is intentionally not built on ElectronJS. It is a concrete example application for **OwnScript**, a desktop-application framework in development by **Pedro Henriques Soares da Silva**, whose name is recorded in the project's MIT license. OwnScript explores a different architecture: **Firefox provides the rendering and desktop window layer, PHP provides the local application backend, and the application logic remains small and explicit**. The inclusion of Firefox, PHP, and local server components in WROUDE is part of that OwnScript structure.

OwnScript is intended to be an **ElectronJS alternative**. WROUDE exists as a real project, namely this IDE, built as an example of what OwnScript can produce and to exercise its framework pieces. WROUDE itself is not presented here as a finished production security product; it is a development environment and OwnScript demonstration.

---

## Contents

1. [What WROUDE is](#what-wroude-is)
2. [OwnScript](#ownscript)
3. [Features](#features)
4. [Requirements](#requirements)
5. [Installation and execution](#installation-and-execution)
6. [Development mode](#development-mode)
7. [Building the AppImage](#building-the-appimage)
8. [Configuration and runtime data](#configuration-and-runtime-data)
9. [Architecture](#architecture)
10. [Security](#security)
11. [Complete file-by-file reference](#complete-file-by-file-reference)
12. [Workerman per-file reference](#workerman-per-file-reference)
13. [Repository `.gitignore`](#repository-gitignore)
14. [License](#license)

---

## What WROUDE is

WROUDE means **Write Your Code**. It provides:

- A file explorer with trees, hidden files, creation, rename, cut/copy/move, deletion, bookmarks, automatic saving, and opening files.
- A syntax-highlighting editor, `<wroude-jfsf>`, with line numbers, wrapping, undo/redo, search integration, image preview, HTML preview, SQLite preview, and virtual rendering for large files.
- An interactive Bash terminal backed by WebSocket and `proc_open`, including ANSI rendering, history, resizing, password prompts, working-directory reporting, raw key input, restart support, and two terminal instances in the interface.
- Git integration: init, status, stage, unstage, commit, pull, push, origin, branch, recent history, GitHub session credentials, and safe path validation.
- SQLite exploration and editing for `.sqlite`, `.sqlite3`, and `.db` files under the user's home directory.
- Project creation for numerous frameworks, with package-manager selection and optional prerequisite installation.
- Arduino CLI integration: board listing, compile, upload, serial monitor, `.ino` sketch selection, and installation shortcuts.
- HTML preview that inlines local CSS, JavaScript, and images for standalone rendering.
- Process/server inspection for listening ports, plus WROUDE server restart.
- Window controls: minimize, maximize, close, focus; closing WROUDE stops its local services.
- Six UI languages: **English, Portuguese, French, Spanish, German, Italian**.
- Settings panel: language, word wrap, version/about information, license, developer credit.
- Header tools: search, debug/run, Arduino, frameworks, Git, SQL, servers, settings, AI/OpenCode shortcut.
- AppImage packaging for Linux x86_64.

### Supported project scaffolding

The project creator can generate projects for:

**React, Vue, Angular, Svelte, Laravel, Express, FastAPI, Expo, Flutter, NativeScript, Blazor, Ktor, Spring, ASP.NET, Symfony, NestJS, Fastify, Quarkus, Gin, Ionic, Avalonia, Tauri, Electron, Wails, Neutralino, and Qt.**

Package managers and tool checks are selected according to the framework. Some frameworks require additional system tools or external generators. WROUDE can try to install missing package managers in some cases, but it does not make unavailable framework-specific tools disappear.

### Supported Arduino operations

Arduino support requires `arduino-cli`. WROUDE can list detected boards, compile a readable `.ino` sketch inside the user's home directory, upload it with a selected FQBN and serial port, show output, and open a serial monitor. It can offer an automatic Arduino CLI installation route when the relevant terminal and framework helpers are available, or link to official installation instructions.

### Supported debug/run operations

The Debug panel can run the current file when an executor is configured. Currently recognized single-file paths include:

- `.html`, `.htm` — standalone HTML preview.
- `.js`, `.mjs`, `.cjs` — Node.js.
- `.php` — PHP.
- `.py` — Python 3, with a `python` fallback.
- `.sh` — Bash.
- `.java` — `javac` plus `java`.
- `.ino` — opens the Arduino panel.

Project run can recognize Flutter `pubspec.yaml`, Node `package.json`, Vite, Next, Angular, Expo/Metro, and other common project configurations; it looks for `dev`, `start`, `serve`, or equivalent project commands. Unsupported files or projects are reported instead of being silently executed.

### Supported AI integration

An **AI / OpenCode** button checks whether `opencode` is available. If it is, WROUDE starts it in a separate terminal in the explorer root. If it is not, it offers automatic installation, manual instructions, or cancellation. OpenCode is an optional external tool; it is not required for WROUDE's editor, terminal, Git, SQLite, or framework features. The automatic installation route uses `curl -fsSL https://opencode.ai/v2/install | bash`; read the external installer before using it.

---

## OwnScript

WROUDE is described by its author as a test/demonstration application for **OwnScript**, a framework being developed alongside it.

Key claims and goals, as supplied for this README, are:

- **ElectronJS alternative:** OwnScript is intended to make desktop applications without adopting ElectronJS's architecture.
- **Firefox + PHP:** rendering/windowing uses Firefox; local application APIs and backend logic use PHP.
- **Different construction model:** WROUDE was deliberately developed differently from a typical ElectronJS application.
- **Framework proof:** WROUDE, an IDE, was built as a concrete OwnScript example.
- **Author:** Pedro Henriques Soares da Silva, copyright holder in [`usr/share/wroude/WROUDE/LICENSE`](usr/share/wroude/WROUDE/LICENSE).

The WROUDE repository itself does not require ElectronJS. Its runtime components are Firefox, PHP, Workerman, and small system tools.

---

## Features

### Editor

The editor component is `wroude-jfsf`, implemented in `usr/share/wroude/WROUDE/js/jovem-frustrado-sem-futuro.js`.

- No Shadow DOM; styles are injected into `<head>`.
- Content-editable word spans, not a plain `<textarea>`.
- Line numbering, focus, wrapping, copy/cut/paste, selection, undo/redo, snapshots, and `Ctrl+Z` / `Ctrl+Y`.
- Syntax highlighting into `token-*` classes.
- Keyword dictionary in `PALAVRAS_CHAVE`.
- Automatic learning of names introduced after declaration keywords such as `class`, `interface`, `struct`, `enum`, `trait`, `const`, `let`, `var`, `function`, `def`, `fn`, `int`, `string`, and related declarers.
- Shared in-memory learned dictionary across editors; it is reset by reloading the page.
- File extension passed through `ee`; currently used in particular to recognize shell `#` comments.
- `wt` controls wrapping; `ww` / `hh` control dimensions; `tt` transports incoming text; `wt`, `tt`, `ee`, `ww`, `hh` are component attributes.
- Public methods: `abrirTexto`, `obterTexto`, `aplicarWrap`, `localizarLinha`.
- Events include `jfsf:alterado`, `jfsf:wrap-desligado`.
- `JFSF_XC` expansion is implemented for shortcut strings beginning with `xc?`. It uses an internal order parser with `tg:`, `atr:`, and numeric repetition sections to generate markup according to its shortcut rules.
- Virtual windowing for large documents, paste handling, line operations, color swatches for hex colors, `data-is-color-token`, and syntax token rendering.

### Syntax token colors

| Token | Color | Meaning |
|---|---:|---|
| `token-declaration` | `#c086c5` | Declaration keywords, bold |
| `token-control` | `#fc3ae3` | Control-flow keywords, bold |
| `token-string` | `#97ec56` | Strings |
| `token-import` | `#FF9E64` | Imports/includes, bold |
| `token-modifier` | `#fd5c77` | Modifiers, italic |
| `token-annotation` | `#6bffbf` | Annotations, italic |
| `token-function` | `#e0ff82` | Function names learned by declaration |
| `token-boolean` | `#569cd6` | Boolean/null-like values, bold |
| `token-variable` | `#62b0f4` | Variables |
| `token-text` | `#D4D4D4` | Ordinary text |
| `token-property` | `#89DDFF` | Properties |
| `token-css-value` | `#F78C6C` | CSS values |
| `token-type` | `#4EC9B0` | Types / classes / learned type names; greenish teal |
| `token-tag` | `#ff7716` | HTML/XML tags |
| `token-number` | `#a1d166` | Numbers and hex color swatches |
| `token-comment` | `#808080` | Comments, italic |
| `token-selector` | `#F07178` | Selectors beginning `.` or `#` |
| `token-punctuation` | `#E5C07B` | Punctuation |
| `token-attribute` | `#82AAFF` | Attributes |

For example, `WROUDE` is not a built-in keyword. Typed alone it would normally be `token-text`. If it appears after `class`, `interface`, `struct`, `enum`, or `trait`, or if a `class` keyword embedded in a shell option such as `--class` is followed by `WROUDE`, the auto-learning code can register it as `token-type`. That is why `WROUDE` can appear greenish teal; `WROUDE` can also appear green if it is inside a string. The learned entry remains for the current page session.

### Explorer

`wroude-explorer` talks to PHP endpoints under `api/`, sends `X-Wroude-Token`, renders trees, remembers expansion and selection, opens readable UTF-8 text files, opens images, opens SQLite, saves automatically, queues writes, saves before switching files, creates and deletes, renames, copies, cuts, moves, refreshes, opens folders, toggles hidden files, dispatches `wroude:*` events, and stores favorites. Mutation operations reject protected/system locations and symbolic links; read-only listing/read operations are subject to filesystem permissions. Text reads/writes are limited to **5 MB**. Binary and invalid UTF-8 files are not opened in the text editor.

Supported image preview extensions: `avif`, `bmp`, `gif`, `ico`, `jpg`, `jpeg`, `png`, `svg`, `webp`. SQLite extensions: `.sqlite`, plus `.sqlite3` / `.db` for SQLite queries where accepted by the SQLite API. The SQLite create endpoint currently creates simple `.sqlite` files.

### Git panel

Actions: `status`, `init`, `stage`, `unstage`, `commit`, `remote`, `pull`, `push`, `history`. Files are selected per path; commit messages are limited; remote URLs must be safe HTTPS or SSH Git URLs. Pull uses `git pull --ff-only`; push uses `git push --set-upstream origin HEAD`. For HTTPS GitHub origins, session-only username/token fields can supply `Authorization: Basic` credentials. Tokens are not written into repository config. `WROUDE_GIT_ROOT`, if set, selects the repository root; it must be a repository root, not a subdirectory.

### SQLite panel

Actions: `check`, `browse`, `create`, `tables`, `rows`, `query`. Browse, create, read, and write paths are confined to readable/writable areas under `$HOME`, rejecting protected paths; existing SQLite files are resolved with `realpath`, and symlinked targets are allowed only when their real target remains inside `$HOME` and is not protected. SQLite files must have `.sqlite`, `.sqlite3`, or `.db`. Only one SQL statement per query is accepted. Supported reads: `SELECT`, `EXPLAIN`, `WITH`. Supported mutations requiring confirmation: `INSERT`, `UPDATE`, `DELETE`, `REPLACE`, `CREATE`, `ALTER`, `DROP`. Other operations, including `ATTACH`, `DETACH`, `VACUUM`, `PRAGMA`, transaction control, `load_extension`, and `writable_schema`, are rejected. Query length is limited to 64 KB. `SELECT` results are capped at 200 rows; table pages return up to 100 rows. The app uses PHP `SQLite3`, not PDO SQLite, even though availability checks also report PDO SQLite.

The SQLite panel can send results to the Welwitschia viewer; `wroude-welwitschia` displays schema, tables, columns, rows, pagination, query results, `NULL` values, empty states, status messages, and SQLite database events.

### Process servers and window controls

`wroude-servers` lists processes with open listening TCP/TCP6 sockets, process name, PID, addresses, sorted output, and optional managed WROUDE server marking. `window-controls` sends `minimize`, `maximize`, `close`, or `focus`. `window-action.php` calls `backend/control.sh`. `close` stops Workerman and schedules PHP server shutdown before window close. `restart-server.php` restarts only WROUDE's Workerman service. `api/restart-server.php`, `backend/restart-workerman.sh`, and `maquinaria-terminal` expose restart/reconnect paths.

### Settings and internationalization

`settings/languages.json` contains 308 keys for each of `en`, `pt`, `fr`, `es`, `de`, `it`. `settings/language.js` loads translations, tracks preferences, applies `lg`, updates `document.documentElement.lang`, updates components, emits `wroude:idioma-alterado`, saves `idioma`, and saves `wrap`. `settings.php` persists language and wrap. Shipped `settings.json` currently selects `en` and `wrap: false`. User settings are normally stored outside the AppImage.

---

## Requirements

### Running the AppImage

- Linux x86_64.
- X11 or XWayland graphical session. Firefox is forced to X11/XWayland (`GDK_BACKEND=x11`, `MOZ_ENABLE_WAYLAND=0`).
- Permission to execute the AppImage.
- Tools shown in the Framework/Arduino/Debug panels are optional unless a feature needs them.
- `DISPLAY` is required for window controls.
- `fuser`, `git`, `xdotool`, `wmctrl`, and `script` are used by related features; WROUDE packages `xdotool`, `wmctrl`, and libraries in the AppImage. `fuser` must be available in `PATH` for Workerman restart. `script` is used by Bash session setup.
- No ElectronJS or Node.js requirement for WROUDE itself. Node.js, PHP, Python, Composer, Java, Flutter, Arduino CLI, etc. are only needed for matching optional scaffolding, debug, or Arduino features.

### Runtime components

The complete AppImage includes or expects:

- **PHP CLI** at `usr/share/wroude/php`, PHP built-in server, PHP `SQLite3` for SQLite, `proc_open`, `proc_close`, and related process functions.
- **Firefox** at `usr/share/wroude/bin/firefox/firefox`, with `-no-remote`, `-profile`, `--class WROUDE`, `--name wroude`, X11.
- **Workerman v4** in `usr/share/wroude/WROUDE/backend/Workerman`, loaded by `backend/autoload.php`.
- `xdotool`, `wmctrl`, `libxdo`, and supporting dynamic libraries.
- WROUDE frontend, PHP APIs, settings, Firefox profile template, icons, packaging scripts.

### Building the AppImage

Required on the build machine:

- Bash.
- `ldd`.
- `dpkg-deb`.
- `appimagetool`, or `APPIMAGETOOL=/path/to/appimagetool`.
- `cp`, `mkdir`, `rm`, `mktemp`, `awk`, `find`, `readlink`, `install`, `sort`, `grep`, `chmod`, `sed`, `grep`, `sleep`, `ss`, `kill`, `wait`, `dirname`, `basename`, and standard coreutils/shell tools.
- `dpkg-deb` packages for `xdotool`, `wmctrl`, and `libxdo3`, currently expected in `usr/share/wroude/tools/`:
  - `xdotool*.deb`
  - `wmctrl*.deb`
  - `libxdo3*.deb`
- Required already-present components:
  - `usr/share/wroude/php`
  - `usr/share/wroude/bin/firefox/firefox`
  - `AppRun`
  - `wroude.desktop`
  - `wroude.png`
- Recommended build base: old or compatible Debian/Ubuntu environment to preserve glibc compatibility.

The root `.gitignore` intentionally excludes heavy third-party binaries, generated libraries, `.deb` packages, and generated outputs from a clean source repository. **Workerman source is vendored in the repository.** Provide Firefox, PHP, `xdotool`, `wmctrl`, `libxdo`, build packages, and other runtime tools when building; publish releases/AppImages for end users; or use Git LFS only if binary versioning is truly required.

---

## Installation and execution

### From a built AppImage

```bash
chmod +x WROUDE-x86_64.AppImage
./WROUDE-x86_64.AppImage
```

Build output defaults to `../WROUDE-x86_64.AppImage`, or a custom output path can be passed:

```bash
./build-appimage.sh ./dist/WROUDE-x86_64.AppImage
```

### First run

On first run, WROUDE:

1. Creates `~/.local/share/wroude/`.
2. Copies `usr/share/wroude/profile` to `~/.local/share/wroude/profile` if absent.
3. Adjusts Firefox context-menu and session-related user chrome/prefs in the user profile.
4. Adds disabled password/form-autofill preferences if absent.
5. Creates `${XDG_CONFIG_HOME:-~/.config}/wroude/`.
6. Copies shipped `settings.json` to `~/.config/wroude/settings.json` if absent.
7. Copies shipped `bookmarks.json` to `~/.config/wroude/bookmarks.json` if absent.
8. Starts local PHP on `127.0.0.1:8283`.
9. Starts Workerman/WebSocket Bash terminal on `127.0.0.1:8282`.
10. Opens Firefox with `http://127.0.0.1:8283/index.php?WROUDE_TOKEN=abc123`.

If ports `8282` and `8283` are already active, WROUDE only opens Firefox.

### Runtime data

- Firefox profile: `~/.local/share/wroude/profile`
- WROUDE data/logs: `~/.local/share/wroude/`
- Workerman PID/log/status: `~/.local/share/wroude/workerman/server.pid`, `workerman.log`, `server.status`
- Workerman restart log: `~/.local/share/wroude/workerman-restart.log`
- Window-control log: `~/.local/share/wroude/window-control.log`
- Settings: `${XDG_CONFIG_HOME:-~/.config}/wroude/settings.json`
- Bookmarks: `${XDG_CONFIG_HOME:-~/.config}/wroude/bookmarks.json`

---

## Development mode

### One-command app development

Run the full AppDir/AppImage-style environment:

```bash
chmod +x AppRun
./AppRun
```

### Serve only WROUDE without embedded Firefox

```bash
cd usr/share/wroude/WROUDE
WROUDE_TOKEN=abc123 ../php -S 127.0.0.1:8283
```

In another terminal:

```bash
cd usr/share/wroude/WROUDE/backend
WROUDE_TOKEN=abc123 ../../php server.php start
```

Open in Firefox or another compatible browser:

```text
http://127.0.0.1:8283/index.php?WROUDE_TOKEN=abc123
```

The web page sends `X-Wroude-Token: abc123`; PHP checks the environment `WROUDE_TOKEN`. Both sides must match. The WebSocket URL receives `?token=abc123`; `backend/server.php` checks it.

### Vendored Workerman

A clean checkout already includes Workerman **v4.1.13** in `usr/share/wroude/WROUDE/backend/Workerman`. No extra clone, Composer install, or `git submodule update` is required. `Worker.php` declares `VERSION = '4.1.13'`.

The committed source snapshot originates from `https://github.com/walkor/Workerman.git`, upstream commit `807780ff672775fcd08f89e573a2824e939021ce`. The nested `.git` directory is intentionally **not** committed. `MIT-LICENSE.txt`, copyright, composer metadata, upstream README, and upstream `.gitignore` are retained.

To update Workerman, obtain a clean upstream copy at the desired tag/commit, replace the vendored directory **without** carrying in `.git`, review the diff, preserve the upstream license, and run WROUDE's terminal tests. Do not make WROUDE-specific edits inside Workerman unless they are intentional, documented patches; prefer WROUDE adapters in `backend/autoload.php` and `backend/server.php`.

---

## Building the AppImage

```bash
chmod +x AppRun build-appimage.sh
./build-appimage.sh
```

or:

```bash
APPIMAGETOOL=/path/to/appimagetool \
  ./build-appimage.sh ./dist/WROUDE-x86_64.AppImage
```

### Build pipeline

`build-appimage.sh`:

1. Resolves `APPDIR`.
2. Chooses output, default `../WROUDE-x86_64.AppImage`.
3. Chooses `appimagetool`, default `appimagetool`, or `APPIMAGETOOL`.
4. Verifies `appimagetool`.
5. Checks `AppRun`, `wroude.desktop`, `wroude.png`, PHP, Firefox.
6. Runs `packaging/extract-tools.sh`.
7. Runs `packaging/collect-libs.sh`.
8. Checks `xdotool` and `wmctrl`.
9. Creates a temporary stage.
10. Copies the AppDir into staging.
11. Removes `usr/share/wroude/tools`, `usr/share/wroude/build`, `packaging`, `build-appimage.sh` from the packaged stage.
12. Calls `appimagetool STAGE OUTPUT`.
13. Removes the temporary stage.

### `AppRun`

`AppRun`:

- Resolves `HERE`, `APP`, `PHP`, `FIREFOX`, `PROFILE`, `CONFIG_DIR`, `SETTINGS_FILE`, `BOOKMARKS_FILE`.
- Adds `$HERE/usr/bin` to `PATH`.
- Sets `LD_LIBRARY_PATH=$HERE/usr/lib`.
- Forces X11/XWayland.
- Copies profile and settings defaults if missing.
- Opens Firefox with `--class WROUDE`; this shell option is also what causes WROUDE itself to be learned as `token-type` if `AppRun` is opened in WROUDE's editor.
- Renames the Firefox window to `WROUDE`.
- Checks `ss -tuln` for `127.0.0.1:8282` and `127.0.0.1:8283`.
- Starts PHP `-S 127.0.0.1:8283`.
- Starts `server.php start`.
- Kills nothing when services are already running.
- Requires local `abc123` token in the current source.

### Packaging `packaging/extract-tools.sh`

- Finds `xdotool*.deb`, `wmctrl*.deb`, `libxdo3*.deb` in `usr/share/wroude/tools/`.
- Requires `xdotool`, `wmctrl`; `libxdo3` is recommended.
- Uses `dpkg-deb -x`.
- Installs `xdotool`, `wmctrl` into `usr/bin`.
- Copies `libxdo.so*` into `usr/lib`.
- Fails clearly when packages or extracted tools are missing.

### Packaging `packaging/collect-libs.sh`

- Creates `usr/lib`.
- Runs `ldd` on `xdotool` and `wmctrl`.
- Fails if dependencies are not found.
- Copies resolved shared libraries into `usr/lib`, using `cp -L`.
- Skips `libc`, `libm`, `libpthread`, `libdl`, `librt`, dynamic loader, `libX11`, `libxcb`, `libXau`, `libXdmcp`.
- Prints a warning to test on an old compatible Debian/Ubuntu release.

---

## Configuration and runtime data

### Environment variables

| Variable | Used by | Meaning |
|---|---|---|
| `WROUDE_TOKEN` | `AppRun`, `api/_comum.php`, `backend/server.php`, `restart-workerman.sh`, terminal | Shared local access token. Current AppRun uses `abc123`. |
| `WROUDE_DATA` | `backend/server.php`, `backend/restart-workerman.sh` | Runtime directory; default `~/.local/share/wroude`. |
| `WROUDE_SETTINGS_FILE` | `api/settings.php`, `AppRun` | Settings JSON path; AppRun sets it to user config. |
| `WROUDE_BOOKMARKS_FILE` | `api/bookmarks.php`, `AppRun` | Bookmarks JSON path; AppRun sets it to user config. |
| `WROUDE_GIT_ROOT` | `api/git.php` | Git repository root; default WROUDE directory. Must point to repository root. |
| `XDG_CONFIG_HOME` | `AppRun` | User config directory; default `~/.config`. |
| `HOME` | Many PHP APIs and scripts | User home; required. Read/listing APIs are not inherently home-only. Mutations block protected/system locations; separate image/preview/SQLite APIs require targets under `$HOME`. |
| `DISPLAY` | `backend/control.sh` | X11/XWayland display for window controls. |
| `LD_LIBRARY_PATH` | `AppRun`, `backend/control.sh`, Firefox launching | Bundled library path; Firefox is launched with `LD_LIBRARY_PATH` removed. |
| `PATH` | `AppRun`, PHP process launching, framework checks | Used to find optional tools; AppRun prepends bundled `usr/bin`. |
| `APPIMAGETOOL` | `build-appimage.sh` | `appimagetool` executable. |
| `WROUDE_TTY` | `backend/server.php` output, `maquinaria-terminal.js` receiver | Terminal TTY output marker `WROUDE_TTY:%s`; server extracts `/dev/pts/N` for resizing. This is not an environment variable. |
| `WROUDE_CWD` | `backend/server.php`, `maquinaria-terminal.js` | Working-directory marker `WROUDE_CWD`. |
| `WROUDE_DATA` | `backend/restart-workerman.sh` | Override restart data directory. |

### Preferences

`settings.json`:

```json
{
  "idioma": "en",
  "wrap": false
}
```

Accepted languages: `en`, `pt`, `fr`, `es`, `de`, `it`. POST updates accept `idioma`, `wrap`, or both. Invalid values are rejected. Updates are written atomically.

`bookmarks.json`:

```json
[]
```

Bookmarks contain absolute paths under `$HOME`, type `pasta` or `ficheiro`, at most 1000 entries, no `.` / `..` path components, no escaping symlinks, and no duplicates. Writes are atomic.

### Editor extension and internationalization details

- `wroude-jfsf` receives `ee`, `tt`, `wt`, `ww`, `hh`.
- `wroude-explorer` passes `ee` using file extension and `tt` using file contents through `window.wroudeJfsf.setTexto`.
- `window.wroudeJfsf.obterTexto()` reads current editor content.
- Other components listen for `jfsf:alterado`, `wroude:abrir`, `wroude:erro`, `wroude:guardar`, `welwitschia:*`, `maquinaria:*`, `wroude:idioma-alterado`.
- Git panel has tabs `alteracoes`, `remoto`, `credenciais`, `historico`; actions `atualizar`, `stage`, `unstage`, `pull`, `push`, `init`, `commit`, `remote`.
- SQL panel uses `.sql-editor`, `.sql-resultados`, `.sql-estado`, `.sql-confirm-*`, `.sql-browser-*`, `.sql-create-*`.
- Header tools have `api`, `token`, `lg`, `data-language`, `data-wrap`, `data-open`, `data-close`, `data-ai-action`, `data-arduino-*`, `data-debug`, `data-search`, `data-fqbn`, `data-port`, `data-ino`, `data-baud`.
- Logo click swaps `.painel-botoes` and `.painel-botoes-two`.
- External links are intercepted and opened in a new popup with `noopener,noreferrer`; same-origin and modified-click links are left alone; `download` links are left alone.
- Ctrl/Cmd+F opens WROUDE search, but the blocked forced reload shortcuts `Ctrl+F5`, `Ctrl+Shift+R` are handled in inline JavaScript. Ctrl/Cmd+F does not search inside only the current editor; it uses WROUDE project search.
- `Ctrl+C`, `Ctrl+X`, `Ctrl+A`, `Ctrl+Z`, `Ctrl+Y`, arrow keys, Home/End, PageUp/PageDown, Tab, Enter, Backspace, Delete, Escape are handled in relevant components.

---

## Architecture

```text
AppRun
├── usr/share/wroude/php                         Bundled PHP CLI
├── usr/share/wroude/bin/firefox/firefox         Bundled Firefox
├── usr/share/wroude/profile                     Firefox profile template
├── usr/share/wroude/WROUDE/
│   ├── index.php                                Main HTML + inline CSS/JS page
│   ├── LICENSE                                  MIT license
│   ├── js/                                      Custom Web Components
│   │   ├── jovem-frustrado-sem-futuro.js       <wroude-jfsf> syntax editor
│   │   ├── maquinaria-terminal.js              <maquinaria-terminal>
│   │   ├── wroude-explorer.js                  <wroude-explorer>
│   │   ├── wroude-frameworks.js                <wroude-frameworks>
│   │   ├── wroude-git-panel.js                 <wroude-git-panel>
│   │   ├── wroude-header-tools.js              <wroude-header-tools>
│   │   ├── wroude-imagem.js                    <wroude-imagem>
│   │   ├── wroude-servers.js                   <wroude-servers>
│   │   ├── wroude-sql-panel.js                 <wroude-sql-panel>
│   │   ├── wroude-welwitschia.js               <wroude-welwitschia>
│   │   ├── wroude-window-controls.js           <window-controls>
│   │   └── ...
│   ├── api/                                     PHP JSON APIs + image + preview
│   ├── backend/
│   │   ├── autoload.php                         Workerman autoloader
│   │   ├── server.php                           WebSocket + Bash terminal
│   │   ├── control.sh                           X11 window control
│   │   ├── restart-workerman.sh                 Workerman restart
│   │   └── Workerman/                           Vendored Workerman v4
│   ├── settings/
│   │   ├── language.js                          Translation helper
│   │   ├── languages.json                       Six translation catalogs
│   │   ├── settings.json                        Shipped preferences
│   │   └── bookmarks.json                       Shipped favorites
│   ├── WROUDE ICONS/                            Explorer/logo icons
│   └── WROUDE ICON BUTTONS/                     Header button icons
├── usr/bin/                                     xdotool, wmctrl
├── usr/lib/                                     Bundled shared libraries
├── wroude.desktop                               Desktop launcher
├── wroude.png                                   App icon
└── .DirIcon -> wroude.png                       AppImage icon symlink
```

### Local services

```text
Firefox (desktop renderer)
    │
    ├── HTTP JSON + file + API requests ──► PHP built-in server 127.0.0.1:8283
    │       ├── api/*.php
    │       ├── read/write/ls/criar/ficheiro/apagar
    │       ├── Git / SQLite / frameworks / Arduino / preview
    │       └── window actions / servers / settings
    │
    └── WebSocket ─────────────────────► Workerman 127.0.0.1:8282
            └── proc_open → script → interactive Bash
                    └── WROUDE_TTY / WROUDE_CWD / stdout / stderr markers
```

### Security

- Local services bind to `127.0.0.1`, not public interfaces.
- HTTP APIs require `X-Wroude-Token`, checked with `hash_equals`.
- WebSocket requires token query parameter, accepted origins, valid Bash startup; token checked with `hash_equals`.
- Allowed HTTP origins are `http://127.0.0.1:8283`, `http://localhost:8283`, `tauri://localhost`, `http://tauri.localhost`; CORS emits matching origin; `Vary: Origin`; `Content-Type`, `X-Wroude-Token`, GET/POST/OPTIONS are allowed.
- `OPTIONS` receives `204`.
- JSON responses use `JSON_UNESCAPED_UNICODE`, `JSON_INVALID_UTF8_SUBSTITUTE`; errors use `ok:false`, `erro`.
- `WROUDE_TOKEN` must be non-empty; otherwise access is rejected.
- `api/imagem.php` requires local remote address, token query `token`, readable image under `$HOME`, supported image type; `Cache-Control: no-store`, `X-Content-Type-Options: nosniff`.
- `api/preview.php` requires local access; POST requires token; input HTML must be readable `.html` / `.htm` under `$HOME`; generated one-time preview tickets expire after 300 seconds; temporary files `wroude-preview-*` are `0600`; generated GET uses random 32-hex ID; old tickets are removed.
- `api/restart-server.php` is POST, local-only, requires token, requires `proc_open`, verifies `server.php`, `restart-workerman.sh`, and executable permission; restart-workerman uses `fuser` only on port `8282`, checks port release, checks Workerman restart.
- `api/window-action.php` is POST, local-only, token, only `minimize`, `maximize`, `close`, `focus`.
- `api/servers.php` is GET, local-only, token.
- `api/apagar.php`, `api/criar.php`, `api/write.php`, `api/ficheiro.php`, `api/read.php`, `api/ls.php`, `api/home.php`, `api/ficheiro.php`, `api/write.php`, `api/criar.php`, `api/apagar.php`, `api/ficheiro.php` use backend path protections.
- `caminhoProtegido` blocks `/`, `$HOME`, `/etc`, `/bin`, `/sbin`, `/usr`, `/boot`, `/dev`, `/proc`, `/sys`, `/lib`, `/var`, `$HOME/.ssh`, `$HOME/.gnupg`, and paths inside those protected system locations. It blocks `$HOME` / `/` exactly where `$exato` is true. `/var` includes WROUDE data paths if under `/var`, but normal `$HOME` runtime paths are safe.
- `caminhoExistente` requires real existing path; `caminhoNovo` requires existing parent directory, valid new basename, no `/`, `\`, NUL, `.` or `..`, and unprotected parent.
- Symlinks: `apagar.php` rejects symlink sources; `ficheiro.php` rejects symlink sources and rejects symlink destinations; `criar.php` does not create symlinks. `write.php` uses `realpath`, so a symlink can address its resolved target if `is_file`, `is_writable`, `caminhoProtegido`, and size checks pass; it does not explicitly reject `is_link`. Read-only `read.php` / `ls.php` do not explicitly reject symlinks; `realpath` resolves readable targets subject to API checks. `_comum.php` provides shared checks. `apagar.php` recursively removes contents only after checks.
- Directory deletion blocks deletion of `/`, `$HOME`, protected paths, symlinks, and deletion of a directory containing `$HOME`. Directory copy/move recursion rejects symlinks and prevents moving/copying a folder into itself. Copy restores permissions; move preserves existing checks; rename uses `rename`.
- `apagar.php` recursively unlinks files, links, and removes directories, child first; on inaccessible contents it fails.
- `read.php` rejects NUL, binary, invalid UTF-8, non-file, unreadable, >5 MB. `write.php` rejects protected paths, non-file, unwritable, non-string/missing text, >5 MB; writes temp + rename. `criar.php` creates empty file or `0755` directory. `criar.php` uses `mkdir` default mode `0755`; `_comum` uses `0755`; settings uses `0600` files.
- Git commands run without shell; `GIT_TERMINAL_PROMPT=0`; remote URLs validated; `.git`, `.`, `..`, absolute paths, path escapes are rejected for staged files; no arbitrary Git args. Pull is `--ff-only`; push sets upstream. `origin` add/set-url only. Commit message max 200. History last 8.
- SQLite paths are confined to `$HOME`, reject protected paths, invalid NUL, wrong extension. Existing paths are resolved with `realpath`; symlinks are accepted only when the real target remains inside `$HOME`, is readable/writable as required, is not protected, and has a supported extension. `SQLite3` is opened read-only for reads; `SQLITE3_OPEN_READWRITE` for mutations; `SQLITE3_OPEN_READWRITE | SQLITE3_OPEN_CREATE` only when `create` opens a newly checked file. Single-statement scanner strips/understands quotes/comments; deny dangerous statements; mutation confirmation required. Identifiers are quoted; table names are validated against actual schema; rows columns are read from schema; `LIMIT` / `OFFSET` are integers. `load_extension`, `writable_schema`, `ATTACH`, `DETACH`, `VACUUM`, `PRAGMA`, transaction commands are blocked. SQLite queries use `SQLite3`, `SQLITE3_ASSOC`; invalid UTF-8 values are replaced in JSON.
- Frameworks restrict project names, destination directory, protected paths, allowed frameworks/managers, source/metadata hosts for downloads, command construction. No shell strings for `proc_open`; arguments are arrays. Commands run in project directory; external tools are located in `PATH`, `~/.local/bin`, `~/go/bin`, `~/.opencode/bin`. `opencode` itself is optional. `arduino-cli`, `php`, `node`, `npm`, `pnpm`, `yarn`, `bun`, `python`, `python3`, `javac`, `java`, `flutter`, `git`, `curl`, `composer`, `go`, `dotnet`, `cargo`, `rustc`, `wails3`, `quarkus`, `ktor`, `qmake`, `cmake`, `unzip`, `spring` etc. are checked only when needed.
- Window control uses `proc_open` arrays; `control.sh` validates one allowed action; uses `xdotool`, `wmctrl`, `LD_LIBRARY_PATH`, logs under `~/.local/share/wroude`; close stops Workerman and schedules PHP kill; only processes proven to listen on port 8283 with `-S` are killed.
- Bash terminal grants shell access. Use WROUDE only in an account you trust. A valid local token does not make untrusted terminal commands safe.
- Hardcoded `abc123` in current source is a local AppImage token, not a secret suitable for a network deployment. Services bind to localhost, but replace it before reusing WROUDE in a less trusted local environment.

### What `.gitignore` excludes

- `*.AppImage`, `*.AppImage.*`, `*.zsync`, `*.squashfs`, `dist`, `build`, `out`, `target`, `squashfs-root`, `*.deb`, `*.rpm`.
- `usr/share/wroude/bin/`, `usr/share/wroude/php`, `usr/lib/`, `usr/bin/xdotool`, `usr/bin/wmctrl`, `usr/share/wroude/tools/`.
- Logs, PIDs, sockets, temporary files, backups, patches, OS clutter, databases, `.env`, secrets, IDE files, local dependencies. Workerman source is **not** excluded; only generated Workerman logs are excluded.
- Firefox runtime profile files, while keeping `usr/share/wroude/profile/user.js` and `usr/share/wroude/profile/chrome/userChrome.css`.

---

# Complete file-by-file reference

Every source, configuration, documentation, packaging, profile, icon, and asset file in a clean WROUDE source checkout is documented below. Locally generated binary runtime files are listed afterward. Workerman's upstream files have a separate per-file reference.

Paths are relative to repository root. Historical or incidental local files are not part of the project.

## Root and packaging

### `.DirIcon`
AppImage icon symlink pointing to `wroude.png`. Used by AppImage-style directory conventions. The AppRun script itself uses `wroude.png`; Firefox is renamed WROUDE separately.

### `.gitignore`
Repository hygiene. Excludes generated AppImage outputs, build directories, bundled third-party binaries, package caches, runtime data, logs, temporary files, secrets, local IDE settings, and local Firefox profile data. Keeps WROUDE source, assets, defaults, profile templates, packaging scripts, and first-party licenses.

### `AppRun`
Executable Bash AppImage entry point. Starts local PHP + Workerman, prepares user profile/config, exports token/settings/bookmarks environment, finds bundled tools, forces X11, launches Firefox, renames/maximizes/focuses window, opens the correct local URL, and supports restarting or attaching when services are active.

### `README.md`
This documentation. Introduction to WROUDE, OwnScript, features, requirements, installation, development, build, configuration, architecture, security, and complete per-file reference.

### `build-appimage.sh`
Builds the AppImage. Validates `appimagetool` and required components, extracts `xdotool` / `wmctrl` / `libxdo3`, collects shared libraries, stages a temporary AppDir, removes build-only files, invokes `appimagetool`, and accepts output path plus `APPIMAGETOOL`.

### `wroude.desktop`
Desktop Entry. `Type=Application`, `Name=WROUDE`, `Comment=Write Your Code`, `Exec=AppRun`, `Icon=wroude`, `Categories=Development;IDE`, `Terminal=false`, `StartupWMClass=Navigator.firefox-esr`.

### `wroude.png`
Main WROUDE logo/icon PNG. Used for `.DirIcon`, AppImage icon, root references, and packaging validation.

### `packaging/collect-libs.sh`
Collects dynamic shared-library dependencies for `xdotool` and `wmctrl`, filtering system libraries, copying resolved files into `usr/lib`, checking `ldd`, creating directories, and printing compatibility warnings.

### `packaging/extract-tools.sh`
Extracts Debian `.deb` packages for `xdotool`, `wmctrl`, `libxdo3`, installs `xdotool` and `wmctrl`, copies `libxdo.so*`, creates `usr/bin` / `usr/lib`, uses a temporary directory, requires `dpkg-deb`, and reports missing packages.

## Bundled Firefox profile

### `usr/share/wroude/profile/user.js`
Firefox preference template. Disables welcome/onboarding, privacy/terms prompts, telemetry/data reporting, session restore, crash recovery/restoration, devtools, caret browsing, popups related to first-run, password remembering/autofill/footer; enables `toolkit.legacyUserProfileCustomizations.stylesheets`; sets startup/homepage overrides; `browser.shell.checkDefaultBrowser=false`; `browser.startup.page=1`. AppRun later adds/forces disabled `signon.rememberSignons`, `signon.autofillForms`, `signon.showAutoCompleteFooter`.

### `usr/share/wroude/profile/chrome/userChrome.css`
Firefox chrome customization. Hides navigation bar, URL bar, identity/tracking controls, page actions, tabs, title/menubar, sidebar, context menu, status panel; removes spacing; makes content full-screen; disables apparent context-menu visibility. AppRun applies a small `sed` migration to context-menu blocking.

## WROUDE root

### `usr/share/wroude/WROUDE/LICENSE`
MIT license for WROUDE. Copyright (c) 2026 **Pedro Henriques Soares da Silva**. Permission to use, copy, modify, merge, publish, distribute, sublicense, sell, include copyright/license; no warranty; no liability.

### `usr/share/wroude/WROUDE/index.php`
Main page. Requires query `WROUDE_TOKEN=abc123`, otherwise `404`. `<html lang="pt-BR">`, UTF-8, viewport, title WROUDE. Inline CSS styles header, buttons, logo, panels, `wroude-*`, `maquinaria-terminal`, `wroude-jfsf`, responsive layout. Main components: `wroude-explorer`, two `maquinaria-terminal`s, `wroude-welwitschia`, `wroude-imagem`, `wroude-jfsf`. Header components: `wroude-frameworks`, `wroude-sql-panel`, `wroude-git-panel`, `wroude-header-tools`, `wroude-servers`, `window-controls`. Inline scripts configure API/token attributes, `window.wroudeJfsf`, editor/viewer switching, `wroude:abrir`, `welwitschia:*`, panel `mostrar`, `alternarPainelLogo`, `executar`, `obterTexto`, `setTexto`, SQLite/image handling, logo toggle, external-link popup, search shortcuts, blocked reload shortcuts. Loads all JS modules.

## JavaScript components

### `usr/share/wroude/WROUDE/js/jovem-frustrado-sem-futuro.js`
Core `<wroude-jfsf>` web component. No Shadow DOM. CSS injected once. Word-span syntax editor with line numbers, wrapping, rendering, editing, copy/paste, undo/redo, snapshotting, virtual mode, selection, keyboard navigation, auto-save events, tag rendering, mixed rendering, color swatches, syntax dictionary, auto-learning, `JFSF_XC`. Details in [Editor](#editor) and [Syntax token colors](#syntax-token-colors). Attributes `ww`, `hh`, `wt`, `tt`, `ee`. Public `abrirTexto`, `obterTexto`, `aplicarWrap`, `localizarLinha`. The file name is historical; component name is `wroude-jfsf`; source header calls it `wroude-jfsf.js`. Token classes and `PALAVRAS_CHAVE` are defined here. `registrarPalavra`, `registrarDeclaracao`, `registrarDeclaracoesDoTexto`, `registrarDeclaracao`, `palavraExiste`, `DECLARADORES`, `recolorirTudo`, `recolorirLinha`, `destacarSintaxeDoSpan`, `dividirEmFilhos`, `separarEmPartes`, `pintarMistoEmFilhos`, `pintarTagEmFilhos`, `criarSpanComTexto`, `criarNovaLinha`, `agendarSnap`, `moverCursorPara`, `atualizarIndiceDoCursor`, `textoCompleto`, `limparEditor`, `abrirTexto`, `obterTexto`. Syntax handling includes C/C++/JS/TS/PHP/Python/shell-style comments, strings, tags, annotations, PHP `$variables`, numbers, CSS-like tokens, punctuation, properties, types, control/declaration/import/modifier keywords, etc. It is not a full language server.

### `usr/share/wroude/WROUDE/js/maquinaria-terminal.js`
`<maquinaria-terminal>`. Full interactive terminal UI. Attributes `ws`, `token`, `api`. `ws` default `ws://127.0.0.1:8282`, token appended as `?token=`. WebSocket JSON `raw`, `resize`, `stdout`, `stderr`, `cwd`, `WROUDE_CWD`, plain commands. `host.executar(command)`, `maximizar`, `restaurar`, `alternarMax`, `focar`. ANSI/VT rendering, 2000-line buffer, 16-color palette, bold/faint/italic/underline/inverse, foreground/background, alternate screen, screen scrolling, saved cursor, mouse; keyboard arrows, Home/End, PageUp/PageDown, Delete, Backspace, Tab, Escape, Enter, Ctrl+C, password detection, sudo prompt. `ResizeObserver`; cols/rows; cwd; restart Workerman; events `maquinaria:ligado`, `maquinaria:desligado`, `maquinaria:comando-terminou`, `maquinaria:servidor-reiniciado`. `reiniciarWorkerman`, `restart-server.php`. Serial monitor in Arduino uses shell commands external to this component.

### `usr/share/wroude/WROUDE/js/wroude-explorer.js`
`<wroude-explorer>`. File tree, root/home, expand/collapse, hidden files, selected item, rename, create file/folder, delete confirmation, cut/copy/move, rename, bookmarks, folder picker, auto-save, queued writes, read/save, image/SQLite dispatch, HTML, preview dispatch, events. Attributes `api`, `token`, `lg`. Backend routes `home`, `ls`, `read`, `write`, `criar`, `apagar`, `ficheiro`, `bookmarks`, `imagem`. Reads UTF-8 text; refuses binary/too-large; max 5 MB. SQLite dispatch `welwitschia:abrir-base`. Image formats `avif`, `bmp`, `gif`, `ico`, `jpg`, `jpeg`, `png`, `svg`, `webp`. Uses `wroudeJfsf`. Custom events `wroude:abrir`, `wroude:erro`, `wroude:guardar`, `jfsf:alterado`. `guardarFicheiro`, `guardarAutomaticamente`, `enfileirarGravacao`, `lerFavoritos`, `guardarFavoritos`, `abrirPainelFavoritos`. `chamar` validates `ok:true`, sends `X-Wroude-Token`, GET query or POST JSON. `caminhoProtegido`, `caminhoExistente`, `caminhoNovo`, `criar`, `apagar`, `rename`, `copy`, `move`, `move`, `copy`. `ficheiroAberto`. `favoritos`. `raiz`. `apiUrl`. `idioma`. `_idiomaPronto`.

### `usr/share/wroude/WROUDE/js/wroude-frameworks.js`
`<wroude-frameworks>`. Project creator. Attributes `api`, `token`, `lg`. Framework list and manager matrix. Project name/destination validation, home folder picker, framework/manager checks, optional tool installation, remote metadata for Spring/Ktor/Quarkus where supported, project options, confirmations, output events, status, streaming progress, shell quoting, `apiUrl`. Backend `frameworks.php`, `home.php`. Actions `metadata`, `check`, `install`, `browse`, `create`. `planoCriacao`, `executarComEventos`, `gerenciadores`, `frameworks`. See [Supported project scaffolding](#supported-project-scaffolding). Called by header `abrirFrameworks`, `perguntarInstalacao`, `selecionarFerramentas`. Includes automatic installation routes where `comandoInstalacaoGerenciador` supports them. Tool checks include Node.js, PHP, Composer, Python, package managers, Arduino CLI, Flutter, Java, Go, .NET, Rust, Qt, Wails, Quarkus, Ktor, Spring, `curl`, `unzip`. It does not bypass `caminhoProtegido` or backend validation.

### `usr/share/wroude/WROUDE/js/wroude-git-panel.js`
`<wroude-git-panel>`. Git modal. Attributes `api`, `token`, `lg`. Buttons `wg-abrir`, tabs, actions, commit form, remote form, session credentials, history. Backend `git.php`. Actions `status`, `init`, `stage`, `unstage`, `commit`, `remote`, `pull`, `push`, `history`. Sends `X-Wroude-Token`. `usuario`, `tokenGitHub`. `mensagem`, `url`. Selected files are collected from checked checkboxes. `renderizarEstado`, `carregarEstado`, `carregarHistorico`, `acao`, `chamar`. Displays branch, origin, changed files, porcelain state, empty states, errors. Escape/click-outside close. Re-renders translated UI without losing field values. No token persistence; session only.

### `usr/share/wroude/WROUDE/js/wroude-header-tools.js`
`<wroude-header-tools>`. Header actions `arduino`, `debug`, `search`, `settings`, `ai-install`. `openCode`, `opencode`, `mqAI`, `mq`, `explorer`, `frameworks`. Search across project, skipping `.git`, `node_modules`, `.dart_tool`, `build`, `vendor`, `.venv`, reading files, matching lines, sending results to `editor.localizarLinha`. Settings `idioma`, `wrap`, `iniciarIdioma`, `guardarPreferencias`, `mudarLingua`. Arduino UI and logic `verificarArduino`, `instalarArduinoAutomaticamente`, `executarArduino`, `alternarMonitorSerial`, `pararMonitorSerial`, `renderizarBoardsArduino`, `adicionarSaidaArduino`, `abrirFinderArduino`, `carregarFinderArduino`, `selecionarFinderArduino`. API `arduino.php`, `restart-server.php`, `read.php`, `ls.php`, `home.php`, `preview.php`. Run/debug `executarFicheiro`, `executarProjeto`, `abrirJanelaHtmlTeste`, `analisarProjeto`, `runtimeExiste`, `runtimeEmFalta`, `shellQuote`, `executarNoMaquinaria`. Supported file executors in [Supported debug/run operations](#supported-debugrun-operations). OpenCode `abrirAI`, `acaoAI`, `reiniciarWorkermanAntesOpenCode`, `comandoOpenCode`, `iniciarOpenCode`, `shellQuote`. About WROUDE `1.0.0A`, license text, license copyright name Pedro Henriques Soares da Silva, author alias `ERMENENTUM (Peedr0u)`, MIT license. `LICENSE_TEXT`. Ctrl/Cmd+F opens search. Ctrl/Cmd+R is not blocked here; page-level `Ctrl+F5`, `Ctrl+Shift+R` reload blocking is in `index.php`. `ficheiroAtual`, `definirFicheiro`. `api`, `token`. `lg`. Event `wroude:idioma-alterado`. No arbitrary command execution bypass; it sends shell commands to Bash terminal after validating runtime where implemented, which still grants shell access to a trusted user.

### `usr/share/wroude/WROUDE/js/wroude-imagem.js`
`<wroude-imagem>`. Image viewer. Attribute `ii`. Creates framed `<img>`, object-fit contain, safe `alt=""`, draggable false. `attributeChangedCallback`, `atualizarImagem`, removes `src` when empty. CSS injected. No image editing.

### `usr/share/wroude/WROUDE/js/wroude-servers.js`
`<wroude-servers>`. Server/process modal. Attribute `lg`. Button trigger, table `nome`, `enderecos`, `pid`, refresh, close, status, error, loading. API `servers.php`, `X-Wroude-Token`, `api`, `token`. Renders `nome`, `enderecos`, `pid`; truncates name display but title retains full; dispatches local requests. Opens/closes on clicks and Escape; no arbitrary server killing; only listing.

### `usr/share/wroude/WROUDE/js/wroude-sql-panel.js`
`<wroude-sql-panel>`. SQLite launcher/modal. Attribute `lg`. `api`, `token`. Open existing `.sqlite`, `.sqlite3`, `.db`; create simple `.sqlite`; browse home; select tables; run one query; result rendering; mutation confirmation; output to `wroude-welwitschia`. `check`, `browse`, `create`, `tables`, `rows`, `query`. Query `confirmar`, `confirmacaoNecessaria`. `welwitschia:abrir-base`, `welwitschia:resultado-query`. Source includes create extension `.sqlite`; `listarBrowser`, `abrirBrowser`, `abrirCriar`, `criarBase`, `selecionarBase`, `mostrarVisor`, `executarQuery`, `resolverConfirmacao`. Empty states; `SQLite3` availability; version; errors. Full supported query details in [SQLite panel](#sqlite-panel).

### `usr/share/wroude/WROUDE/js/wroude-welwitschia.js`
`<wroude-welwitschia>`. SQLite table viewer. Attributes `ww`, `hh`, `api`, `token`, `lg`. Schema list; selected table; columns + type title; `NULL`; rows; pagination by 100; query results; statuses; empty states. Backend `sqlite.php`. `abrirBase`, `carregarEsquema`, `carregarLinhas`, `renderizarGrelha`, `mostrarResultadoQuery`, `limparDados`. `welwitschia:abrir-base`, `welwitschia:resultado-query`, `welwitschia:atualizar-base`, `welwitschia:fechar`, `welwitschia:fechar`. `welwitschia` name retained. `ww` / `hh`; `api`; `token`. `SQLite3`. Escape/click-outside close; close event returns editor. `queryResult`. No editing of individual cells; query mutation is through SQL panel.

### `usr/share/wroude/WROUDE/js/wroude-window-controls.js`
`<window-controls>`, **not** `<wroude-window-controls>`. Buttons `minimize`, `maximize`, `close`, sends POST `window-action.php`. Attributes `api`, `token`, `lg`. `X-Wroude-Token`. `Content-Type`. `.wwc-button`, `.wwc-status`, `.wwc-status`, `aria-live`. Injected CSS id `wroude-window-controls-css`. `apiUrl`. `enviarAcao`. Focus restoration not guaranteed. `close` backend stops WROUDE servers. (The file name is `wroude-window-controls.js`, component name is `window-controls`.) `focus` action exists in backend but no button renders it in this component.

## Language and translation

### `usr/share/wroude/WROUDE/settings/language.js`
Translation module. Exports `carregarTraducoes`, `idiomaAtual`, `atualizarIdiomaComponente`, `prepararIdiomaComponente`, `mudarLingua`, `definirIdioma`, `consultarPreferencias`, `guardarPreferencias`, `preferenciasAtuais`, `iniciarIdioma`. Loads `languages.json`; default `en`; `HTML_LANGUAGES` `pt-BR`, `en`, `fr`, `es`, `de`, `it`; supported keys `en`, `pt`, `fr`, `es`, `de`, `it`; serial preference save queue; `preferences`, `idiomaGlobal`. Fetches `settings.php`. Sets component `dicionario`, `lang`, `textos`. Skips `wroude-jfsf`, `maquinaria-terminal`. Updates all custom components; calls `renderizarComIdioma`. Emits `wroude:idioma-alterado`.

### `usr/share/wroude/WROUDE/settings/languages.json`
JSON translation catalog. Six languages; 308 keys each. Sections include `ui`, `explorer`, `settings`, `header`, `git`, `sql`, `welwitschia`, `framework`, `servers`, `window`, `arduino`, `terminal`, `editor`, `preview`, `error`, `language`. No code; keys must match `texto[...]` lookups. English default. Portuguese uses `pt-BR` HTML language. Original keys are language-neutral identifiers.

### `usr/share/wroude/WROUDE/settings/settings.json`
Shipped defaults. `idioma: "en"`, `wrap: false`. Copied to `~/.config/wroude/settings.json` if absent. Accepted languages `en`, `pt`, `fr`, `es`, `de`, `it`. `wrap` boolean. No personal bookmarks, tokens, or secrets.

### `usr/share/wroude/WROUDE/settings/bookmarks.json`
Shipped empty favorites array `[]`. Copied to `~/.config/wroude/bookmarks.json` if absent. Personal favorites belong in user config, not repository. Entries require absolute `$HOME` paths, `tipo` `pasta` / `ficheiro`, no duplicates.

## PHP API

All APIs under `api/`, unless noted, are PHP scripts. `_comum.php` is included first. Most require `X-Wroude-Token`. JSON input/output. `ok:true` / `ok:false`. `falhar`. `responder`. See [Security](#security).

### `usr/share/wroude/WROUDE/api/_comum.php`
Shared API foundation. JSON headers. CORS allowed origins. `OPTIONS`. `responder`, `falhar`. Token check `WROUDE_TOKEN`, `X-Wroude-Token`, `hash_equals`. `corpo` JSON. `caminhoProtegido`, `caminhoExistente`, `caminhoNovo`. `caminhoProtegido` exact/broad checks. Protected `/etc`, `/bin`, `/sbin`, `/usr`, `/boot`, `/dev`, `/proc`, `/sys`, `/lib`, `/var`, `/`, `$HOME`, `$HOME/.ssh`, `$HOME/.gnupg`. `caminhoExistente` `realpath`. `caminhoNovo` validates parent, name, protection. `Content-Type`. `Access-Control-Allow-Headers`. `Access-Control-Allow-Methods`. `Access-Control-Allow-Origin`. `Vary`. `JSON_INVALID_UTF8_SUBSTITUTE`. `JSON_UNESCAPED_UNICODE`. Symlink checks are implemented by callers. `HOME`. No global framework beyond these helpers.

### `usr/share/wroude/WROUDE/api/apagar.php`
Delete a readable existing file or recursively delete a directory. `caminhoExistente`, `caminhoProtegido`, reject symbolic links. Recursive directory deletion child-first. Reject protected `/`, `$HOME`, system/protected dirs. Reject symlinks. Reject directory containing `$HOME`. Reject inability to unlink/rmdir. `RecursiveIteratorIterator`, `RecursiveDirectoryIterator`. POST `caminho`. `ok:true`. Hard to undo; backend checks are not a substitute for user caution. Returns `403` protected, `500` failures.

### `usr/share/wroude/WROUDE/api/arduino.php`
Arduino CLI API. GET returns detected tools: `arduino-cli`, `node`, `npm`, `pnpm`, `yarn`, `bun`, `opencode`, `php`, `python3`, `python`, `bash`, `curl`, `javac`, `java`, `flutter`. POST `acao`. `boards` runs `arduino-cli board list --format json`, parses `detected_ports`, `matching_boards`, returns `porta`, `nome`, `fqbn`, `sucesso`, `saida`. `compile`, `upload`. `arquivo` readable `.ino` under `$HOME`. `fqbn` regex. `porta` required for upload. `arduino-cli compile --fqbn ...`, `arduino-cli upload --fqbn ... --port ...`, sketch directory. `upload` port. Output cap `100000`, boards output cap `2000`. Requires `arduino-cli`. `localizarFerramentaArduino`, `executarArduino`, `descodificarJsonArduino`. Searches `PATH`, `~/.local/bin`, `~/.opencode/bin`. `501` Arduino CLI missing. `405`, `400`. Token via `_comum`. No arbitrary FQBN/port command injection because `proc_open` uses arrays; FQBN/port are validated.

### `usr/share/wroude/WROUDE/api/bookmarks.php`
Favorites API. GET returns `favoritos`. POST `favoritos`. Reads `WROUDE_BOOKMARKS_FILE` or `dirname(__DIR__)/settings/bookmarks.json`. Home realpath. Path must be absolute, <=4096, no NUL, no `.` / `..`, inside `$HOME`, no escaping symlink, correct `pasta` / `ficheiro`. Path can not exist yet. Max 1000. Deduplicates. Rejects type mismatch when path exists. Atomic temp + rename, `chmod 0600`. `lerBookmarks`. `caminhoBookmarkValido`. `json`. Home-only favorites. Token. `403`. No arbitrary external favorites.

### `usr/share/wroude/WROUDE/api/criar.php`
Create file or folder. POST `tipo` `pasta` / `ficheiro`, `pai`, `nome`. `caminhoNovo`. Reject existing path. `mkdir` for folder, empty `file_put_contents` for file. `caminhoProtegido`. Returns `caminho`. `ok:true`. Folder mode `0755`. Empty file only. `400`. No recursive create; parent must exist. No overwriting. No symlink creation.

### `usr/share/wroude/WROUDE/api/ficheiro.php`
Rename, copy, move. POST `acao` `rename`, `copy`, `move`, `caminho`, `nome` or `destino`. `caminhoExistente`. Reject symlink. `caminhoProtegido`. Only file/dir. `caminhoNovo`. Destination cannot exist or be symlink. Rename uses `rename`. Copy recursively copies files/dirs, restores permissions, rejects symlinks, fails inaccessible content; destination parent must exist. Move uses copy + recursive remove or `rename`; removes source only after successful copy; failure message `A cópia foi criada, mas não foi possível remover a origem`. Prevent moving/copying directory into itself. Prevent moving folder inside itself. Preserve source checks. `destino` for copy/move existing folder; `nome` for rename. `ok` + `caminho`. `cp` not shell. No cross-device assumptions; move tries `rename` then copy+remove when required. `removerEntrada`, `copiarEntrada`. 

### `usr/share/wroude/WROUDE/api/frameworks.php`
Project scaffolding API. `$gerenciadores`, `$frameworkManagers`. Managers: `npm`, `pnpm`, `yarn`, `bun`, `composer`, `pip`, `uv`, `poetry`, `opencode`, `arduino-cli`, `flutter`, `dotnet`, `gradle`, `go`, `spring`, `ktor`, `quarkus`, `wails`, `tauri`, `qt`. Frameworks listed in README. `localizarExecutavel`, `executarCaptura`, `buscarJsonRemoto`, `metadataSpring`, `caminhoZipPermitido`, `removerArvore`, `baixarEExtrairProjeto`, `estadoGerenciador`, `comandoInstalacaoGerenciador`, `enviarEvento`, `executarComEventos`, `opcao`, `planoCriacao`. Actions `metadata`, `check`, `install`, `browse`, `create`. `metadata` sources allowed only `start.spring.io`, `start.ktor.io`, `code.quarkus.io`; HTTPS port 443. `metadata` currently returns Spring metadata, Ktor settings, or Ktor-generated data only where implemented; Ktor uses `start.ktor.io`, Spring uses `start.spring.io`, and Quarkus is created with `quarkus create app`. Downloads for generated ZIP projects use `curl`; extraction uses PHP `ZipArchive` or `unzip`. `check` returns installed/missing prerequisites; `check` can check one `gerenciador`. `install` attempts supported official/package-manager installation; `install` requires available `comandoInstalacaoGerenciador`; `create` validates framework/manager/name/destination/protection; runs preparation, project generator, generated-file insertion, and download steps; emits progress/output via `enviarEvento`; `executarComEventos`. Project name regex; destination must exist/writable/unprotected; no existing project; validates `caminhoProtegido`; protected system dirs. Project templates include npm/pnpm/yarn/bun, Composer, Flutter, dotnet, Spring/Ktor/Quarkus initializers, Wails, Tauri, Qt, Neutralino, Electron, Avalonia, Blazor, FastAPI, Laravel, Symfony, NestJS, Fastify, Gin, etc. Fails unknown framework. No arbitrary commands from user; commands are constructed internally.

### `usr/share/wroude/WROUDE/api/git.php`
Git API. `$raizConfig`, `$raiz`, `executarGit`, `exigirSucesso`, `verificarRepositorio`, `obterOrigin`, `validarCaminhos`, `autenticarGitHub`, `estadoGit`. Root `WROUDE_GIT_ROOT` or WROUDE directory; realpath; must be repo root. `proc_open` array `git`. `GIT_TERMINAL_PROMPT=0`. `status`, `init`, `stage`, `unstage`, `commit`, `remote`, `pull`, `push`, `history`. `status` porcelain v1 `-z`, untracked all; XY + path; rename/copy extra field. Branch; origin; no branch `(sem branch)`. `init`. `stage` `git add --`, `unstage` `git restore --staged --`. `commit -m`. `remote` `remote add origin` / `remote set-url origin`. HTTPS or SSH remote regex; no CR/LF/NUL. `pull --ff-only origin`, `push --set-upstream origin HEAD`. GitHub HTTPS authorization `http.extraHeader`, Basic base64 username/token; session credentials supplied per request; neither token logs nor config. `history` `git log -8 --format=%h%x1f%s%x1f%an%x1f%ar`. `ok`. No arbitrary Git commands. Requires repo initialized except `status` / `init`. Commit requires 1..200 chars. Path restrictions. `403`, `400`, `500`.

### `usr/share/wroude/WROUDE/api/home.php`
Returns user's real home directory in `caminho`, `ok:true`. `HOME`, `_SERVER['HOME']`. Requires `_comum`. No arguments. Home must exist. Equivalent to `cd ~`. 

### `usr/share/wroude/WROUDE/api/imagem.php`
Serve readable image. **Does not use `_comum`.** Local remote address `127.0.0.1` / `::1`. Requires `WROUDE_TOKEN`, query `token`, query `caminho`, `hash_equals`. `realpath`. Must be inside `$HOME`. Supported `avif`, `bmp`, `gif`, `ico`, `jpg`, `jpeg`, `png`, `svg`, `webp`. Content type. `Content-Length`. `Cache-Control:no-store`. `X-Content-Type-Options:nosniff`. Returns `404`, not JSON error. No directory listing. No editing. Token query not header.

### `usr/share/wroude/WROUDE/api/ls.php`
List one directory level. GET `caminho`. `caminhoExistente`. Require directory/readable. `scandir`. Skip `.` / `..`. Return `caminho`, `pai`, `itens`, `ok`. Each item has `nome`, `tipo` `pasta` / `ficheiro`, `tamanho`, `oculto`. Hidden if name starts `.`. Folders first then case-insensitive alphabetic. No recursion. `403`. Token. No deletion. Symlinks classification uses `is_dir`; backend mutations reject symlinks. Directory size reported 0. `pai` null at root. 

### `usr/share/wroude/WROUDE/api/preview.php`
HTML preview. **Custom auth/token flow.** `ficheiroPreviewPermitido`. `prepararHtmlAutonomo`. `GET` `?id=`. `POST` `file_path`. `_comum`. `GET` `id` 32 hex lowercase. Temp ticket `wroude-preview-ID`, JSON `html_conteudo`, `expira`; one-time read; `unlink`; expiry `time()+300`. Old `wroude-preview-*` tickets older than 300 seconds removed. `html`. Input `.html`, `.htm`, readable file under `$HOME`. Inline local relative assets. External `http`, `https`, `//`, `data`, `mailto`, `tel`, `#` links skipped. Inline `<script src>`, stylesheet `<link>`, `<img>`. `<script>` `</script>` escaped in embedded JS. `<img>` data URI MIME `jpg`, `jpeg`, `png`, `gif`, `webp`, `svg`, fallback `application/octet-stream`. CSS link `rel=stylesheet`. `style`. Content-Security-Policy `default-src 'self' 'unsafe-inline' 'unsafe-eval' data:; frame-src 'self'`. `Cache-Control:no-store`. `X-Content-Type-Options:nosniff`. `Referrer-Policy:no-referrer`. Returns `ok` + `url` `preview.php?id=...`. **Note:** `GET` checks `id` before loading `_comum`, so generated preview `GET` uses random one-time ticket, not `X-Wroude-Token`. `POST` requires normal `_comum` token. Preview contents can include unsafe inline JS by design; generated preview URLs are local, random, one-time, short-lived. Preview only accepts HTML, not arbitrary file serving. 

### `usr/share/wroude/WROUDE/api/read.php`
Read file. GET `caminho`. `caminhoExistente`. Must be file/readable. Max `5 * 1024 * 1024`. `file_get_contents`. Reject NUL. Reject invalid UTF-8 (`preg_match('//u', $t) !== 1`). Reject binary. Reject oversize. Returns `caminho`, `texto`, `ok`. Token. No output streaming. No editing. Errors `ficheiro binário`, `ficheiro maior que 5 MB` are recognized by explorer and translated. 

### `usr/share/wroude/WROUDE/api/restart-server.php`
Restart Workerman. POST. `_comum`. Local `127.0.0.1` / `::1`. Requires `proc_open`, `proc_close`. `backend/server.php`. `backend/restart-workerman.sh`. `executarReinicio`. `proc_open([$script], ...)`. `WROUDE_TOKEN`. `restart-workerman.sh`. Success `ok`, `mensagem` `Workerman restarted on port 8282.`. No arbitrary script path. `405`, `403`, `500`, `501`, `404`. It does not restart PHP built-in server; it restarts only Workerman. `window-action close` separately stops PHP if closing. Maquinaria terminal uses it to restart terminal service. 

### `usr/share/wroude/WROUDE/api/servers.php`
List listening processes. GET. `_comum`. Local. `obterListeners`. Reads `/proc/net/tcp`, `/proc/net/tcp6`. Filters `0A` (LISTEN). Decodes addresses. IPv4 reverse byte order. IPv6 word reversal. Builds inode map. Reads `/proc/PID/fd`. Matches `socket:[inode]`. PID map. Process name from `/proc/PID/cmdline`, cwd. `/proc/PID/cmdline`. Detects WROUDE-managed `server.php`. Returns `pid`, `nome`, `enderecos`, `gerido`. `nomeScript`. Sort. No kill action. `ok`. Requires permission readable `/proc`, otherwise partial output. No arbitrary process data beyond name/PID/address. 

### `usr/share/wroude/WROUDE/api/settings.php`
Preferences API. `WROUDE_SETTINGS_FILE` or shipped `settings.json`. GET returns `preferencias`. POST `idioma`, `wrap`, or both. Defaults `idioma=pt`, `wrap=false`; shipped settings may override. `$idiomas=['en','pt','fr','es','de','it']`. Validates. Atomic tempnam + rename; `chmod 0600`. Creates settings dir. `json`. `ok`. Rejects no recognized keys. `GET`, `POST`. `405`. Requires `_comum`. Bad shipped/user JSON `settings.json contém JSON inválido`. `wer`. 

### `usr/share/wroude/WROUDE/api/sqlite.php`
SQLite API. Home confinement. `exigirSQLite`. `SQLite3`. `citarIdentificador`. `temUmaInstrucao`. `tipoInstrucao`. `normalizarValor`. `estaDentroDaHome`. `validarPastaHome`. `validarFicheiroSqlite`. `abrirSqlite`. `check`, `browse`, `create`, `tables`, `rows`, `query`. Query details in [SQLite panel](#sqlite-panel). `check` returns `sqlite`, `sqlite3`, `pdoSqlite`, `php`. `create` checks simple `.sqlite`, rejects existing paths/symlinks, requires writable dir, creates empty SQLite. `tables` reads `sqlite_master`, `PRAGMA table_info`. `rows`. `rows` returns at most 200 API rows per request; WROUDE panel pages request 100. Offset. Safe identifier quoting. Blob/invalid UTF-8 `[BLOB: N bytes]`. Mutation confirmation. No `load_extension`. No `writable_schema`. No multi-statement. No arbitrary `PRAGMA`. `SQLITE3_OPEN_READONLY`, `SQLITE3_OPEN_READWRITE`. `SQLITE3_OPEN_READWRITE | SQLITE3_OPEN_CREATE`. `SQLITE3_ASSOC`. 

### `usr/share/wroude/WROUDE/api/window-action.php`
Window controls. POST. `_comum`. Local. `minimize`, `maximize`, `close`, `focus`. `control.sh`. `pidsEscutandoNaPorta`. `argumentosProcesso`. `phpServidorEmExecucao`. `pararWorkerman`. `agendarParagemPhpServidor`. `proc_open`. On `close`, run `server.php stop`, identify only PIDs listening on `8283` with `-S`, schedule `kill -TERM`, `sleep 1`. `control.sh`. Logs `error_log`. `ok`, `mensagem`. `501`. `control.sh` `minimize`, `maximize`, `close`, `focus`. No arbitrary shell command. `focus`. 

### `usr/share/wroude/WROUDE/api/write.php`
Atomic write. POST `caminho`, `texto`. `caminhoExistente`. Require existing file. `caminhoProtegido`. Require writable. `texto` string. Max `5 MB`. Temporary `.tmp`, `file_put_contents(..., LOCK_EX)`, `rename`. Cleans temp. `ok`. Does not create new files; use `criar.php`. NUL in `texto` is not explicitly rejected; no separate binary check is performed. Writes any string; existing invalid UTF-8 files can be overwritten if `caminhoExistente`, `is_file`, `is_writable`, `caminhoProtegido`, and size checks pass. `5 * 1024 * 1024`. 

## Backend

### `usr/share/wroude/WROUDE/backend/autoload.php`
Autoloader for Workerman v4. Requires `Workerman/Autoloader.php`. Loads `ConnectionInterface`, `TcpConnection`, `AsyncTcpConnection`, `UdpConnection`, `AsyncUdpConnection`, `EventInterface`, `Event`, `Select`, `Worker`, `Timer`, `Protocols/Websocket`, `Protocols/Frame`, `Protocols/Text`. WROUDE server only strictly needs some, but they are loaded. No application logic. 

### `usr/share/wroude/WROUDE/backend/server.php`
Workerman WebSocket terminal. `maquinaria terminal Wroude IDE (com proc_open)`. `WROUDE_DATA`, `WROUDE_TOKEN`. Runtime `~/.local/share/wroude/workerman`. `server.pid`, `workerman.log`, `server.status`. `Worker::$pidFile`, `Worker::$logFile`, `Worker::$statusFile`. `Worker("websocket://127.0.0.1:8282")`, count 1. `onWorkerStart`. `iniciarSessao`. `script -qfc 'printf "WROUDE_TTY:%s\n" "$(tty)"; exec bash --noediting -i' /dev/null`. `proc_open`. Stdin pipe. Non-blocking stdout/stderr. `TERM=xterm-256color`, `COLORTERM=truecolor`. `stty -echo`, `PS2=''`. `WROUDE_TTY`. `WROUDE_TTY` marker. `WROUDE_TTY:%s`. `WROUDE_CWD`. `WROUDE_CWD:`. `stdout`, `stderr`. `cwd`. `aplicarRedimensionamento`. `stty -F /dev/pts/N cols X rows Y`. Cols clamp 20..400; rows clamp 5..200. `/dev/pts/[0-9]+`. `onWebSocketConnect`. `$ORIGENS_OK`. Origin allow list. `WROUDE_TOKEN`, query `token`, `hash_equals`. Closes unauthenticated connections. `onMessage`. `raw` writes raw string. `resize`. Plain input writes command + `\n`; plain messages also cause `WROUDE_CWD` echo only when sent by `maquinaria-terminal`; raw shell input doesn't. `onClose`. Timer `0.05`. Closes pipes and calls `proc_close`. `Worker::runAll()`. No PHP API logic. 

### `usr/share/wroude/WROUDE/backend/control.sh`
X11/XWayland window control. `acao`. `minimize`, `maximize`, `close`, `focus`. `BACKEND_DIR`, `APPDIR`, `XDOTOOL`, `WMCTRL`, `LD_LIBRARY_PATH`, `LOG_DIR`, `LOG_FILE`. Requires `DISPLAY`. `falhar`. `executar`. `wmctrl -l`, find WROUDE window ids, `xdotool windowminimize`, `wmctrl -r WROUDE -b toggle,maximized_vert,maximized_horz`, `wmctrl -c WROUDE`, `wmctrl -a WROUDE`. `wmctrl` `-N` rename in AppRun. `minimize`. Logs `window-control.log`. Requires bundled `xdotool`, `wmctrl`. Exits `1`. No arbitrary action. `close`. 

### `usr/share/wroude/WROUDE/backend/restart-workerman.sh`
Restart Workerman. `BACKEND_DIR`, `APP_DIR`, `PHP`, `DATA_DIR`, `LOG`, `TOKEN`. `WROUDE_DATA`, `WROUDE_TOKEN`. `fuser`. Requires `fuser`, executable bundled PHP, token. `mkdir`. `fuser -k 8282/tcp`. Tolerates `fuser` exit code 1. Fails >1. Waits up to 5 seconds for port `8282` free; checks `/dev/tcp`. Runs `php server.php start -d`. `WROUDE_DATA`, `WROUDE_TOKEN`. Waits up to 5 seconds for port open. Logs `workerman-restart.log`. `set -euo pipefail`. No restart of PHP `-S`. 

## Workerman

Workerman is vendored in the repository at `usr/share/wroude/WROUDE/backend/Workerman`, currently version **4.1.13**. Its origin is `https://github.com/walkor/Workerman.git`; it has its own MIT license. The source snapshot is included; only the nested `.git` directory is not. No WROUDE-specific modifications are present in the checked-out Workerman source. WROUDE loads a minimal subset in `backend/autoload.php`. Every currently present upstream Workerman file is listed below.

### `Workerman/Autoloader.php`
Workerman class autoloader.

### `Workerman/Connection/AsyncTcpConnection.php`
Async outgoing/listening TCP connection class extending `TcpConnection`.

### `Workerman/Connection/AsyncUdpConnection.php`
Async UDP connection class extending `UdpConnection`.

### `Workerman/Connection/ConnectionInterface.php`
Abstract base class / connection contract: sending, closing, properties, buffers, protocols, statistics, callbacks.

### `Workerman/Connection/TcpConnection.php`
TCP connection class; buffered reads/writes, protocol decoding, `send`, `close`, `pauseRecv`, `resumeRecv`, `destroy`, `pipe`, `consumeRecvBuffer`, `getSocket`, `bufferIsEmpty`, `maxSendBufferSize`, `maxPackageSize`, error/send buffers, connection statistics, SSL handshake.

### `Workerman/Connection/UdpConnection.php`
UDP connection class; `send`, `close`, remote/local address helpers, socket access, protocol handling.

### `Workerman/Events/EventInterface.php`
Event loop interface constants `EV_READ`, `EV_WRITE`, `EV_EXCEPT`, `EV_SIGNAL`, `EV_TIMER`, `EV_TIMER_ONCE`. Methods: `add`, `del`, `clearAllTimer`, `loop`, `destroy`, `getTimerCount`.

### `Workerman/Events/Event.php`
Event loop using PECL `event` (`ext-event`).

### `Workerman/Events/Ev.php`
Event loop using PECL `Ev` (`ext-ev`).

### `Workerman/Events/Libevent.php`
Event loop using PECL `libevent` (`ext-libevent`).

### `Workerman/Events/React/Base.php`
Base adapter implementing ReactPHP `LoopInterface`, bridging React event-loop APIs to Workerman event APIs.

### `Workerman/Events/React/ExtEventLoop.php`
ReactPHP `ExtEventLoop` adapter.

### `Workerman/Events/React/ExtLibEventLoop.php`
ReactPHP `ExtLibeventLoop` adapter.

### `Workerman/Events/React/StreamSelectLoop.php`
ReactPHP `StreamSelectLoop` adapter.

### `Workerman/Events/Select.php`
Pure-PHP `stream_select` event loop; default event loop.

### `Workerman/Events/Swoole.php`
Swoole event-loop adapter.

### `Workerman/Events/Uv.php`
`ext-uv` event-loop adapter.

### `Workerman/Lib/Constants.php`
Workerman constants: `WORKERMAN_CONNECT_FAIL`, `WORKERMAN_SEND_FAIL`, `OS_TYPE_LINUX`, `OS_TYPE_WINDOWS`, PHP compatibility, `Pcre.jit` disabled.

### `Workerman/Lib/Timer.php`
Compatibility timer class extending `Workerman\Timer`.

### `Workerman/Protocols/Frame.php`
Length-prefixed frame protocol.

### `Workerman/Protocols/Http.php`
HTTP protocol parser and response generation.

### `Workerman/Protocols/Http/Chunk.php`
HTTP chunked encoding helper.

### `Workerman/Protocols/Http/Request.php`
HTTP request object with connection, session, headers, body, cookies, files, query, server data, method, URI, protocol, path.

### `Workerman/Protocols/Http/Response.php`
HTTP response object with status, headers, body, cookies, streaming helpers.

### `Workerman/Protocols/Http/ServerSentEvents.php`
Server-sent events formatting.

### `Workerman/Protocols/Http/Session.php`
HTTP session handling.

### `Workerman/Protocols/Http/Session/FileSessionHandler.php`
File-backed session handler.

### `Workerman/Protocols/Http/Session/RedisClusterSessionHandler.php`
Redis Cluster-backed session handler.

### `Workerman/Protocols/Http/Session/RedisSessionHandler.php`
Redis-backed session handler.

### `Workerman/Protocols/Http/Session/SessionHandlerInterface.php`
Session handler interface.

### `Workerman/Protocols/ProtocolInterface.php`
Protocol contract.

### `Workerman/Protocols/Text.php`
Simple newline-delimited text protocol.

### `Workerman/Protocols/Websocket.php`
Server-side WebSocket protocol.

### `Workerman/Protocols/Ws.php`
Additional WebSocket protocol implementation.

### `Workerman/Protocols/Http/mime.types`
MIME type map for HTTP serving.

### `Workerman/Timer.php`
Scheduled one-shot and repeating timers integrated with Workerman event loops.

### `Workerman/Worker.php`
Main `Worker` class: listening sockets, worker processes, daemonization, reload, shutdown, logging, callbacks `onWorkerStart`, `onWorkerStop`, `onWorkerReload`, `onWorkerExit`, `onConnect`, `onMessage`, `onClose`, `onError`, `onBufferDrain`, `onBufferFull`, `onWebSocketConnect`, `onWebSocketClose`, `onWebSocketPing`, `onWebSocketPong`, protocol, transport, user/group, name, count, status. Version `4.1.13`.

### `Workerman/composer.json`
Composer package `workerman/workerman`, PHP `>=7.0`, PSR-4 `Workerman\`, MIT license, suggested `ext-event`, upstream links. No separate dependencies.

### `Workerman/MIT-LICENSE.txt`
Workerman MIT license.

### `Workerman/README.md`
Upstream Workerman documentation and examples.

### `Workerman/.gitignore`
Upstream Workerman ignored files: `logs`, `.buildpath`, `.project`, `.settings`, `.idea`, `.DS_Store`.

### `Workerman/.github/FUNDING.yml`
Upstream funding metadata.

## Icons and assets

### `usr/share/wroude/WROUDE/WROUDE ICONS/delete.png`
Delete icon used in Explorer.

### `usr/share/wroude/WROUDE/WROUDE ICONS/favourite.svg`
Favorites icon used in Explorer.

### `usr/share/wroude/WROUDE/WROUDE ICONS/new-file.png`
New-file icon used in Explorer.

### `usr/share/wroude/WROUDE/WROUDE ICONS/new-folder.png`
New-folder icon used in Explorer.

### `usr/share/wroude/WROUDE/WROUDE ICONS/ocultos.png`
Show-hidden-files icon used in Explorer.

### `usr/share/wroude/WROUDE/WROUDE ICONS/open-folder.png`
Open-folder icon used in Explorer.

### `usr/share/wroude/WROUDE/WROUDE ICONS/refresh.png`
Refresh icon used in Explorer.

### `usr/share/wroude/WROUDE/WROUDE ICONS/save-file.png`
Save-file icon shipped with WROUDE. Currently not referenced by first-party JS in this checkout; saving is automatic.

### `usr/share/wroude/WROUDE/WROUDE ICONS/wroude-logo.png`
PNG WROUDE logo shipped with WROUDE. Currently not referenced by first-party JS in this checkout; `wroude-logo.svg` is used.

### `usr/share/wroude/WROUDE/WROUDE ICONS/wroude-logo.svg`
Main SVG WROUDE logo used by `index.php`.

### `usr/share/wroude/WROUDE/WROUDE ICON BUTTONS/AI.svg`
AI/OpenCode button icon.

### `usr/share/wroude/WROUDE/WROUDE ICON BUTTONS/arduino.png`
Arduino button icon.

### `usr/share/wroude/WROUDE/WROUDE ICON BUTTONS/debug.png`
Debug button icon.

### `usr/share/wroude/WROUDE/WROUDE ICON BUTTONS/explorer.svg`
Explorer button icon.

### `usr/share/wroude/WROUDE/WROUDE ICON BUTTONS/framework.svg`
Framework/project-creator button icon.

### `usr/share/wroude/WROUDE/WROUDE ICON BUTTONS/git.png`
Git button icon.

### `usr/share/wroude/WROUDE/WROUDE ICON BUTTONS/search-magnifying-glass-svgrepo-com.svg`
Search button icon.

### `usr/share/wroude/WROUDE/WROUDE ICON BUTTONS/server.svg`
Servers button icon.

### `usr/share/wroude/WROUDE/WROUDE ICON BUTTONS/sql.png`
SQL button icon.

### `usr/share/wroude/WROUDE/WROUDE ICON BUTTONS/terminal.png`
Terminal button icon.

## Locally generated / bundled runtime files

These are not first-party source files and are excluded by `.gitignore`. A full development AppDir or built AppImage may contain them.

### `usr/share/wroude/php`
Bundled PHP CLI executable. Required for AppImage. May be executed as PHP server/CLI. Provide PHP `SQLite3`. Not a WROUDE source file.

### `usr/share/wroude/bin/firefox/`
Embedded Firefox installation. Contains hundreds of Firefox runtime files. Required for AppImage. `firefox` launcher, `firefox-bin`, `libxul.so`, `omni.ja`, `libonnxruntime.so`, `libgkcodecs.so`, `libssl3.so`, `libnss3.so`, `libnspr4.so`, `libnssutil3.so`, `libfreeblpriv3.so`, `libsoftokn3.so`, `libsmime3.so` if present, `libplc4.so`, `libplds4.so`, `libxul` dependencies, `browser/omni.ja`, `browser/` chrome, `defaults/`, `distribution/`, `fonts/`, `gmp-clearkey/`, `icons/`, `sig` files, etc. Individual Firefox internals are upstream Firefox files, not documented one by one. `libxul.so` in current checkout exceeds GitHub's 100 MB per-file limit. Publish a release AppImage instead.

### `usr/bin/xdotool`
Bundled `xdotool` executable extracted from `.deb`. Used by `control.sh`. Generated.

### `usr/bin/wmctrl`
Bundled `wmctrl` executable extracted from `.deb`. Used by `control.sh`. Generated.

### `usr/lib/*.so`, `usr/lib/*.so.*`
Shared libraries collected by `packaging/collect-libs.sh` plus `libxdo.so*`. Current checkout includes `libSM.so.6`, `libXt.so.6`, `libxkbcommon.so.0`, `libglib-2.0.so.0`, `libXmu.so.6`, `libpcre2-8.so.0`, `libXtst.so.6`, `libXpm.so.4`, `libXext.so.6`, `libICE.so.6`, `libXinerama.so.1`, `libxdo.so.3`, `libatomic.so.1`. Generated. Core system libraries may be intentionally skipped.

### `usr/share/wroude/tools/xdotool*.deb`
Debian package for `xdotool`, build input. Current package `xdotool_1%3a3.20160805.1-5.1_amd64.deb`. Build only. 

### `usr/share/wroude/tools/wmctrl*.deb`
Debian package for `wmctrl`, build input. Current package `wmctrl_1.07+git20240228.1105759-1_amd64.deb`. Build only. 

### `usr/share/wroude/tools/libxdo3*.deb`
Debian package for `libxdo3`, build input. Current package `libxdo3_1%3a3.20160805.1-5.1_amd64.deb`. Build only. 

### `usr/share/wroude/tools/`
Directory containing build-time `.deb` packages. Removed from packaged stage. Excluded from source Git. 

---

# Repository `.gitignore`

Root `.gitignore` currently:

```gitignore
*.AppImage
*.AppImage.*
*.zsync
/dist/
/build/
/out/
/target/
/squashfs-root/
*.squashfs
*.deb
*.rpm

/usr/share/wroude/bin/
/usr/share/wroude/php
/usr/lib/
/usr/bin/xdotool
/usr/bin/wmctrl
/usr/share/wroude/tools/

*.log
*.pid
*.status
*.sock
*.tmp
*.temp
*.bak
*.backup
*.old
*.orig
*.rej
*.swp
*.swo
*.swx
*~

.DS_Store
._*
Thumbs.db
ehthumbs.db
Desktop.ini
.directory
.Trash-*

*.sqlite
*.sqlite3
*.db
*.db-journal
*.sqlite-wal
*.sqlite-shm

.env
.env.*
*.local
secrets.json
*.pem
*.key
*.p12
*.pfx
id_rsa*
id_ed25519*

.vscode/
.idea/
*.iml
*.code-workspace
.project
.classpath
.settings/
.factorypath
.history/

node_modules/
vendor/
.npm/
.yarn/
.pnpm-store/
__pycache__/
*.py[cod]
.venv/
venv/
.pytest_cache/
```

Firefox runtime-only profile paths are ignored under `usr/share/wroude/profile/`, but `user.js` and `chrome/userChrome.css` templates are not. Full current `.gitignore` may contain comments in addition to patterns above.

---

# License

WROUDE is released under the **MIT License**. Copyright (c) 2026 **Pedro Henriques Soares da Silva**. See [`usr/share/wroude/WROUDE/LICENSE`](usr/share/wroude/WROUDE/LICENSE). Bundled Workerman also uses MIT licensing; Firefox, PHP, `xdotool`, `wmctrl`, `libxdo`, and other runtime components have their own licenses. A project generated by WROUDE's framework scaffolding is not automatically licensed under WROUDE's license; choose a license for your generated project.

Contributions: preserve existing copyright and license notices, keep services bound to localhost, do not commit secrets or generated binaries, test editor, terminal, API, SQLite, Git, framework, Arduino, preview, window-control, packaging, and AppImage changes on a trusted local account, run PHP syntax checks, run JavaScript syntax checks, inspect `git diff`, rebuild/retest the AppImage, update this file-by-file reference when adding files. New files must be documented here. 
