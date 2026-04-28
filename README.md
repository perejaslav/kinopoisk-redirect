# Kinopoisk Redirect

A small Manifest V3 browser extension for Yandex Browser / Chromium-based browsers.

It lets you open the current Kinopoisk movie or series page through alternative domains by pressing the extension button in the toolbar.

## What it does

By default, the extension does **not** redirect anything automatically.

When you are on a Kinopoisk page and press the toolbar button, the extension changes the current tab URL:

```text
https://www.kinopoisk.ru/series/6589776/
```

into:

```text
https://www.sspoisk.ru/series/6589776/
```

If `sspoisk.ru` fails to load because of a network-level error, the extension automatically tries the fallback domain:

```text
https://www.ggpoisk.ru/series/6589776/
```

If `sspoisk.ru` opens but shows a regular page error such as 404, the browser does not treat that as a failed navigation. In that case, press the extension button again while on `sspoisk.ru`, and it will switch to `ggpoisk.ru` manually.

## URL conversion rules

| Current domain | Button action |
| --- | --- |
| `kinopoisk.ru` | Opens the same path on `sspoisk.ru` |
| `sspoisk.ru` | Opens the same path on `ggpoisk.ru` |
| `ggpoisk.ru` | Does nothing |
| Other domains | Does nothing |

Paths, query parameters, and hash fragments are preserved.

Example:

```text
https://www.kinopoisk.ru/film/12345/?utm=test#reviews
```

becomes:

```text
https://www.sspoisk.ru/film/12345/?utm=test#reviews
```

## Installation

1. Download or clone this repository.
2. Open Yandex Browser / Chromium extensions page:
   - `browser://extensions/`
   - or `chrome://extensions/`
3. Enable **Developer mode**.
4. Click **Load unpacked extension**.
5. Select the repository folder.
6. Pin the extension button to the toolbar if needed.

## Files

```text
kinopoisk-redirect/
├── manifest.json
├── background.js
├── content.js
└── icons/
    ├── icon16.png
    ├── icon32.png
    ├── icon48.png
    ├── icon128.png
    └── icon-preview.png
```

## Permissions

The extension uses:

- `tabs` — to update the current tab URL after the toolbar button is clicked.
- `webNavigation` — to detect network-level loading errors and trigger the fallback from `sspoisk.ru` to `ggpoisk.ru`.
- Host permissions for:
  - `kinopoisk.ru`
  - `sspoisk.ru`
  - `ggpoisk.ru`

The extension does not collect, store, or send user data.

## Version history

### 1.3

- Added fallback from `sspoisk.ru` to `ggpoisk.ru`.
- Automatic fallback works for network-level errors.
- Manual fallback added: pressing the button on `sspoisk.ru` opens `ggpoisk.ru`.

### 1.2

- Changed behavior from automatic redirect to manual toolbar-button redirect.
- Removed automatic URL rewriting rules.
- Kept normal Kinopoisk browsing as the default behavior.

### 1.1

- Reworked redirect mechanism for Manifest V3 compatibility using `declarativeNetRequest`.
- Removed unsupported blocking `webRequest` listener.

### 1.0

- Initial prototype.
- Redirected Kinopoisk URLs to `sspoisk.ru`.
- Added basic extension structure and icons.

## License

No license has been specified yet.
