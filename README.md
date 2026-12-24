# EVA-UI-Pannel

**ACTIVE TIME REMAINING — 正面视图**

[English version](./README.en.md)

EVA 风格的装甲风 HUD 倒计时／时钟界面。HTML + CSS + 原生 JS + SVG 滤镜，无构建步骤，双击 `src/活動限界まで.html` 即可运行。

![EOE](./image/EOE.jpg)
![ROE](./image/ROE.jpg)
![EVA-05](./image/EVA-05.jpg)

---

## 特性

- **三套主题**：EOE（TV 版）、ROE（新剧场版）、ROE EVA-05（[破] 里真希波驾驶的局地限用型暂设机体）。点左下角斜槽按 EOE → ROE → EVA-05 循环
- **第四种皮肤 A.T Field**：ROE 下的紫红渐变滤镜，由配置抽屉、定时规则或控制台开启；不与蓝滤镜共存，告急时只弹 DANGER 格
- **红 / 蓝滤镜**：最后 7 秒与「獣化」共用红滤镜；予備默认蓝，内部归零的蓝滤镜由配置抽屉开启
- **配置抽屉**：可改倒计时时长、左右侧边、滤镜开关与定时触发规则。`Tab` 打开/关闭，配置保存在浏览器 `localStorage`
- **充电式装甲背景**：断电纯黑，通电后沿「左下 → 右上」扫掠充能显现
- **五种供电状态**：主電源 OFF ／ 外部 ／ 予備 ／ 内部 ／ 归零
- **三视图与时长档位**：倒计时（≤9 分钟显示 `M:SS.CC`，10–59 分钟显示 `MM:SS.CC`，>59 分钟显示 `HH:MM:SS`）、24H 时钟、12H 时钟
- **开机自检 + 乱码启动**：外部通电时 STOP → SLOW → NORMAL 依次点亮；切内部先随机乱码，定格后再起跑
- **警戒 / 归零**：最后 7 秒整体切红闪烁；归零锁 STOP 红条，标题分组异步闪烁，ROE / EVA-05 的 DANGER 格抬起后静止
- **獣化（The Beast）**：ROE 通电下点「裏コード」，进入 [破] 里真希波启动的野兽模式
- **移动端**：配置抽屉可从对应侧边边缘向内滑打开

## 文件结构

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
    │   ├── base.css        # 01–16 共用底座
    │   ├── roe.css         # 17–18 ROE 配色与几何
    │   ├── red.css         # 19/19a 红滤镜、獣化动效
    │   ├── blue.css        # 20 蓝滤镜
    │   ├── eva05.css       # 21 EVA-05
    │   └── at-field.css    # 22 A.T Field 紫红渐变
    ├── js/
    │   ├── random.js
    │   ├── glitch.js
    │   ├── config.js
    │   ├── seven-seg.js
    │   └── wallpaper-bridge.js
    └── font/
        ├── EVA-Matisse_Classic.ttf  # 日文（需自行放入）
        ├── HelveticaNeue-Bold.otf   # 英文标题/大字（需自行放入）
        └── Helvetica.ttf            # 英文小字（需自行放入）
