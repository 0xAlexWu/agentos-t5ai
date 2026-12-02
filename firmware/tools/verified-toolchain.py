#!/usr/bin/env python3
"""Cache the pinned platform toolchain with verified TLS and its declared hash."""
import hashlib
import importlib.util
import os
from pathlib import Path
import shutil
import ssl
import sys
import urllib.parse
import urllib.request


def sha256(path):
    h = hashlib.sha256()
    with path.open('rb') as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b''):
            h.update(chunk)
    return h.hexdigest()


def main():
    sdk = Path(sys.argv[1]).resolve()
    platform = sdk / 'platform' / 'T5AI'
    sys.path.insert(0, str(platform))
    spec = importlib.util.spec_from_file_location('pinned_toolchain', platform / 'tools' / 'download_toolchain.py')
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    os.environ['OPEN_COUNTRY_CODE'] = 'Other'
    info = module.get_toolchain_package_info()
    if not info:
        raise SystemExit('This host architecture is unsupported by the pinned T5AI platform.')
    cache = sdk / 'platform' / 'tools'
    cache.mkdir(parents=True, exist_ok=True)
    package = cache / info['name']
    if package.is_file() and package.stat().st_size == info['size'] and sha256(package) == info['sha256']:
        print('Verified cached ARM toolchain:', package.name)
        return
    if shutil.disk_usage(cache).free < 4 * 1024**3:
        raise SystemExit('Free at least 4 GiB before installing the ARM toolchain.')
    host = urllib.parse.urlsplit(info['url']).hostname
    if host not in {'developer.arm.com', 'armkeil.blob.core.windows.net', 'images.tuyacn.com'}:
        raise SystemExit('Unexpected toolchain host: ' + str(host))
    try:
        import certifi
        context = ssl.create_default_context(cafile=certifi.where())
    except ImportError:
        context = ssl.create_default_context()
    temporary = package.with_suffix(package.suffix + '.download')
    try:
        print('Downloading declared toolchain over verified HTTPS:', info['name'], flush=True)
        with urllib.request.urlopen(info['url'], context=context, timeout=60) as response, temporary.open('wb') as out:
            shutil.copyfileobj(response, out, 1024 * 1024)
        if temporary.stat().st_size != info['size'] or sha256(temporary) != info['sha256']:
            raise SystemExit('ARM toolchain size/SHA-256 mismatch; package will not be used.')
        temporary.replace(package)
    finally:
        temporary.unlink(missing_ok=True)
    print('ARM toolchain SHA-256 verified. Official build will extract it.')


if __name__ == '__main__':
    main()
