# SafeOS for Tuya T5AI

INJ Pass Pro 风格的嵌入式桌面原型，目标硬件为 **T5-BOARD_V102 + T5-BOARD-35565LCD**：ILI9488 显示、GT1151 触摸、320 × 480 竖屏。

图标参考 iOS 7–11，采用明亮克制的渐变底色、白色简洁图形与统一圆角。包含黑底品牌开机（Powered by Injective）、默认深色桌面及可选白色水滴背景、每页三行两列、共三页；支持左右滑动、长按排序、跨页拖动、壁纸选择。左上角固定显示 Safe Mode，已移除问候文案与音效设置。桌面 About 已替换为手机配对，设备信息与许可说明收进 Settings。

**当前状态：原生 LVGL 本机编译和触摸模拟测试通过；T5AI 交叉编译和实机烧录尚未完成。** 原电脑空间不足，未生成可交付固件，也未改动开发板原程序。钱包、交易、AI、云盘等目前使用演示内容，尚未连接真实服务。

![Native LVGL home screen](firmware/validation/native-safe-mode-home.png)

## 2026-12-05 开发进度

Receive 一次显示一个地址和二维码，默认 INJ，通过唯一的 Show EVM / Show INJ 按钮来回切换。浏览器版使用当前钱包地址；原生版新增授权账户接入接口，未连接账户时不显示占位地址。原生 LVGL 实际帧缓冲中的 INJ → EVM → INJ 三次切换已通过独立解码测试；分页、长按排序和跨页拖动测试也已通过。

新增 [`ui-v6/`](ui-v6/README.md)：基于提供的 v6 ZIP，白色水滴主屏、真实本地钱包创建、24 个恢复词和加密钱包存储；可选采集电脑麦克风作为额外输入。此钱包功能当前在浏览器中运行，尚未移植至开发板。

```bash
python3 -m http.server 8765 --bind 127.0.0.1 --directory ui-v6
```

原生 C 界面新增静态 RGB565 水滴背景，移除持续背景动画和实时阴影。真实 LVGL 主机测试验证静止桌面 1 秒零重绘，并通过拖动/跨页/背景切换回归。尚未测量真机帧率。

**没有生成、发布或烧录新版设备固件。** 板载钱包/麦克风/Wi-Fi/BLE 尚待集成；完整 SDK 和工具链未恢复，本机可用空间不足。详细状态见 [`firmware/RELEASE_STATUS.md`](firmware/RELEASE_STATUS.md)。

## 两个开发 Track

- **体验固件 UI**：`http://localhost:8765/tracks/experience/?screen=home&app=pay&scale=1`。产品界面移除调试标签；Pay 支持 Visa / Mastercard、卡片充值与独立美元余额、终端触碰、PIN 确认、翻转与圆环动画、扣款回执。初始体验 PIN 为 `1234`，设置设备 PIN 后锁屏及 Pay 使用新 PIN，仅接受卡名和尾号，不接入银行或真实资金。卡片与余额在当前页面会话内保留，刷新重置。
- **真实固件开发**：`http://localhost:8765/tracks/real/`。保留真实钱包加密与锁屏路径；未接入银行卡/NFC 支付，也不加载体验 Pay 的账本。

这是运行时和源码职责的拆分，尚未生成两个新的 T5AI 二进制或烧录设备。锁屏图标统一为锁，标题改为 **INJ Pass Pro is locked**。

### 展示用 Wi-Fi / Snowflake / 激活

Settings → Wi-Fi 已加入截图中的四个网络，可点击连接、切换、查看详情和忘记网络，连接状态与控制中心同步。Snowflake 恢复关闭无线电、采集熵、生成离线密钥的完整动画及完成页；确认退出后恢复之前的连接。激活流程支持两条路径：选择 Wi-Fi 后进入联网激活动画；点击 Skip 则显示雪花标志与 Snowflake 模式说明，继续后以离线演示状态创建或连接钱包。

以上均为体验轨道的内存状态与动画，不执行真实联网、熵采集或密钥生成；真实轨道及原生硬件固件未改动。

## 浏览器 UI 预览与钱包模式

浏览器默认使用 **UI Preview**，开机直接进入主屏。可查看收款 INJ/EVM 二维码切换、发送确认、配对、激活与示例锁屏，无需创建钱包或输入 PIN。示例数据不会读取已有钱包/PIN、请求授权或发送交易；测试收款地址请勿转账。右侧 Wallet Mode（`?mode=live`）进入真实钱包模式，继续保留加密钱包和锁屏校验。切换模式不会清除钱包。两种模式共用界面渲染、激活卡片文案和配对示意资源；原生固件仍需单独移植编译。

## 钱包模式的激活与锁屏

模拟器将未激活、已激活但锁定、已解锁区分为三个状态。激活页只有 Create Wallet / Connect INJ Pass Pro；本地已有加密钱包就视为已激活。旧钱包首次使用原钱包密码验证后设置六位设备 PIN，之后重启进入 PIN 锁屏。Flow 新增 Lock Screen，Home 和主界面 URL 都经过状态检查。

设备 PIN 使用随机盐和 PBKDF2 校验，只解锁浏览器界面；钱包恢复词仍由原钱包密码和 AES-GCM 保护。此浏览器锁不等同于硬件安全存储或防篡改。Connect INJ Pass Pro 先显示数据线示意，再由用户主动打开真实网页授权；原生 USB 数据线配对仍待集成。

