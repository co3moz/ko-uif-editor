# ko-uif-editor

Web-based Knight Online `.uif` viewer, editor, and JSON converter with read-only on-the-fly `.dxt` → `.png` texture serving.

![](screenshot.png)

## Quick Start

Run directly inside a Knight Online client directory (read-only — never writes files into your client folder):

```sh
npx ko-uif-editor
```

This starts the server on `http://localhost:3000` and opens it in your browser automatically.

### Examples

```sh
# Target a specific client folder and port
npx ko-uif-editor "C:\NTTGame\KnightOnlineEn" -p 8080

# Compare two or more clients side by side (disables cwd)
npx ko-uif-editor --client "C:\clients\1505" --client "C:\clients\1298"

# Use an HD texture directory (falls back to original textures when missing)
npx ko-uif-editor --hd "C:\path\to\output_dxt"

# Restrict UIF discovery to specific folders
npx ko-uif-editor --glob "{ui,ui_us}/**/*.uif"
```

## CLI Options

| Option | Description | Default |
| --- | --- | --- |
| `-c, --client <path>` | Client directory (repeatable for side-by-side compare/diff; disables cwd) | — |
| `[dir]`, `-d, --dir <path>` | Knight Online client directory | Current directory |
| `--hd <path>` | Optional HD textures directory (enabled via the **HD** toggle in UI) | — |
| `-p, --port <port>` | Server port | `$PORT` or `3000` |
| `-H, --host <host>` | Host address to bind | `0.0.0.0` |
| `-g, --glob <pattern>` | Case-insensitive glob for `.uif` discovery | `**/*.uif` |
| `--no-open` | Do not open the browser automatically | — |
| `-v, --version` | Show version | — |
| `-h, --help` | Show help | — |

## Editor Highlights

- **Quick UIF Browser**: Automatically lists `.uif` files found in the target folder with live filtering and `←` / `→` (`PageUp` / `PageDown`) navigation.
- **Zoom & Pan**: Mouse wheel to zoom (`0.25x`–`10x`, or `?scale=2`), drag to pan, `1:1` to reset.
- **Visual Editing**: Tree inspector, `style` flag controls (alignment, bold, shadow, password, etc.), **Crop Helper** for visual pixel/UV selection, button state pinning (`Normal` / `Hover` / `Down` / `Disable`), animated image playback, and progress bar preview.
- **Top Bar Toggles**:
  - **Outlines**: Show/hide widget borders and `movable` / `click` rect overlays.
  - **HD**: Load textures from `--hd` first (shown only when `--hd` is set).
  - **EUC-KR**: Decode and save strings using EUC-KR / CP949 instead of ASCII.
- **Multi-format Parser**: Parses modern (v0–v2) and legacy (pre-sound) `.uif` files automatically.

## HTTP Endpoints

- `POST /uif2json[?encoding=euc-kr]` — Multipart field `uif` → JSON
- `POST /json2uif[?encoding=euc-kr]` — JSON body → binary `.uif`
- `GET /uif-list` — List discovered `.uif` files and capabilities
- `GET /uif-json?file=<path>[&encoding=euc-kr]` — Parse a `.uif` file from the client directory
- `GET /resource/<path>[?hd=1]` — Serve textures (`.png`, or on-the-fly `.dxt` → `.png` in memory)

## Development

```sh
npm install
node src/app.js   # Serves ./resource on port 80 (or $PORT)
npm test          # Round-trip uif2json -> json2uif tests
```
