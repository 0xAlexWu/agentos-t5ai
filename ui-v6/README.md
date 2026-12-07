# SafeOS v6.1 development preview

Based on the user-supplied `INJPass-UI-Preview-v6.zip`. Original preview notes are preserved in `UPSTREAM-PREVIEW.md` and describe the original demo, not the implemented capabilities of this branch.

## Run

```bash
python3 -m http.server 8765 --bind 127.0.0.1 --directory ui-v6
```

Open http://127.0.0.1:8765/ for **UI Preview**: boot leads directly to Home, without wallet creation or a PIN. `/?screen=home&scale=1` skips Boot; Flow opens activation and an illustrative lock screen. All preview data is sample data. Receive uses a public test-vector address: **do not fund it**. Send and pairing show interaction previews without signing, broadcasting or authorizing a wallet.

Choose **Wallet Mode** (`/?mode=live&scale=1`) for the existing real wallet implementation described below. Existing wallets still require unlocking, including on direct Home URLs. The preview adapter does not import the wallet/connector modules, read wallet/PIN storage, or request microphone, network or radio access. Appearance preferences may still persist. Switching modes does not erase or replace a wallet.

Both adapters use the same screen renderer, icon layout, activation-card labels and cable artwork. The native C firmware remains a separate target and needs explicit porting/build verification; browser mode detection does not bypass native activation.

This server must remain localhost-only. Serve over HTTPS before any deployment beyond localhost.

## Implemented in browser Wallet Mode

- Original static white water-drop background inspired by iOS 5. Native opaque RGB565 artwork is generated alongside the PNG by `firmware/tools/make_droplet_wallpaper.py`.
- Real 256-bit random entropy from Web Crypto, BIP39 24 words, BIP32 `m/44'/60'/0'/0/0`, secp256k1, EIP-55 EVM and matching `inj` Bech32 addresses. This matches the path in INJ Pass Pro / Injective SDK source.
- Optional explicit microphone permission: ~2 seconds of computer microphone PCM is hashed and mixed with system randomness. It is supplemental input, is not credited as guaranteed entropy, and is never the sole seed source. No audio upload occurs. This does not access the T5AI microphone.
- Cryptography runs in a dedicated worker. The recovery phrase is shown for private backup, then AES-256-GCM encrypted with PBKDF2-SHA256 (600,000 iterations) and a separate password of at least 10 characters. Only the encrypted vault and public metadata persist in localStorage after backup acknowledgement. Existing local wallets are not overwritten. This browser keystore is a development implementation and has not undergone a production security audit.
- Wallet address and live native INJ mainnet balance pages use real data. Signing/transfer/swap/staking/multisig/radio operations remain disabled instead of simulating execution.
- INJ Pass Pro connector copied from the supplied frontend source. Exact local origin must be permitted by the INJ Pass Pro deployment. Live user authorization has not been tested. No backend credential or private key is transmitted to INJ Pass Pro by local wallet creation.

## Build and test

Pre-built `js/wallet-lib.mjs` is included, so normal preview needs no npm install.

```bash
npm ci --prefix ui-v6 --ignore-scripts
npm run build:wallet --prefix ui-v6
npm test --prefix ui-v6
```

Dependencies are pinned in the lockfile; see `THIRD_PARTY_NOTICES.md`. Tests verify an independently known Ethereum address, matching Bech32 bytes, fresh wallets, recovery phrase length, encrypted round trip, wrong-password rejection, metadata authentication and short-password rejection. User credential entry and microphone permissions are intentionally left for the user.

## Native firmware status

The C firmware has the opaque water-drop asset and static rendering changes, with native LVGL host tests. The browser wallet, microphone collection and radio interfaces have **not** been ported into the C firmware. Both interfaces now use three horizontally paged grids of three rows and two columns. Native Receive has a public-address integration hook and a single switchable QR code; it does not create or connect a wallet itself.

No v6.1 device binary or GitHub firmware release has been produced, and no device has been flashed. See `firmware/RELEASE_STATUS.md` for remaining work and build-space requirements.

## Safe Mode interface update