```

CSS 外链顺序即层叠顺序；JS 外链顺序为 `random.js` → `glitch.js` → `config.js` → `seven-seg.js` → `wallpaper-bridge.js` → 内联主脚本。

## 快速开始

```bash
git clone https://gitee.com/AmadeusC204/eva-ui-pannel.git
cd eva-ui-pannel/src
ls font/                          # 确认三个字体已就位
open 活動限界まで.html            # 双击打开即可
```

想用静态服务器（字体加载更稳）：

```bash
python3 -m http.server 8080
# 访问 http://localhost:8080/活動限界まで.html
```

## 用法

| 操作 | 效果 |
|---|---|
| 点 `主電源供給システム` | 通電／断电。开机回初始态（外部 · 倒计时）并触发自检 |
| 点 `内部` | 进入内部供电：乱码 → 定格 → 倒计时；归零时再点 = 重新开始 |
| 点 `外部` | 内部时退回外部待机；外部时切到 `予備 / AUXILIARY`。EVA-05 下无予備 |
| 点标题左侧小方块 | 循环：倒计时 → 24H → 12H |
| 点左下角斜槽 | EOE → ROE → ROE EVA-05 → EOE 循环 |
| 点 `STOP / SLOW / NORMAL / RACING` | 手动覆盖档位指示（外部默认 NORMAL，内部默认 RACING，归零锁定 STOP） |
| 点 `裏コード / 登録する` | ROE + 通电下切换獣化；EVA-05 下无效 |
| `Ctrl` / `⌘` / `Shift` + 点同一个框 | 打开参考视频（B 站） |
| `Tab` | 打开 / 关闭配置抽屉；抽屉打开时 `Esc` 也关闭抽屉 |
| `Enter` / `Space` | 激活当前聚焦的按钮或控件 |
| `Esc` | 退出獣化（配置抽屉优先消耗此键） |
| 从侧边边缘向内滑 | 移动端打开配置抽屉，反方向滑关闭 |

> 旧版的 `F` 键已移除；予备蓝 / 归零蓝 / A.T Field 现在统一在配置抽屉的「滤镜」区切换。

> 断电时数码管、模式框、按钮、DANGER 框一律隐藏，只留黑色装甲轮廓；ROE 左下斜槽仍会亮，这是既定观感。

> EVA-05 是 ROE 的结构变体：全英文标题、黑底黄点背景、数码管黄→橙渐变；无予備、无獣化、无蓝滤镜，告急只弹出 DANGER 格。

## 配置抽屉

配置由 `js/config.js` 管理，保存在 `localStorage` 的 `eva-timer-config-v1`。分享页面时不会带上别人的规则：每台设备、每个浏览器各自保存。

### 倒计时时长

- 时 / 分 / 秒输入，点「应用」生效，范围 1 秒～24 小时
- 档位由 `EVA_CFG.tier()` 决定：`short`（≤9 分钟，5 位数码管）、`mid`（10–59 分钟，6 位数码管）、`long`（>59 分钟，6 位 `HH:MM:SS`）
- 「恢复默认」回到 5 分钟、无规则、左侧抽屉，也会清掉已保存的配置

### 触发规则

| 字段 | 可选值 |
|---|---|
| 轴 | `内部剩余`（倒计时剩余时间，单位分钟）／ `现在时刻`（一天中的时刻） |
| 动作 | `红` / `予备` / `AT` / `獣化`，可多选 |

- 规则是**闹钟语义**：只在跨过设定时间的那一刻触发一次。设定的时刻已经过去时，要等下一次到来（现在时刻规则即等第二天），不会立即生效
- 修改配置只重置该轴的触发标记，让改过的规则在下次跨点时重新触发，不会立刻进滤镜
- `内部剩余` 轴的规则只在「内部 + 倒计时」生效；切到外部、予備或时钟视图会暂时失效，切回内部倒计时即恢复
- `现在时刻` 轴的规则在时钟视图生效；红动作在时钟态也会正确显示红皮和抬起 DANGER
- 最后 7 秒的红是内置告急，始终让滤镜让位

### 滤镜与侧边

- `予备滤镜`：切予备蓝；仅在予備 / 内部归零场景可用
- `A.T Field 滤镜`：紫红渐变皮肤；仅 ROE、非獣化、非 EVA-05 可用，与蓝滤镜互斥
- `侧边`：抽屉贴左或贴右，影响桌面布局与移动端滑动方向

## 状态机

JS 只维护源头状态，`render()` → `syncBody()` 把它们算成 `<body>` 上的类与 `data-skin`，CSS 两者都读。皮肤互斥在 `resolve()` 一处裁决，CSS 正向消费 `data-skin`，不再靠皮肤维的 `:not()` 排除。

```js
mode         // MODE_OFF / MODE_EXTERNAL / MODE_RESERVE / MODE_INTERNAL / MODE_ZERO
viewMode     // VIEW_COUNTDOWN / VIEW_CLOCK_24 / VIEW_CLOCK_12
roe          // 配色：true = ROE，false = EOE
eva05        // ROE EVA-05：roe + eva05 同时为 true
beast        // 獣化（仅 ROE + 通电、非 EVA-05）
atFieldOpt   // A.T Field 开关（仅 ROE、非獣化、非 EVA-05）
barOverride  // 功能条手动档位，null = 跟随状态
blueOpt      // { reserve, zero } 两个场景的蓝滤镜开关
debugForce   // 控制台锁：danger / blue
ruleForce    // 定时规则触发的临时效果，含来源轴
```

`data-skin` 取值：

| 值 | 含义 |
|---|---|
| `eoe` / `eoe-danger` | EOE 默认 / EOE 告急红 |
| `roe` / `roe-danger` | ROE 默认 / ROE 全屏红 |
| `roe-beast` | 獣化 |
| `roe-blue` | 予备蓝 / 归零蓝 |
| `roe-e05` | EVA-05 |
| `roe-at-field` | A.T Field |

`body` 上的状态类：

| class | 含义 |
|---|---|
| `pw` | 主电源接通，充能动画 + UI 淡入 |
| `clk` | 时钟视图 |
| `cd-wide` | 当前时长使用 6 位数码管档位 |
| `cdrun` | RACING 红条进入循环；A.T 下与 DANGER 交替 |
| `roe` / `eva05` | 当前主题 |
| `reserve` | 予備供电 |
| `zero` | 活動限界到達 |
| `beast` | 獣化 |
| `blue` / `atField` | 蓝滤镜 / A.T Field 生效 |
| `danger` | 全屏红告急 |
| `atDanger` / `edanger` | A.T / EVA-05 下只弹 DANGER 格 |
| `cfgopen` / `cfg-right` | 配置抽屉打开 / 停靠右侧 |

另有 `body.dataset.mode = 'internal' | 'external'`，给内部/外部两套文案用。

### 控制台

`EVA.set({...})` 改状态并统一走 `render()`；`EVA.state()` 查看当前状态；`EVA.reset()` 回断电态并重置配置。`EVA_CFG` 暴露配置模块的读写接口。

| 目标 | 代码 |
|---|---|
| 开机（外部待机） | `EVA.set({mode:'external'})` |
| 断电 | `EVA.set({mode:'off'})` |
| 内部 / 外部 | `EVA.set({mode:'internal'})` / `EVA.set({mode:'external'})` |
| 时钟视图 | `EVA.set({clock:true})`（12H 用 `EVA.set({clock:12})`） |
| 回倒计时 | `EVA.set({clock:false})` |
| 归零 | `EVA.set({mode:'zero'})` |
| 予備 | `EVA.set({mode:'reserve'})` |
| 告急红 | `EVA.set({danger:true})` |
| ROE 配色 | `EVA.set({roe:true})` |
| ROE EVA-05 | `EVA.set({roe:true, eva05:true})` |
| A.T Field | `EVA.set({roe:true, atField:true})` |
| 蓝滤镜 | `EVA.set({roe:true, blue:true})` |
| 獣化（需通电 ROE） | `EVA.set({mode:'external', roe:true, beast:true})` |
| 交还告急 / 蓝滤镜给状态机 | `EVA.set({danger:null, blue:null})` |
| 改倒计时时长 | `EVA_CFG.setDuration(10)`（分钟） |
| 重置配置 | `EVA_CFG.resetAll()` |

`danger` / `blue` 传 `true` / `false` 会锁定直到传 `null`；其余键未传时保持原值。`EVA_CFG` 还提供 `durationMs`、`rules`、`tier()`、`format()`、`checkRules()`、`addRule()`、`removeRule()`、`resetFired()`、`mount()`。

## 字体

日文标题用 **EVA Matisse Classic**，英文标题/大字用 **Helvetica Neue Bold**（`font-weight:700`），内部/外部、主电源等英文小字用 **Helvetica.ttf**（`@font-face` 名 `EVA Helvetica`，对应 `--enThin`）。三者都通过 `@font-face` 自托管。均为闭源商业字体，**仓库不含字体文件**：

- 请自行把 `EVA-Matisse_Classic.ttf`、`HelveticaNeue-Bold.otf` 和 `Helvetica.ttf` 放进 `src/font/`
- 缺失时分别回退到系统 `serif` / `Arial` / `Arial`，布局不崩但失去原有字形味道
- EVA-05 的标题和标签都走 Helvetica Neue Bold（`--evaFont`），不使用 `--enThin`

## 自定义

### 尺寸

```css
:root{
  --stageW:1300px; --stageH:600px;  /* 可见舞台 */
  --bleed:200px;                    /* 舞台左侧多出的 200px：刻度与斜槽画在这块 */
  --btnR:3px;                       /* 按钮圆角 */
  --enFont:"Helvetica Neue",Arial,sans-serif;  /* 英文标题/大字字体 */
  --enThin:"EVA Helvetica",Arial,sans-serif;   /* 英文小字字体 */
}
```

`fitPanel()` 按窗口等比缩放，改数值不用管缩放。

### 调色

```css
body{
  --amber:#ffac1e;   /* EOE 主色 */
  --red:#ff2415;     /* 警戒红 */
  --cyan:#3fd8ff;    /* 青线 / 刻度基准 */
}
```

ROE 的配色不走这三个，而是 `body.roe{…}` 里的槽位（roe.css 第 17 章）：

| 槽位 | 管什么 |
|---|---|
| `--plateTop / --plateMid / --plateBot` | 面板玻璃三档（`#gPanel` 渐变） |
| `--plateD0 / --plateD1` | 装甲两档明度（`.floorPlate` / `.pshadow`） |
| `--plateCast` | 玻璃投影（`.castShadow / .castShadowLeg`，三套皮肤同值） |
| `--plateRim` | `.prim` 内描边 |
| `--boxBg / --btnOnBg / --powerOnBg / --btnOffBg` | 模式框与主電源底色 |
| `--glineBg` | 分界彩条 |
| `--titleC / --titleEnC` | 标题两档字色（另有 `--titleSh / --titleEnSh` 字光） |

