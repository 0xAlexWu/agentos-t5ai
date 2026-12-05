# INJ Pass OS — iOS 7–10 风格 UI 预览（v3）

目标硬件：TuyaOpen **T5AI-Board + 3.5″ LCD**（ILI9488 / GT1151），**320 × 480 竖屏**，RGB565，触摸。
无依赖、无需构建：双击 `index.html` 即可。**若要使用真实麦克风**，请用本地服务器打开（`getUserMedia` 需要安全上下文）：

```bash
python3 -m http.server 8765 --bind 127.0.0.1 --directory /path/to/injpass-ios-ui
```

然后打开 http://127.0.0.1:8765/ 。

## 文件

- `index.html` 预览外壳（设备边框、缩放 1×/1.5×/2×/Fit、白/深色、重播开机/激活）
- `css/style.css`、`js/app.js` UI 本体（320×480 逻辑像素）
- `assets/logo.svg` 产品标（仅预览页侧栏/favicon；设备开机与激活页已去掉 Logo）
- `tools/make-screenshots.py` 重新生成 `screenshots/`

## 激活流程（6 步）

1. 语言 Language（English / 简体中文，选择后立即切换激活文案）
2. 连接方式：同一 Wi-Fi / 蓝牙 / 扫描二维码（标题为“通过手机连接 INJ Pass 进行激活”）
3. 连接中 / 验证码 / 摄像头取景，直至手机确认激活
4. 选择 PIN 长度（4 / 6 / 自定义 8–16 位）
5. 输入 PIN
6. 完成

激活页视觉：白底、左上 “‹ Back”、右上灰色 “n / N”、居中细线图标、粗黑标题、灰色副标题、浅灰圆角列表（选中行打勾）、底部全宽黑色 Continue、页脚 “INJ Pass · AgentOS”。深色模式为黑底、白字、白色按钮。设备屏幕上的开机页与激活页均无 Logo。

## 主界面 4×3 应用

Snowflake（❄ 冷模式）替换了 Collectibles；**Voice（语音/麦克风）替换了 Phone**。Dock 仍为 Pay / Scan / NFC / Settings。

Voice 应用：深红背景 + 金色麦克风。浏览器预览在授权后通过 `getUserMedia` + Web Audio 做实时电平/波形，并用 `MediaRecorder` 录音与回放；无权限或 `file://` 下回退为演示波形。固件上应对应 T5AI 板载的 **2 颗麦克风**，通过 TuyaOpen 音频 API 采集。

开机：仅文字 “INJ Pass” / “AgentOS is starting…” + 银色进度条，时长 ≥ 4.2 秒。

URL 参数：`?theme=dark&scale=1&screen=home|setup|boot&freeze=0.55&bare&fresh&lang=zh`。
快捷键：H/Esc 返回主屏，L 切换主题。所有余额、密钥、二维码均为演示数据。

## v4 主屏

- 单一 4×4 主屏（16 个应用），已去掉 Dock 与 Today 第二页。Settings 在右下角。
- Contacts 更名为 Address Book（地址簿）：牛皮纸拟物图标与内页（A–Z 索引、纸纹、手写风格条目）。
- Settings 图标为拉丝灰金属齿轮（拟物）。
- 状态栏时间在顶栏正中。

## v5 — skeuomorphic icon set
All home icons except Snowflake were redrawn as small material scenes (leather, felt, brushed steel, glass, wood, enamel, coins) inside a common glossy squircle tile, lit from the top-left. Source: `js/icons.js` (defs + one SVG scene per icon; `INJ_TILE` adds gloss/bevel). Address Book and Settings keep their own art and get the same gloss/bevel overlay. `tools/make-screenshots-v5.py` renders the home @2x and the 4x contact sheet (`screenshots/80-icon-sheet-4x.png`).

## v6 — Snowflake tile + Multisig
- Snowflake now uses the same glossy squircle tile as the rest of the set: black lacquer / obsidian background with a crisp white ice-crystal snowflake (faint frost halo, embossed depth, tiny sparkles). Still clearly white-on-black.
- The Voice (microphone) home slot is now **Multisig** (多重签名): wine-felt tile, parchment document, and a 2-of-3 wax-seal scene (red + gold stamped, one empty ring). Label: Multisig. Home badge `1` marks a pending approval.
- Multisig app: demo 2-of-3 Family Vault, signers (This device, Alex’s iPhone, Backup key) with status, a pending send at 1/2 signatures, Approve / Reject, and a short Sign flow that completes to 2/2 → Executed.
- Voice is no longer on the 4×4 home grid, but the app code is kept (`APPS.voice`, live/simulated mic). Open it with `INJ.openApp('voice')`.
- Screenshots: `tools/make-screenshots-v6.py` → `80-icon-sheet-4x.png`, home light/dark @2x, `81-multisig-pending@2x.png`, `82-multisig-executed@2x.png`.
