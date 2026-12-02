# AgentOS / Tuya T5AI V102

Native LVGL 9 offline UI prototype for the user's T5-BOARD_V102 and T5-BOARD-35565LCD. Official board driver: ILI9488 RGB565, GT1151 touch, native 320 × 480 portrait coordinates. This firmware source is independent of the existing AI Passport ESP32-C3 firmware.

## Implemented

- Black startup screen, glass prism, silver progress bar, AgentOS branding.
- Two centered pages with six large glass icons per page; touchscreen paging.
- Native long-press dragging and cross-page dragging after holding at an edge.
- Wallpaper choices and validated app-order preferences under the dedicated `agentos_ui_v1` KV key.
- Wallet, send, receive, history, swap, staking, NFT, assistant, apps, NFC, drive, and settings screens using explicitly labeled sample content.
- Lightweight prism opacity animation; glass assets are baked into transparent images rather than browser blur/WebGL.

No real wallet, signing, transactions, cloud drive, AI backend, or NFC reader is connected. The screen's touch controller is separate from NFC hardware. Placeholder addresses must not receive funds. Actual device behavior is not yet tested.

## Pinned dependencies

- TuyaOpen: `5bd385f2172c0df8d11ed509beb97e7735fe44c7`
- T5AI platform: `5d1ec7d11659e59b7d90e2d041bfdccd628b9d4e`
- TuyaOpen Core: `2948cf1c4d84c79dc676e4252526603932e0d75e`

## Build

See the [repository setup instructions](../README.md) for prerequisites and platform notes. Run from an ASCII checkout path without spaces:

```bash
bash firmware/tools/setup-sdk.sh
bash firmware/tools/build.sh
```

The SDK defaults to `.deps/TuyaOpen`; set `AGENTOS_TUYA_SDK` to use another location. Initialization requires at least 5 GiB free; 10 GiB is recommended. The build script verifies the ARM toolchain download over HTTPS against its official size and SHA-256, copies the application into the SDK, configures V102 + 35565LCD, and copies successful outputs to `firmware/agentos/dist/`. It never flashes or erases a device. The new setup flow has passed syntax checks; a full T5AI build remains unverified.

## Verification

Pure host model test:

```bash
cc -std=c11 -Wall -Wextra -Werror -Ifirmware/agentos/include firmware/agentos/src/agentos_model.c firmware/tests/test_model.c -o /tmp/agentos-model-test
/tmp/agentos-model-test
```

Native LVGL software-renderer test (no SDL or device required):

```bash
cmake -S firmware/tests -B artifacts/host-build -G Ninja -DTUYA_SDK="$PWD/.deps/TuyaOpen"
cmake --build artifacts/host-build
artifacts/host-build/agentos_host_check
```

The host harness uses the real bundled LVGL and real AgentOS UI C source with minimal vendor/board stubs. It renders to a 320 × 480 framebuffer and feeds pointer input through LVGL's own input device. Hardware-specific display, threading, KV flash, and timing require separate device validation. Preview PNGs are in `validation/`.

## Current status

- Model validation, stable insertion, cross-page order, touch hitboxes: PASS.
- Native host LVGL build and rendering: PASS.
- Native pointer long press, reorder, edge page switching, drop: PASS.
- T5AI cross-build: INCOMPLETE; toolchain not installed, disk-space failure during environment preparation.
- Device flashing/tests: NOT RUN. Existing board firmware has not been changed.

Continue cross-compilation on a machine with sufficient free space using the root setup instructions.