- 16 large icons, arranged in three rows and two columns on three pages (6 / 6 / 4); swipe horizontally, use arrow keys, or tap the page dots.
- Pairing replaces About on page 2. It can authorize/disconnect an INJ Pass Pro web wallet; Bluetooth pairing remains pending.
- Device information, Legal and Open-source Licenses are under Settings → About.
- Fixed Safe Mode status branding replaces the carrier name and signal dots. Greeting and Sounds control are removed; no radio isolation is implied.
- Receive displays INJ initially, with one 192-pixel QR code and one address. Show EVM switches both to EVM and becomes Show INJ, which switches back. Both address formats use the active wallet's same 20 bytes; QR codes are generated locally. The former Copy buttons are removed; the address remains selectable.
- `npm run build:receive --prefix ui-v6` rebuilds the checked-in QR/address helper. `npm test --prefix ui-v6` independently decodes both QR payloads as well as checking wallet encryption/derivation.

Startup branding: dark is the default theme when no preference is saved; manual light/dark choices persist. The larger INJ Pass Pro title is followed by Powered by and the supplied white Injective PNG, fitted proportionally at 112 pixels wide.

## Wallet Mode activation and lock lifecycle

- Unactivated devices offer Create Wallet and Connect INJ Pass Pro only. The latter opens a cable illustration first; the user must then explicitly request real INJ Pass Pro web authorization. The illustration does not represent an implemented USB transport.
- An existing encrypted wallet is activated even if an old activation flag is absent. Existing wallet data is never overwritten or deleted by Flow controls.
- Legacy wallets without a PIN first verify their original wallet password, then enroll a six-digit device PIN. New-wallet backup and successful INJ Pass Pro activation also lead to PIN enrollment.
- Reload/Boot locks the session. Flow → Lock Screen and Settings → Lock Device lock it immediately. Home, direct Home URLs and application entry points check session state.
- Device PIN verification uses WebCrypto PBKDF2-SHA256, 600,000 iterations, a fresh 16-byte salt and a verifier bound to the wallet address. After five incorrect attempts, a persisted cooldown applies and increases with repeated failures. Changing/resetting a local PIN requires the wallet password; paired wallets require INJ Pass Pro reauthorization.
- The PIN is a **browser UI gate**, not an alternative key-encryption password. No recovery phrase is decrypted by a PIN. The original AES-GCM wallet record is unchanged. Browser storage and cooldowns can be modified by the local browser operator, so this is not tamper-resistant hardware authentication.
- Successful unlock is kept in memory only. Public pair metadata persists; external authorization must be renewed after a locked linked-only session is unlocked.
- The white user-supplied PNG is used on Boot at 112 logical pixels wide. The previous Ocean asset remains in the repository for reference.

`npm test --prefix ui-v6` covers actual production routing, wrong/correct PINs, persisted cooldowns, account binding, canceled unlock races, restart locking and preservation of encrypted wallet data. Tests use disposable public fixtures and do not configure the user's PIN.

## Icon editing

Send retains its envelope artwork and now carries a flat orange outgoing arrow, paired with Receive's green incoming arrow. The native 88-pixel icon asset is regenerated from the same SVG source.

In the browser, hold an icon for 450 ms to lift it, then drag onto another slot. Release to save the order. Hold near the left/right screen edge for 600 ms to change pages while dragging. Tap Done to leave edit mode. Short swipes still change pages without sorting; canceled drags restore their original order. Sorting uses the mouse or touch pointer and persists only the public icon order. Keyboard alternative: focus an icon, press Space to enter editing, arrows to move it, then Escape or Done to finish. Native LVGL already has its own long-press sorting handler; no new device binary has been flashed.

## Control Center and notifications

Pull down from the top 32 logical pixels, or click/focus the status bar, to open the black Control Center on Home or within an app. Swipe up from its header/bottom handle, press Escape, or use Close to dismiss. Its modal focus stays inside the panel and underlying icons cannot be activated while it is open. Activation, Boot and locked sessions do not expose the controls.

The 320 × 480 panel provides Cold Mode, Wi-Fi, Bluetooth, Lock Device, display brightness, and a scrollable notification list with Clear/empty state. UI Preview keeps transient sample radio states: Cold Mode turns the sample radios off and disables their tiles, then restores the previous sample states on exit. The Cold Mode app opens the same controls. Example state changes add clearly labeled demo notifications; no backend push subscription is claimed. In Wallet Mode, radio/Cold Mode tiles remain disabled until native drivers exist; Lock Device uses the existing real lifecycle gate. Brightness changes the simulated screen rendering only. No native panel or new flashed device binary is included in this browser update.

Activation appearance: Create Wallet / Connect INJ Pass Pro cards and setup action buttons use transparent backgrounds with subtle outlines, inheriting the page colors in both light and dark themes. Solid dark gradients and tile shadows have been removed.

