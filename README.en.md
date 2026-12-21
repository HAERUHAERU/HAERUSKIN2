# HAERUSKIN 2

[한국어](./README.md) | **English**

<img alt="image" src="https://github.com/user-attachments/assets/6368566f-e6c5-4c89-9f73-6b9c4466e642" />

A meter skin for ACT OverlayPlugin in Final Fantasy XIV.
It shows your party's DPS and HPS as simple rows, one per player.

> 🚀 Need more features? Try Haeru's **[HaeruBoard](https://github.com/HAERUHAERU/HaeruBoard)** overlay skin.

## Features

- **DPS, HPS and Bookmark tabs**: choose which columns each tab shows
- **History**: finished encounters are kept; click one to view it again
- **Themes**: Soul Crystal (job colors), Pastel (softer job colors), Role, Mint & Chocolate, The Emperor's ACT, Rainbow
- **Graph styles**: Bar, Gradient, Underline
- **Other settings**: opacity, text size, combine or separate pets, hide names, integer or decimal numbers, 한국어 / English
- **Buttons**: save a screenshot, end the encounter

## Installation

You need [OverlayPlugin](https://github.com/OverlayPlugin/OverlayPlugin) installed in ACT.

1. ACT → **Plugins** tab → **OverlayPlugin.dll** tab → **New**
2. Enter `HaeruSkin` as the **Name**
3. Set **Preset** to **Custom** and **Type** to **MiniParse**
4. Click **OK**
5. In the new overlay's **URL** field, enter:

```
https://haeruhaeru.github.io/HAERUSKIN2/
```

## Using it with WebSocket

### In OverlayPlugin: when `?HOST_PORT=ws://127.0.0.1/fake/` is added to the URL

When **This is an overlay that requires ACTWebSocket** is checked in the OverlayPlugin overlay settings, OverlayPlugin adds this to the URL by itself. It's how OverlayPlugin passes the data, so this is normal.

- You don't need to do anything. Leave it as it is.
- Don't replace it with an address from "Outside OverlayPlugin" below. That part is for people who use the skin outside ACT.

### Outside OverlayPlugin: add a WebSocket address yourself

This only applies when you open the skin somewhere other than an ACT OverlayPlugin overlay (IINACT, Browsingway, a regular browser and so on). Add the address of the WebSocket server that sends the data. Pick the one that matches your server:

| Add to the URL | When |
| --- | --- |
| `?OVERLAY_WS=ws://127.0.0.1:10501/ws` | OverlayPlugin WSServer protocol (IINACT supports it too) |
| `?HOST_PORT=ws://127.0.0.1:10501` | Old ACTWebSocket protocol |

```
https://haeruhaeru.github.io/HAERUSKIN2/?OVERLAY_WS=ws://127.0.0.1:10501/ws
```

Change the server address and port (`10501`) to match your server's settings.

## If the screen looks wrong after an update

If the overlay looks blank or broken right after an update, click **Reload overlay** in the overlay settings of OverlayPlugin, or restart ACT. Your saved settings are kept.

## Maintenance

- Job data, colors, icons and the calculation code (`shared/`) are generated and copied from HaeruBoard. Don't edit them here; run `pnpm skins:sync` in HaeruBoard instead.
- When deploying, change every `?v=` date (`YYYY-MM-DD`) in `index.html` to that day. The version shown in the skin comes from it, and it keeps old cached files from mixing with new ones.
- Plain HTML and JavaScript, deployed as-is with no build step. Only syntax that runs in OverlayPlugin's built-in browser (Chromium 95) is used.

## License

[MIT](LICENSE). You may use, modify and redistribute it freely; please keep the copyright and license notice.

- `shared/fonts/roboto-condensed*` is under the SIL Open Font License 1.1 (`shared/fonts/LICENSE-roboto-condensed.txt`).
- FINAL FANTASY XIV names, job icons and other game assets are © SQUARE ENIX CO., LTD. and are not covered by the MIT License.