开机已使用新提供的白色 Injective PNG，按比例缩至 112 × 22 像素。原生固件更新了该开机资源；浏览器激活、钱包和 PIN 流程尚未移植到 C 固件。

## 换电脑继续编译

推荐 Ubuntu 22.04/24.04，或 macOS；Windows 可在 WSL2 下编译，实际烧录使用 Windows 官方串口工具。建议准备至少 **10 GB 可用空间**。仓库与 SDK 所在路径应只含英文字母、数字、下划线或连字符，不要使用中文和空格。

```bash
git clone https://github.com/0xAlexWu/agentos-t5ai.git
cd agentos-t5ai
bash firmware/tools/setup-sdk.sh
bash firmware/tools/build.sh
```

初始化脚本下载固定提交的官方 SDK、T5AI 平台和浅克隆子模块，默认放在 `.deps/TuyaOpen/`，并运行官方环境初始化。构建脚本下载并校验 ARM 工具链，按 V102 + 35565LCD 配置编译。首次运行需要联网。

如 SDK 要放在外置盘，请在两次命令前使用同一个环境变量：

```bash
export AGENTOS_TUYA_SDK=/path/without-spaces/TuyaOpen
bash firmware/tools/setup-sdk.sh
bash firmware/tools/build.sh
```

成功的输出会复制到 `firmware/agentos/dist/`。脚本仅编译，**不会自动烧录或擦除开发板**。初始化和交叉编译脚本已通过语法检查；完整换机流程仍需在有足够磁盘空间的电脑上验证。

如果初始化下载中断，可重跑初始化脚本。若缺少系统编译工具，按 [TuyaOpen 官方环境文档](https://docs.tuyaopen.ai/zh/docs/quick-start/enviroment-setup) 安装后重试。Windows 原生 PowerShell 的构建流程请使用官方 SDK 工具，仓库脚本使用 Bash。

## 旧版激活流程（保留参考，ag-os-preview）

新增欢迎、语言、网络状态、加密解锁、INJ Pass Pro 钱包和 Chat 设置，完成后进入桌面。激活资料使用 AES-256-GCM 加密；这不是固件加密，也不在本地创建私钥。真实钱包授权需要 INJ Pass Pro 部署允许当前页面的 origin。

当前发送尚未打通：现有连接协议不返回签名网络，因此本地发送保持禁用，可跳转 INJ Pass Pro 完成。Wi-Fi/BLE 仍待开发板驱动接入。上述改动尚未移植至原生 C 固件。[详细实现与限制](ag-os-preview/ACTIVATION.md)。

## 旧版本地网页预览（保留参考）

不需安装 Node.js 依赖：

```bash
python3 -m http.server 8765 --bind 127.0.0.1 --directory ag-os-preview
```

打开 http://127.0.0.1:8765/ 。支持左右拖动翻页、长按图标移动、设置背景；顺序和背景保存于浏览器本地。这是交互设计预览，不是芯片模拟器。

## 验证原生界面

纯状态逻辑测试：

```bash
cc -std=c11 -Wall -Wextra -Werror -Ifirmware/agentos/include firmware/agentos/src/agentos_model.c firmware/agentos/src/agentos_address.c firmware/tests/test_model.c -o /tmp/agentos-model-test
/tmp/agentos-model-test
```

初始化 SDK 后，可用其 CMake/Ninja 构建真实 LVGL 的无窗口渲染测试，无需开发板或 SDL：

```bash
export PATH="$PWD/.deps/TuyaOpen/.venv/bin:$PATH"
cmake -S firmware/tests -B artifacts/host-build -G Ninja -DTUYA_SDK="$PWD/.deps/TuyaOpen"
cmake --build artifacts/host-build
mkdir -p artifacts/frames
AGENTOS_FRAME_DIR="$PWD/artifacts/frames" artifacts/host-build/agentos_host_check
```

测试使用真实 LVGL 软件渲染和模拟触摸，包含长按、排序、跨页拖动；板级、线程和 KV 接口在此测试中使用桩，不代表实机验证。已检查的原生截图位于 `firmware/validation/`。

## 文件结构

- `firmware/agentos/`：原生 C/LVGL 源码、编译配置、已生成图像资源。
- `firmware/tools/`：SDK 初始化、工具链校验、构建和资源生成工具。
- `firmware/tests/`：状态逻辑和原生 LVGL 渲染/触摸测试。
- `firmware/validation/`：原生界面截图。
- `ag-os-preview/`：浏览器交互预览和品牌资源。

SDK、依赖缓存、虚拟环境、原始前后端 ZIP 和编译中间文件不在仓库里。已有 C 图像资源可直接参与编译，无需重新运行图标生成工具。

## SDK 固定版本

| Dependency | Commit |
| --- | --- |
| TuyaOpen | `5bd385f2172c0df8d11ed509beb97e7735fe44c7` |
| T5AI platform | `5d1ec7d11659e59b7d90e2d041bfdccd628b9d4e` |
| TuyaOpen Core | `2948cf1c4d84c79dc676e4252526603932e0d75e` |

INJ Pass Pro 品牌资源来自用户提供的项目；SDK 及其依赖保留各自原有许可证。本仓库未额外授予品牌资产的使用许可。
