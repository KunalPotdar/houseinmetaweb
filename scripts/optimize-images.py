"""Create WebP copies of large page images and point <img> tags at them.

Originals are kept (social previews and JSON-LD still reference them).
Idempotent: re-running only converts images that are new or changed.

    python scripts/optimize-images.py
"""
import re
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
MIN_BYTES = 80_000          # leave small images alone
MAX_WIDTH = 1600            # content images never render wider than this
LOGO_WIDTH = 640            # the header logo renders at ~40px tall
QUALITY = 80

PAGES = [ROOT / p for p in ('index.html', 'en/index.html', 'fr/index.html', 'contact.html',
                            'journal/index.html', 'privacy-policy.html')]
PAGES += sorted((ROOT / 'pages').rglob('*.html'))

IMG_SRC = re.compile(r'(<img\b[^>]*?\bsrc=")(/assets/images/[^"]+?)\.(png|jpe?g)(")', re.I)


def to_webp(src: Path) -> Path | None:
    if not src.exists() or src.stat().st_size < MIN_BYTES:
        return None
    dest = src.with_suffix('.webp')
    if dest.exists() and dest.stat().st_mtime >= src.stat().st_mtime:
        return dest
    limit = LOGO_WIDTH if 'logo' in src.name.lower() else MAX_WIDTH
    with Image.open(src) as im:
        im = im.convert('RGBA' if im.mode in ('RGBA', 'LA', 'P') else 'RGB')
        if im.width > limit:
            im = im.resize((limit, round(im.height * limit / im.width)), Image.LANCZOS)
        im.save(dest, 'WEBP', quality=QUALITY, method=6)
    print(f'{src.relative_to(ROOT)}: {src.stat().st_size // 1024} KB -> {dest.stat().st_size // 1024} KB')
    return dest


def main() -> None:
    for page in PAGES:
        with page.open(encoding='utf-8', newline='') as f:  # keep original line endings
            html = f.read()

        def swap(m: re.Match) -> str:
            webp = to_webp(ROOT / f'{m[2][1:]}.{m[3]}')
            return f'{m[1]}{m[2]}.webp{m[4]}' if webp else m[0]

        new = IMG_SRC.sub(swap, html)
        if new != html:
            page.write_text(new, encoding='utf-8', newline='')
            print(f'  updated {page.relative_to(ROOT)}')


if __name__ == '__main__':
    main()
