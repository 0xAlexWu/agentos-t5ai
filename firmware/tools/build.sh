#!/usr/bin/env bash
set -euo pipefail
TASK_ROOT=$(cd "$(dirname "$0")/../.." && pwd)
SDK_ROOT=${AGENTOS_TUYA_SDK:-"$TASK_ROOT/.deps/TuyaOpen"}
python3 - "$SDK_ROOT" <<'PYPATH'
import sys
p=sys.argv[1]
if not p.isascii() or any(c.isspace() for c in p):
    raise SystemExit('Use an ASCII SDK path without spaces.')
PYPATH
if [[ ! -x "$SDK_ROOT/.venv/bin/python" ]]; then
  echo 'Initialize the official TuyaOpen SDK environment first.' >&2; exit 2
fi
"$SDK_ROOT/.venv/bin/python" - "$SDK_ROOT" <<'PYCHECK'
import shutil,sys
free=shutil.disk_usage(sys.argv[1]).free
if free<4*1024**3:
    raise SystemExit(f"Insufficient build space: {free/1024**3:.2f} GiB free. Please free about 5 GB, then retry.")
PYCHECK
export OPEN_SDK_ROOT="$SDK_ROOT" OPEN_SDK_PYTHON="$SDK_ROOT/.venv/bin/python"
export OPEN_SDK_PIP="$SDK_ROOT/.venv/bin/pip" OPEN_COUNTRY_CODE=Other
export PATH="$SDK_ROOT/.venv/bin:$SDK_ROOT:$PATH"
"$OPEN_SDK_PYTHON" "$TASK_ROOT/firmware/tools/verified-toolchain.py" "$SDK_ROOT"
BUILD_APP="$SDK_ROOT/apps/agentos"
mkdir -p "$BUILD_APP/src" "$BUILD_APP/include"
cp "$TASK_ROOT/firmware/agentos/CMakeLists.txt" "$BUILD_APP/"
cp "$TASK_ROOT/firmware/agentos/src/"*.c "$BUILD_APP/src/"
cp "$TASK_ROOT/firmware/agentos/include/"*.h "$BUILD_APP/include/"
if [[ ! -f "$BUILD_APP/app_default.config" ]]; then
  cp "$TASK_ROOT/firmware/agentos/app_default.config" "$BUILD_APP/"
fi
cd "$BUILD_APP"
"$OPEN_SDK_PYTHON" "$SDK_ROOT/tos.py" config set CONFIG_BOARD_CHOICE_T5AI=y CONFIG_TUYA_T5AI_BOARD_VERSION_102=y CONFIG_TUYA_T5AI_BOARD_LCD_35565=y CONFIG_ENABLE_LIBLVGL=y CONFIG_LVGL_VERSION_9=y CONFIG_ENABLE_LVGL_TP=y CONFIG_LV_FONT_MONTSERRAT_12=y CONFIG_LV_FONT_MONTSERRAT_14=y CONFIG_LV_FONT_MONTSERRAT_16=y CONFIG_LV_FONT_MONTSERRAT_20=y CONFIG_LV_FONT_MONTSERRAT_24=y CONFIG_LV_FONT_MONTSERRAT_28=y 'CONFIG_PROJECT_VERSION="0.2.0-dev"'
"$OPEN_SDK_PYTHON" "$SDK_ROOT/tos.py" build
mkdir -p "$TASK_ROOT/firmware/agentos/dist"
cp -R "$BUILD_APP/dist/." "$TASK_ROOT/firmware/agentos/dist/"
