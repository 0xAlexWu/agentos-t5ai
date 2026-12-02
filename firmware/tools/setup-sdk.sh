#!/usr/bin/env bash
set -euo pipefail
TASK_ROOT=$(cd "$(dirname "$0")/../.." && pwd)
SDK_ROOT=${AGENTOS_TUYA_SDK:-"$TASK_ROOT/.deps/TuyaOpen"}
python3 - "$SDK_ROOT" <<'PY'
import shutil,sys,pathlib
p=pathlib.Path(sys.argv[1]).resolve()
if not str(p).isascii() or any(c.isspace() for c in str(p)):
    raise SystemExit('Use an ASCII checkout/SDK path without spaces, or set AGENTOS_TUYA_SDK.')
parent=p
while not parent.exists():parent=parent.parent
if shutil.disk_usage(parent).free<5*1024**3:
    raise SystemExit('SDK setup requires at least 5 GiB free; 10 GiB is recommended.')
PY
checkout_pinned() {
    local url=$1 destination=$2 revision=$3
    if [[ ! -d "$destination/.git" ]]; then
        git -c http.version=HTTP/1.1 clone --filter=blob:none --no-checkout "$url" "$destination"
    fi
    git -C "$destination" -c http.version=HTTP/1.1 fetch --depth 1 origin "$revision"
    git -C "$destination" checkout --detach "$revision"
}
mkdir -p "$(dirname "$SDK_ROOT")"
checkout_pinned https://github.com/tuya/TuyaOpen.git "$SDK_ROOT" 5bd385f2172c0df8d11ed509beb97e7735fe44c7
checkout_pinned https://github.com/tuya/TuyaOpen-T5AI.git "$SDK_ROOT/platform/T5AI" 5d1ec7d11659e59b7d90e2d041bfdccd628b9d4e
git -C "$SDK_ROOT" -c http.version=HTTP/1.1 submodule update --init --recursive --depth 1
export OPEN_COUNTRY_CODE=Other TUYAOPEN_CN_DOWNLOAD=0
cd "$SDK_ROOT"
# Official setup creates its own Python environment and build tools here.
. ./export.sh
"$SDK_ROOT/.venv/bin/python" "$SDK_ROOT/tos.py" check
printf '\nSDK ready: %s\nNext: bash firmware/tools/build.sh\n' "$SDK_ROOT"