## Two independent tracks

- **Experience firmware UI**: `/tracks/experience/` (compatibility route `?mode=preview`). Product screens use finished English copy, without Mock/Preview/Sample banners. Pay is an isolated, in-memory card/fiat ledger: add Visa or Mastercard with a name and last four digits only, top up, choose $1/$1.50/$2, tap the on-screen terminal, enter the device PIN (initially **1234**, replaced after enrollment), and confirm. The card flips, the progress ring runs, and a receipt deducts the amount once. Closing the app during authorization cancels the pending entry. Cards/balances survive reopening during the current page session and reset on reload. No full PAN, expiry, CVV, banking request, NFC interaction or real-money transfer occurs. The surrounding simulator panel identifies this experience track and its isolation; the device UI stays presentation-ready.
- **Real firmware development**: `/tracks/real/` (`?mode=live`) retains real wallet creation, encryption and activation/lock gates. It never imports the experience Pay adapter. Real bank card issuance, funding, EMV certification, processor integration and device NFC payment are not implemented.

These track entry points select browser runtimes. They are not two new T5AI binary artifacts; native C integration and device compilation remain separate work. Do not present the experience ledger as a payment processor.

## Presentation Wi-Fi, Snowflake and online activation

The experience track now uses one in-memory device controller shared by Settings, Network, Snowflake, activation and Control Center. The real track does not import it.

- Settings → Wi-Fi shows `Kjevent03`, `Kjevent05`, `Kojin_Event01` and open network `YANH`, with lock/signal icons, connecting state, selected checkmark, network details and Forget This Network. Joining takes 850 ms and needs no real credentials. Settings reflects the selected SSID immediately.
- Snowflake restores the full offline sequence: disable Wi-Fi/Bluetooth/external radios/camera → collect entropy animation → generate keys animation → offline-wallet completion card with phrase-count/fingerprint display. The sequence lasts about 3.75 seconds. Exit requires confirmation, cancels any unfinished work, and restores the previous radio/SSID state. Control Center reflects the same session and cannot enable radios while Cold Mode is on. These are presentation states, not radio isolation or real key generation.
- Activation: Language → Connect to Wi-Fi → online activation animation → Create Wallet / Connect INJ Pass Pro → editable 4/6-digit device PIN and confirmation → Welcome → Enter → Home. The Wi-Fi footer is always-enabled Skip. Skip opens a Snowflake-logo page with “INJ Pass Pro will be used in Snowflake mode.”; Continue enables the presentation Cold Mode before wallet setup. Choosing a secured or open network instead advances automatically to online activation. Losing the connection cancels online activation; no completion is reported from a stale timer.
- Direct presentation links: `/?mode=preview&screen=home&app=network&scale=1`, `app=settings`, `app=snow`, and `/?mode=preview&screen=setup&scale=1`. All session state resets on reload.

No network scan, credential persistence/transmission, bank connection, real entropy collection, recovery phrase generation or native radio call is performed in this track. Existing real-wallet data and native T5AI firmware are untouched.

## INJ Pass Pro / SafeOS onboarding update

Product screens and native branding use **INJ Pass Pro** and **SafeOS**. Existing storage keys, encryption formats, SDK code and URLs retain their original identifiers for compatibility. Control Center uses an opaque black background in both appearance themes.

In the experience track, PIN setup is now an editable numeric keypad: choose four or six digits, enter the PIN, repeat it, then explicitly press Set PIN. Mismatches retry without saving. A shared INJ Pass Pro is Ready page waits for Enter before Home. The selected PIN is retained privately in the current page session and used by both the lock screen and Pay. It survives in-app Boot/Lock navigation but resets on browser reload along with other presentation state; it is not a real-wallet PIN or secure keystore. Security → Set device PIN reopens enrollment; `/?mode=preview&screen=home&app=pin&scale=1` opens the chooser directly. Real mode keeps its six-digit PBKDF2 verifier and now also waits on Welcome after enrollment, with stale-session checks preserved.

Secured Wi-Fi rows now open a password page with an on-screen QWERTY keyboard, Shift, digits, symbols, Space, Delete, visibility toggle and Join. WPA-style length validation accepts 8–63 characters or 64 hexadecimal digits. The experience connector only checks the input shape: no actual credential is checked, sent or persisted. Input is cleared on Join and when leaving the page. An open network such as YANH joins without a password. Use disposable text for presentation.

