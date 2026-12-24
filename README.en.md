# EVA-UI-Pannel

**ACTIVE TIME REMAINING — Front View**

[中文说明](./README.md)

An Evangelion-inspired armored HUD countdown / clock. HTML + CSS + plain JavaScript + SVG filters, with no build step — just open `src/活動限界まで.html`.

![EOE](./image/EOE.jpg)
![ROE](./image/ROE.jpg)
![EVA-05](./image/EVA-05.jpg)

---

## Features

- **Three themes** — EOE (TV series), ROE (Rebuild films), and ROE EVA-05 (the locally limited provisional unit piloted by Mari in [2.0]). Cycle them from the diagonal notch at the bottom-left
- **A fourth skin: A.T Field** — a purple→red gradient filter available in ROE from the config drawer, a timed rule, or the console. It never coexists with the blue filter, and Danger only pops the DANGER cell
- **Red / blue filters** — the final 7 seconds and "The Beast" share the red filter. Reserve is blue by default; blue at Internal zero is enabled from the config drawer
- **Config drawer** — change countdown duration, drawer side, filter switches and timed trigger rules. Press `Tab` to open/close; settings are saved in the browser's `localStorage`
- **Charging armor background** — pitch black when off; sweeps in from bottom-left to top-right on power-on
- **Five power states** — OFF / External / Reserve / Internal / Zero
- **Three views and duration tiers** — countdown (`M:SS.CC` up to 9 minutes, `MM:SS.CC` from 10–59 minutes, `HH:MM:SS` above 59 minutes), 24H clock, 12H clock
- **Self-check + scramble boot** — powering up in External lights STOP → SLOW → NORMAL in sequence; entering Internal scrambles the digits, freezes, then starts counting
- **Danger / zero states** — turns blood-red and blinks for the final 7 seconds; on zero the STOP bar locks, the title blinks on its own rhythm, and the ROE / EVA-05 DANGER cell lifts and holds still
- **The Beast (獣化)** — in ROE while powered, click「裏コード」to enter the beast mode Mari triggers in [2.0]
- **Mobile** — open the config drawer by swiping inward from its configured edge

## Structure

```text
.
├── README.md / README.en.md
├── image/
│   ├── EOE.jpg
│   ├── ROE.jpg
│   └── EVA-05.jpg
└── src/
    ├── 活動限界まで.html
    ├── css/
    │   ├── base.css        # 01–16 shared base
    │   ├── roe.css         # 17–18 ROE palette and geometry
    │   ├── red.css         # 19/19a red filter and Beast motion
    │   ├── blue.css        # 20 blue filter
    │   ├── eva05.css       # 21 EVA-05
    │   └── at-field.css    # 22 A.T Field gradient
    ├── js/
    │   ├── random.js
    │   ├── glitch.js
    │   ├── config.js
    │   ├── seven-seg.js
    │   └── wallpaper-bridge.js
    └── font/
        ├── EVA-Matisse_Classic.ttf  # Japanese font (place it yourself)
        ├── HelveticaNeue-Bold.otf   # English titles / large labels (place it yourself)
        └── Helvetica.ttf            # Small English labels (place it yourself)
```

CSS link order is the cascade order. JS loads in this order: `random.js` → `glitch.js` → `config.js` → `seven-seg.js` → `wallpaper-bridge.js` → the inline main script.

## Quick Start

```bash
git clone https://gitee.com/AmadeusC204/eva-ui-pannel.git
cd eva-ui-pannel/src
ls font/                          # make sure all three fonts are in place
open 活動限界まで.html            # double-click to run
```

Or use a static server (more reliable font loading):

```bash
python3 -m http.server 8080
# open http://localhost:8080/活動限界まで.html
```

## Usage

| Action | Effect |
|---|---|
| Click `主電源供給システム` | Toggle main power. Powering up resets to External + countdown and runs the self-check |
| Click `内部` | Enter Internal: scramble → freeze → count down. Clicking again at zero restarts |
| Click `外部` | From Internal, drop back to External standby; from External, switch to `予備 / AUXILIARY`. No Reserve in EVA-05 |
| Click the small block left of the title | Cycle: countdown → 24H → 12H |
| Click the bottom-left notch | EOE → ROE → ROE EVA-05 → EOE |
| Click `STOP / SLOW / NORMAL / RACING` | Manually override the gear indicator (External defaults to NORMAL, Internal to RACING, zero locks STOP) |
| Click `裏コード / 登録する` | Toggle The Beast (ROE + powered only); no effect in EVA-05 |
| `Ctrl` / `⌘` / `Shift` + click the same box | Open the reference video (bilibili) |
| `Tab` | Open / close the config drawer; `Esc` also closes it while open |
| `Enter` / `Space` | Activate the focused button or control |
| `Esc` | Leave The Beast (the config drawer consumes this key first) |
| Swipe inward from the configured edge | Open the config drawer on mobile; swipe back to close |

> The old `F` shortcut has been removed. Reserve blue, zero blue and A.T Field are all switched from the drawer's filter section.

> While powered off, the digits, mode boxes, buttons and DANGER box all hide — only the black armor silhouette stays. The ROE bottom-left notch still glows; that is intended.

