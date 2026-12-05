# Native firmware release status — 2026-12-05

Status: **development source only, NOT a flashable release**.

## Verified

- Board USB bridge remains present: vendor 0x1a86, product 0x55d2, serial suffix 5AAE165805. Ports `...8051` / `...8053` exist. Read-only sampling at 460800 baud received zero / 191 bytes respectively; no FPS or memory metrics were present. This does not identify the running application or prove its available RAM.
- Three home pages use a centered three-row, two-column layout and final-size 88-pixel icons. Safe Mode replaces the carrier label; greeting and sound controls are removed. Phone Pairing replaces About; Settings holds device/legal/license data.
- Receive displays a single 192-pixel QR code and address once an authorized EVM address is provided by the future wallet integration. A single button toggles INJ/EVM. A separate decoder verifies exact INJ → EVM → INJ payloads from the LVGL framebuffer; default firmware contains no receiving account.
- C model tests pass. Real pinned LVGL builds on macOS. Static home has zero flushes during one simulated second; insertion/reorder/edge drag and wallpaper switching pass.
- Water-drop artwork is opaque 320×480 RGB565 (307,200 image bytes), with no per-frame filter. Runtime background opacity animation and software shadows were removed. This reduces rendering work, not a measured on-device FPS result.
- Browser BIP39/BIP32/EVM/Injective address tests and encrypted keystore tests pass. This is **not native wallet firmware**.

## Remaining before a firmware release / flash

1. Restore full pinned Tuya SDK, platform, submodules and ARM toolchain in an ASCII path with adequate free disk space (5 GiB minimum setup guard, 10 GiB recommended). Current available space was about 1.7 GiB after host testing. Original `/private/tmp/agentos-tuya-sdk` has been removed externally since the prior session.
2. Port wallet derivation, backup, password KDF and authenticated storage to C. Never persist keys under the public sample preference KV encryption seed/key.
3. Connect hardware entropy and microphone PCM. The inspected T5AI platform has `mbedtls_hardware_poll` backed by `arm_ce_seed_read` or `bk_puf_get_random_number` according to build configuration. Verify the enabled path and failures on the actual board. Mic samples supplement the hardware source, never replace it. `tal_system_get_random(range)` applies a modulus and is not the key-generation interface.
4. Implement asynchronous Wi-Fi scan / station connect and BLE advertising/GATT/provisioning using verified TAL APIs. Official references inspected: `examples/wifi/sta`, `examples/ble/ble_peripher`. Source examples include demo credentials and credential logging; do not copy these behaviors into the product.
5. Verify secure storage, recovery and radio state transitions on hardware; then build final board image, verify its layout/size/checksum, and flash with the official T5AI tooling on the confirmed programming port. Preserve device authorization/calibration areas.
6. Measure frame flush times / FPS, input latency, internal heap and PSRAM on board. RAM capacity alone does not establish pixel-blend or display-transfer throughput.

No reset, erase, write, flash or transaction was performed. No binary is included or implied by this source update.

Latest source update changes UI and public-address rendering only. The user is clearing disk space; full ARM compilation and flashing remain deferred.

Latest browser lifecycle update: Create/Connect activation is separate from a password-verified PIN enrollment and locked sessions. Production routing and PIN tests pass; the PIN only gates browser UI, with wallet password encryption unchanged. Native startup uses the supplied white PNG at 112 × 22. Native PIN, wallet activation and USB pairing remain pending.
