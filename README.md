# DarkToggle — Universal Dark Mode

One-click dark mode for any website. Smart CSS inversion with element-aware rendering that preserves images, videos, and code blocks. Fully local, no tracking, no accounts.

## Features

- **Universal Dark Mode** — Works on any website with intelligent CSS inversion
- **Smart Element Detection** — Images, videos, code blocks, and maps are automatically preserved (re-inverted)
- **Per-Site Memory** — Remember dark mode preference for individual sites
- **Customizable Filters** — Adjust intensity, contrast, brightness, and sepia
- **Site Whitelist** — Permanently exclude sites that already have dark mode
- **Smooth Transitions** — Animated toggle with no flashing
- **Badge Indicator** — Shows "ON" badge when dark mode is active on current tab
- **Zero Tracking** — All data stored locally via chrome.storage, nothing leaves your browser

## How It Works

DarkToggle uses CSS filter inversion (`invert()` + `hue-rotate()`) to transform light pages into dark ones. Media elements (images, videos, canvases, iframes) are re-inverted so they appear in their original colors. Form inputs get custom dark styling for readability.

## Controls

| Control | Description |
|---------|-------------|
| **Dark Mode** (global) | Master toggle — enables/disables dark mode across all sites |
| **This Site Only** | Override the global setting for the current site |
| **Intensity** | How strongly colors are inverted (50-100%) |
| **Contrast** | Adjust contrast (80-130%) |
| **Brightness** | Adjust brightness (50-150%) |
| **Sepia** | Add warm sepia tone (0-50%) |
| **Reset** | Reset all filter values to defaults |
| **Whitelist** | Permanently exclude the current site from dark mode |

## Installation

1. Download or clone this extension
2. Open `chrome://extensions/` in Chrome
3. Enable "Developer mode" (top right)
4. Click "Load unpacked" and select this folder
5. Pin the DarkToggle icon in your toolbar

## Permissions

- `activeTab` — To apply dark mode styles to the current tab
- `storage` — To save your preferences locally
- `scripting` — To inject dark mode CSS into pages
- `<all_urls>` — To work on any website you visit

## Privacy

DarkToggle stores all settings locally on your device. No data is collected, transmitted, or shared. No analytics, no tracking, no accounts.

## License

MIT License — Free to use, modify, and distribute.
