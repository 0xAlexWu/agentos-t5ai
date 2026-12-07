# SafeOS / Tuya T5AI V102

Native LVGL 9 offline UI prototype for the user's T5-BOARD_V102 and T5-BOARD-35565LCD. Official board driver: ILI9488 RGB565, GT1151 touch, native 320 × 480 portrait coordinates. This firmware source is independent of the existing AI Passport ESP32-C3 firmware.

## Implemented

- Black startup screen, glass prism, larger INJ Pass Pro wordmark, Powered by Injective line and silver progress bar. The supplied white PNG logo retains its original colors and aspect ratio; native artwork is rasterized once at 112 × 22 pixels.
- Dark wallpaper and app colors by default for a fresh configuration; saved wallpaper choices remain respected.
- Three centered pages with a 3-row × 2-column grid of 88-pixel icons per page; touchscreen paging. The last page contains four icons.
- Native long-press dragging and cross-page dragging after holding at an edge.
- Wallpaper choices and validated app-order preferences under the dedicated `agentos_ui_v2` KV key (validated migration from v1).
- Phone Pairing replaces the About home icon; all device information, Legal and Licenses live in Settings. The pairing transport is still unimplemented.
- Fixed **Safe Mode** status label replaces the carrier name. The greeting, carrier editor and Sounds control are removed. Existing preference records remain compatible. This label does not activate or claim radio isolation.
- Receive shows one address and QR code at a time, initially INJ. One Show EVM / Show INJ button switches both the address and QR code after an authorized account is supplied through `agentos_set_receive_address(evm)`. INJ is Bech32 of the same 20 bytes. A NULL or invalid account clears the screen. No sample receiving account is enabled in the board build.
- QR codes use the SDK’s Project Nayuki encoder, integer modules and a minimum four-module white quiet zone. The single 192 × 192 monochrome canvas occupies about 4.5 KiB.
- Icons are pre-rendered from the browser’s original artwork at the final 88 × 88 size, with no runtime scaling or material filters. Idle home does not continuously redraw.

No real wallet, signing, transactions, cloud drive, AI backend, or NFC reader is connected. The screen's touch controller is separate from NFC hardware. Receive does not display a placeholder or test address. Actual device behavior is not yet tested.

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

The host harness uses the real bundled LVGL and real SafeOS UI C source with minimal vendor/board stubs. It renders to a 320 × 480 framebuffer and feeds pointer input through LVGL's own input device. Hardware-specific display, threading, KV flash, and timing require separate device validation. Preview PNGs are in `validation/`.

## Current status

- Model validation, stable insertion, cross-page order, touch hitboxes: PASS.
- Native host LVGL build and rendering: PASS.
- Native pointer long press, reorder, edge page switching, drop: PASS.
- T5AI cross-build: INCOMPLETE; toolchain not installed, disk-space failure during environment preparation.
- Device flashing/tests: NOT RUN. Existing board firmware has not been changed.

Continue cross-compilation on a machine with sufficient free space using the root setup instructions.

## Local verification (no board toolchain required)

```bash
cc -std=c11 -Wall -Wextra -Werror -Ifirmware/agentos/include firmware/agentos/src/agentos_model.c firmware/agentos/src/agentos_address.c firmware/tests/test_model.c -o /tmp/agentos-model-test
/tmp/agentos-model-test
cmake -S firmware/tests -B artifacts/host-build -G Ninja -DTUYA_SDK=/path/to/pinned/TuyaOpen
cmake --build artifacts/host-build
mkdir -p artifacts/frames
AGENTOS_FRAME_DIR="$PWD/artifacts/frames" artifacts/host-build/agentos_host_check
npm ci --prefix ui-v6
node firmware/tests/check_receive_qr.mjs
```

The host test alone injects a public test-vector account, checks all three pages, Safe Mode status, preference reload, drag/reorder and zero idle redraws. The independent decoder scans each INJ → EVM → INJ state in the actual LVGL framebuffer. **Never fund the public test-vector account.**

To regenerate the native icons after editing original `ui-v6` artwork: `npm ci --prefix firmware/tools --ignore-scripts`, then `node firmware/tools/export_home_art.cjs`.

Brand assets: the current user-supplied white PNG is in `ui-v6/assets/injective-white.png`; `export_injective_brand.cjs` preserves its full artwork and aspect ratio and creates the native 112 × 22 image. Run `node firmware/tools/export_injective_brand.cjs` to regenerate. Earlier Ocean assets remain available as references.

The browser now has activation/locked/unlocked state routing and a device PIN UI gate. These wallet and PIN functions are **not implemented in this C UI prototype**; the native source change in this update is startup branding only. USB cable imagery in the browser does not represent a connected native pairing transport.