> EVA-05 is a structural variant of ROE: all-English titles, yellow dots on black, and a yellow→orange segment gradient; no Reserve, no Beast, no blue filter, and Danger only pops the DANGER cell.

## Config Drawer

Configuration is managed by `js/config.js` and stored under `eva-timer-config-v1` in `localStorage`. Sharing the page does not share rules: each device and browser keeps its own copy.

### Countdown duration

- Hour / minute / second inputs; click Apply to commit. Range: 1 second to 24 hours
- The tier comes from `EVA_CFG.tier()`: `short` (≤9 minutes, five digits), `mid` (10–59 minutes, six digits), `long` (>59 minutes, six-digit `HH:MM:SS`)
- Restore default returns to 5 minutes, no rules, left-side drawer, and clears the saved configuration

### Trigger rules

| Field | Options |
|---|---|
| Axis | `Internal remaining` (countdown remaining, in minutes) / `Current time` (time of day) |
| Actions | `Red` / `Reserve` / `AT` / `Beast`, multiple selection allowed |

- Rules behave like alarms: they fire once when the configured time is crossed. If the time has already passed, the rule waits for the next occurrence (for a current-time rule, tomorrow) — it never fires immediately
- Editing a configuration only resets that axis's fired marker, so the changed rule can fire at the next crossing; it does not activate the filter right away
- `Internal remaining` rules are active only in Internal + countdown. They are temporarily suppressed in External, Reserve and clock views, and resume when Internal countdown returns
- `Current time` rules are active in clock view; a Red action there correctly shows the red skin and lifts DANGER
- The final-7-seconds red is a built-in danger state and always takes precedence over filters

### Filters and side

- `Reserve filter`: toggles Reserve blue; available only in Reserve / Internal zero
- `A.T Field filter`: the purple→red skin; available only in ROE when not Beast and not EVA-05, and mutually exclusive with blue
- `Side`: dock the drawer left or right, affecting desktop layout and the mobile swipe direction

## State Machine

The JS keeps a few source states. `render()` → `syncBody()` turns them into classes and `data-skin` on `<body>`, both consumed by CSS. Skin exclusion is decided in one place, `resolve()`, and CSS consumes `data-skin` positively — no skin-level `:not()` exclusion.

```js
mode         // MODE_OFF / MODE_EXTERNAL / MODE_RESERVE / MODE_INTERNAL / MODE_ZERO
viewMode     // VIEW_COUNTDOWN / VIEW_CLOCK_24 / VIEW_CLOCK_12
roe          // palette: true = ROE, false = EOE
eva05        // ROE EVA-05: roe + eva05 both true
beast        // The Beast (only valid in ROE, powered, and not EVA-05)
atFieldOpt   // A.T Field switch (ROE, not Beast, not EVA-05 only)
barOverride  // manual gear index, null = follow state
blueOpt      // { reserve, zero } blue-filter switches per scenario
debugForce   // console locks: danger / blue
ruleForce    // temporary effects from timed rules, including source axis
```

`data-skin` values:

| Value | Meaning |
|---|---|
| `eoe` / `eoe-danger` | EOE default / EOE danger red |
| `roe` / `roe-danger` | ROE default / ROE full-screen red |
| `roe-beast` | The Beast |
| `roe-blue` | Reserve blue / zero blue |
| `roe-e05` | EVA-05 |
| `roe-at-field` | A.T Field |

State classes on `<body>`:

| Class | Meaning |
|---|---|
| `pw` | Main power on: charge animation + UI fade-in |
| `clk` | Clock view |
| `cd-wide` | Current duration uses the six-digit timer tier |
| `cdrun` | RACING bar loop; under A.T Field it alternates with DANGER |
| `roe` / `eva05` | Current theme |
| `reserve` | Reserve supply |
| `zero` | Limit reached |
| `beast` | The Beast |
| `blue` / `atField` | Blue filter / A.T Field active |
| `danger` | Full-screen red danger |
| `atDanger` / `edanger` | DANGER cell only, under A.T Field / EVA-05 |
| `cfgopen` / `cfg-right` | Config drawer open / docked right |

There is also `body.dataset.mode = 'internal' | 'external'` for the two label sets.

### Console

`EVA.set({...})` changes state and runs `render()`; `EVA.state()` reports the current state; `EVA.reset()` returns to power-off and resets the configuration. `EVA_CFG` exposes the configuration module.

| Target | Code |
|---|---|
| Power on (External standby) | `EVA.set({mode:'external'})` |
| Power off | `EVA.set({mode:'off'})` |
| Internal / External | `EVA.set({mode:'internal'})` / `EVA.set({mode:'external'})` |
| Clock view | `EVA.set({clock:true})` (12H: `EVA.set({clock:12})`) |
| Back to countdown | `EVA.set({clock:false})` |
| Zero | `EVA.set({mode:'zero'})` |
| Reserve | `EVA.set({mode:'reserve'})` |
| Danger red | `EVA.set({danger:true})` |
| ROE palette | `EVA.set({roe:true})` |
| ROE EVA-05 | `EVA.set({roe:true, eva05:true})` |
| A.T Field | `EVA.set({roe:true, atField:true})` |
| Blue filter | `EVA.set({roe:true, blue:true})` |
| The Beast (needs powered ROE) | `EVA.set({mode:'external', roe:true, beast:true})` |
| Hand danger / blue back to the state machine | `EVA.set({danger:null, blue:null})` |
| Change countdown duration | `EVA_CFG.setDuration(10)` (minutes) |
| Reset configuration | `EVA_CFG.resetAll()` |

