# HAERUSKIN 2

[한국어](./README.md) | **English**

A meter skin for ACT OverlayPlugin in Final Fantasy XIV.
It shows your party's DPS and HPS as simple rows, one per player.

> 🚀 Need more features? Try Haeru's **[HaeruBoard](https://github.com/HAERUHAERU/HaeruBoard)** overlay skin.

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

## If the screen looks wrong after an update

If the overlay looks blank or broken right after an update, click **Reload overlay** in the overlay settings of OverlayPlugin, or restart ACT. Your saved settings are kept.

## Features

- **DPS, HPS and Bookmark tabs**: choose which columns each tab shows
- **History**: finished encounters are kept; click one to view it again
- **Themes**: Soul Crystal (job colors), Role, Mint & Chocolate, The Emperor's ACT, Rainbow
- **Graph styles**: Bar, Gradient, Underline
- **Other settings**: opacity, text size, combine or separate pets, hide names, integer or decimal numbers, 한국어 / English
- **Buttons**: save a screenshot, end the encounter

## Maintenance

- Job data, colors, icons and the calculation code (`shared/`) are generated and copied from HaeruBoard. Don't edit them here; run `pnpm skins:sync` in HaeruBoard instead.
- When deploying, change every `?v=` date (`YYYY-MM-DD`) in `index.html` to that day. The version shown in the skin comes from it, and it keeps old cached files from mixing with new ones.
- Plain HTML and JavaScript, deployed as-is with no build step. Only syntax that runs in OverlayPlugin's built-in browser (Chromium 95) is used.

| File | Purpose |
| --- | --- |
| `js/app.js` | Screen: menu, settings, combat table, history |
| `js/combat-rows.js` | Turns the shared core's results into table rows |
| `js/lang.js` | Text, themes, column list |
| `css/style.css` | Styles (including themes, graph styles, opacity) |
| `shared/` | Job data, icons and the shared core copied from HaeruBoard |

## License

[MIT](LICENSE). You may use, modify and redistribute it freely; please keep the copyright and license notice.

- `shared/fonts/roboto-condensed*` is under the SIL Open Font License 1.1 (`shared/fonts/LICENSE-roboto-condensed.txt`).
- FINAL FANTASY XIV names, job icons and other game assets are © SQUARE ENIX CO., LTD. and are not covered by the MIT License.
