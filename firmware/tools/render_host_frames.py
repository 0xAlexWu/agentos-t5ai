"""Convert native 320x480 BGRA test frames to PNG, using only the standard library."""
from pathlib import Path
import struct
import zlib

def chunk(kind, data):
    return struct.pack('>I', len(data)) + kind + data + struct.pack('>I', zlib.crc32(kind + data))

out = Path('firmware/validation')
out.mkdir(exist_ok=True)
for name in ['boot', 'home', 'page2', 'page3', 'receive-inj', 'receive-evm', 'pairing', 'settings']:
    pixels = Path(f'artifacts/frames/agentos-{name}.bgra').read_bytes()
    assert len(pixels) == 320 * 480 * 4
    rows = bytearray()
    for y in range(480):
        rows.append(0)
        for x in range(320):
            at = (y * 320 + x) * 4
            rows.extend([pixels[at + 2], pixels[at + 1], pixels[at]])
    png = b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', 320, 480, 8, 2, 0, 0, 0))
    png += chunk(b'IDAT', zlib.compress(rows)) + chunk(b'IEND', b'')
    (out / f'native-safe-mode-{name}.png').write_bytes(png)
