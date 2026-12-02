# AgentOS local UI preview

Run from this directory with `python3 -m http.server 8765 --bind 127.0.0.1`, then open http://127.0.0.1:8765.

This is an interactive browser prototype, not an ESP32 or TuyaOpen emulator. It does not run firmware, connect to a wallet, sign transactions, download packages, or call external services. All balances, transactions, file entries, and AI responses are demonstrations. Startup downloads are simulated. The receive address is an all-zero placeholder and must not receive funds.

The original ZIP archives are unchanged. Only three public image assets were copied into `assets/`.

## Source references

Source: the separately provided INJ Pass frontend and backend archives (not required to build this prototype).

| Prototype | Reference inside source archive |
| --- | --- |
| Logo | frontend `public/logo/icon-512.png` |
| Wallet, send, receive, history, swap | frontend `app/dashboard`, `app/send`, `app/receive`, `app/history`, `app/swap` |
| Staking, NFT | frontend `app/components/StakingActionModal.tsx`, `src/components/NFTDetailModal.tsx` |
| AI | backend `src/ai/ai.controller.ts` |
| Apps | frontend `src/config/mini-apps.ts` |
| NFC | frontend `app/nfc-create`, `app/nfc-test` |
| Cloud drive | backend `src/cloud-drive/cloud-drive.controller.ts` |
| Settings | frontend `app/settings` |

The 2-column, 3-row paginated launcher, boot flow, and AgentOS shell are new prototype designs. Existing module names and branding are reused; business logic has not been ported into firmware.

## Hardware implementation

The native prototype targets T5AI V102 with 35565LCD (ILI9488 and GT1151), using a 320 × 480 portrait layout. Browser modules, Passkeys, and backend AI services require separate hardware integration; this preview does not establish device compatibility.

The display is a 3.5-inch concept with a provisional 320 × 480 logical portrait layout. Physical inch size cannot be calibrated from browser pixels. Swipe horizontally, click page dots, or use Left/Right arrow keys to move between the two pages.

## Home screen customization

Hold an icon for 550 ms to enter editing and pick it up. Drag it onto another icon to move it there; hold near the launcher edge for 650 ms to turn the page. Tap Done or press Home to finish. Settings → Edit Home Screen and right-clicking the launcher are alternative editing entry points. In edit mode, tapping one icon then another also reorders them, including across pages via the page dots.

Settings offers Midnight, Aurora, Ocean, Ember, and Graphite backgrounds with a live preview. The selected background and validated 12-app order are stored locally under `agentos.preferences.v1`. Private browsing or blocked storage may prevent persistence; the UI reports storage failures.

## INJ Pass glass visual language

Visual reference: https://www.injpass.com/ and the supplied frontend's `app/components/InjPassTriangleScene.tsx`. The prototype adopts the dark atmosphere, translucent triangular prism, cool highlights, and subtle spectral light. `glass.css` layers glass surfaces over the original layout; `assets/prism.svg` is a locally authored vector interpretation of the triangular brand motif.

The browser preview uses CSS compositing, translucent vector gradients, small-area backdrop blur, and slow transform/opacity animations. It does not reuse the website's Three.js scene. Reduced-motion preferences disable ambient motion. Existing wallpaper selection and app order are preserved; new installations default to Black. Actual TuyaOpen rendering and performance are unverified. Firmware may need pre-rendered glass assets and limited animation rather than browser blur or real-time 3D refraction.

Black is the homepage-style default: pure black base with greatly reduced ambient light, prism opacity, and spectrum intensity. Other wallpaper choices remain available in Settings.