EVA-05 另有一套槽位（eva05.css 第 21 章）；红滤镜在 red.css 第 19 章，蓝滤镜在 blue.css 第 20 章，A.T Field 在 at-field.css 第 22 章。

### 行为常量（主脚本顶部）

| 常量 | 作用 | 默认 |
|---|---|---|
| `DURATION_MS` | 一轮时长，来自 `EVA_CFG` / 配置抽屉 | 5 分钟 |
| `DANGER_AT_MS` | 警戒阈值 | 7000 |
| `SEG_LIGHT_MS / SCRAMBLE_MS / SCRAMBLE_HOLD / HOLD_MS` | 开机乱码与定格节奏 | 100 / 200 / 75 / 600 |
| `BOOT_OFF_MS / BOOT_DROP_MS` | 开机/内部启动时数码管熄灭时刻 | 200 / 260 |
| `POWER_STEP_DELAYS` | 通电自检三档点亮延迟 | 120 / 220 / 320 |

### 样式分区

```text
01–16  EOE / ROE 共用的底座          base.css
17     ROE 配色层（body.roe）         roe.css
18     ROE 立体与按钮                 roe.css
19     红滤镜（獣化 / 告急共用一套红）  red.css
19a    獣化动效与花屏                 red.css
20     蓝滤镜（body.roe.blue）        blue.css
21     ROE EVA-05                    eva05.css
22     A.T Field 紫红渐变             at-field.css
```

> 皮肤互斥在 JS 的 `data-skin` 里裁决，CSS 正向消费 `[data-skin="..."]`。新增皮肤规则不要靠源码顺序或皮肤维的 `:not()` 排除；状态维（如 `.off` / `.zero` / `.cdrun`）的 `:not()` 可以保留。

## 许可

界面代码采用 [GNU Affero General Public License v3.0（AGPL-3.0）](./LICENSE) 授权，详见仓库根目录的 `LICENSE` 文件。

`EVA-Matisse_Classic.ttf`、`HelveticaNeue-Bold.otf` 与 `Helvetica.ttf` 版权归各自原作者／发行方，请勿随仓库再分发，使用前请确保已获合法授权。

---

> *「活動限界まで — あと 5:00.00」*