`danger` / `blue` stay locked when set to `true` / `false` until you pass `null`; the other keys keep their current values when omitted. `EVA_CFG` also exposes `durationMs`, `rules`, `tier()`, `format()`, `checkRules()`, `addRule()`, `removeRule()`, `resetFired()` and `mount()`.

## Font

The Japanese title uses **EVA Matisse Classic**, English titles / large labels use **Helvetica Neue Bold** (`font-weight:700`), and the small en labels (internal / external, power supply, etc.) use **Helvetica.ttf** (`@font-face` name `EVA Helvetica`, exposed as `--enThin`). All three are self-hosted via `@font-face`. They are closed commercial fonts, so **none of the files is included in this repo**:

- Drop `EVA-Matisse_Classic.ttf`, `HelveticaNeue-Bold.otf` and `Helvetica.ttf` into `src/font/` yourself
- Missing? They fall back to `serif` / `Arial` / `Arial` respectively — layout stays intact, but you lose the intended glyph flavor
- EVA-05 uses Helvetica Neue Bold for both titles and labels (`--evaFont`); it does not use `--enThin`

## Customization

### Sizing

```css
:root{
  --stageW:1300px; --stageH:600px;  /* visible stage */
  --bleed:200px;                    /* 200px extra on the left of the stage: ticks and the notch live there */
  --btnR:3px;                       /* button corner radius */
  --enFont:"Helvetica Neue",Arial,sans-serif;  /* English titles / large labels */
  --enThin:"EVA Helvetica",Arial,sans-serif;   /* small en labels */
}
```

`fitPanel()` scales the whole panel to fit the window, so these numbers are safe to edit.

### Colors

```css
body{
  --amber:#ffac1e;   /* EOE primary */
  --red:#ff2415;     /* danger red */
  --cyan:#3fd8ff;    /* ticks / separator base */
}
```

ROE does not use those three; its palette is a set of slots in `body.roe{…}` (roe.css chapter 17):

| Slot | Controls |
|---|---|
| `--plateTop / --plateMid / --plateBot` | panel glass, three stops of the `#gPanel` gradient |
| `--plateD0 / --plateD1` | armor brightness, two levels (`.floorPlate` / `.pshadow`) |
| `--plateCast` | glass shadow (`.castShadow / .castShadowLeg`, same value across all three skins) |
| `--plateRim` | `.prim` inner stroke |
| `--boxBg / --btnOnBg / --powerOnBg / --btnOffBg` | mode boxes and power key fills |
| `--glineBg` | divider bars |
| `--titleC / --titleEnC` | the two title colors (plus `--titleSh / --titleEnSh` glow) |

EVA-05 has its own slots in eva05.css chapter 21; the red filter is in red.css chapter 19, blue in blue.css chapter 20, and A.T Field in at-field.css chapter 22.

### Behavior constants (top of the main script)

| Constant | Purpose | Default |
|---|---|---|
| `DURATION_MS` | one round, sourced from `EVA_CFG` / the drawer | 5 minutes |
| `DANGER_AT_MS` | danger threshold | 7000 |
| `SEG_LIGHT_MS / SCRAMBLE_MS / SCRAMBLE_HOLD / HOLD_MS` | boot scramble and freeze timing | 100 / 200 / 75 / 600 |
| `BOOT_OFF_MS / BOOT_DROP_MS` | digit blackout moments on power-up / internal start | 200 / 260 |
| `POWER_STEP_DELAYS` | self-check step delays | 120 / 220 / 320 |

### Style chapters

```text
01–16  shared base for EOE / ROE          base.css
17     ROE palette layer (body.roe)       roe.css
18     ROE 3D geometry and buttons        roe.css
19     red skin (Beast / Danger)          red.css
19a    Beast motion and glitch            red.css
20     blue filter (body.roe.blue)        blue.css
21     ROE EVA-05                         eva05.css
22     A.T Field gradient                 at-field.css
```

> Skin exclusion is decided by `data-skin` in JS, and CSS consumes `[data-skin="..."]` positively. Do not add new skin rules that rely on source order or a skin-level `:not()`; state-level `:not()` (`.off` / `.zero` / `.cdrun`, etc.) is fine.

## License

Interface code is licensed under the [GNU Affero General Public License v3.0 (AGPL-3.0)](./LICENSE) — see the `LICENSE` file in the repository root.

`EVA-Matisse_Classic.ttf`, `HelveticaNeue-Bold.otf` and `Helvetica.ttf` are the property of their respective authors / publishers. Do not redistribute them with this repo; make sure you have a valid license before using them.

---

> *「活動限界まで — あと 5:00.00」*