## iOS 7–11-inspired icon system

All 16 home icons retain their functional metaphors on a single 60-unit optical grid with rounded strokes and rounded tiles. Restrained luminous gradients, bright colors and predominantly white silhouettes reference iOS 7–11. The white clock face, blue lock and dark payment card have distinct visual identities; Send/Receive retain their outgoing/incoming arrows. Artwork uses no material textures, gloss or cast shadows. Settings/Address Book use the same SVG renderer as the other icons. The grid size, labels, persisted order, paging and drag handlers remain unchanged.

`firmware/tools/export_home_art.cjs` generates the same artwork as 88 × 88 native resources. Browser inspection covered all three updated pages; native LVGL regression checked rendering, zero idle redraws, long-press reordering and cross-page dragging.

## Activation language selection

The language picker lists English, 한국어, 日本語, 中文（简体） and 中文（繁體） in that order. Selecting a language updates the picker title, explanatory text and Continue/Back labels, and persists the selection; Settings reflects its native display name. This is activation language selection, not a complete translation of every application. Traditional Chinese uses `zh-Hant`; common regional aliases normalize safely and unsupported saved/query values fall back to English. All five rows fit the 320 × 480 screen. The brand footer has been removed from activation/enrollment pages and the post-PIN welcome screen.

Wi-Fi signal presentation: each list opening, power-on and Refresh networks action samples an independent signal value for every SSID (−42 to −85 dBm), rendered as one to three visible Wi-Fi arcs. Details use the same sampled RSSI/quality. Connection state and network order are preserved; incidental UI rerenders do not resample the values. No hardware measurements are read.

Presentation review shortcut: `/?mode=preview&screen=home&app=welcome&scale=1` opens the shared INJ Pass Pro is Ready screen directly. It is experience-track only; real-mode activation and PIN guards remain in place. Both track landing pages now use the SafeOS title. Versioned first-party assets share the current onboarding revision so a reload receives consistent branding and black controls.

## Transfer input and status refinements

The power glyph now sits inside the battery with contrasting colors in both themes. Create Wallet retains the plus artwork and removes its two-sentence slogan. In the experience track, tapping Send INJ's recipient or amount field opens an on-screen keyboard within the device: QWERTY with Shift/numbers/symbols and Next for the address, a decimal keypad with Delete and Done for the amount. Done dismisses it; Review receives the edited values. This does not alter real-mode signing or submission.

The ready screen contains only the boot-style INJ Pass Pro wordmark, “is Ready”, and Enter. Its wordmark shares the boot typography rules; the icon and supporting slogan are removed.

Default home page 1 is Send / Receive, History / Swap, Address Book / Snowflake. Assets and Stake lead page 2. Existing custom icon orders continue to take precedence.

After successful PIN confirmation in the experience track, a centered spinner runs for 1.4 seconds before the ready screen. Leaving the transition cancels its timer; a disconnected page cannot advance.

The initialized INJ Pass Pro is Ready heading fades in over 0.9 seconds after a 0.1-second delay, without moving the layout. Reduced-motion preferences show it immediately.

Boot now begins with four seconds of progressively revealed English startup-interface logs on black, then fades the existing brand/progress stage in over one second. These are presentation logs, not native hardware diagnostics. Replay/Restart cancels previous timers; the freeze screenshot route still opens the brand stage directly.

Verbose startup displays 62 interface-resource messages at 62 ms intervals, as plain DOS-style text with interspersed [ OK ] and [ WARNING ] prefixes. The four-second log viewport follows each appended row upward before the brand fade.

DOS startup uses a single monochrome preformatted text buffer, without badges, borders, colored blocks or per-row layouts. Warnings describe optional defaults and deferred setup; the log continues scrolling normally.

The DOS phase hides the entire status bar and home indicator and uses the full display for logs. Chrome returns with the graphical boot stage; leaving Boot early also clears the fullscreen-log state.

The status bar shows Wi-Fi immediately left of Bluetooth only when the experience device has a connected SSID and Wi-Fi is enabled outside Cold Mode. Disconnecting, forgetting a network or enabling Cold Mode hides it.

Experience Send adds the reference-traced Cypheros shield and an initially-off Private Transaction switch beneath Amount. Send opens the existing review, which reflects the selected privacy option. This is presentation state only and does not provide a privacy protocol or broadcast transactions. Real wallet and native firmware are unchanged.

Enabling Cypheros switches the transfer button to purple Send Privately; disabling it restores blue Send.
