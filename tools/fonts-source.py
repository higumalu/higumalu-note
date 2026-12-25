#!/usr/bin/env python3
"""重新做 themes/kumaki/fonts/ 裡的字型原始檔。平常不用跑，只有想更新字型版本時才需要。

    pip install fonttools==4.69.1 brotli==1.2.1
    python3 tools/fonts-source.py [暫存資料夾]

從 google/fonts（四套字型的官方發佈處）下載固定版本，核對 sha256，做成比較小的 woff2，連同授權檔放進佈景：

- Chiron GoRound TC：原檔 51 MB、46,265 字，放不進 git，建置用的裁字程式也讀不下。只留 Google Fonts 會提供的字、
  整個 Big5、注音、假名、拉丁文和符號，約兩萬字。
- 其他三套：字全部留著，只拿掉網頁用不到的直排資料和少用的字型功能，再壓成 woff2。

字的外形和粗細完全沒有改。四套都是 SIL Open Font License 1.1，可以裁切、自己放在網站上、放進公開的 git，
條件是授權檔要跟著，而且不能單獨販售。Noto Sans TC 的保留名稱是「Source」，檔名和字型名都沒有用到。
"""
import hashlib, pathlib, re, sys, urllib.request
from fontTools import subset

COMMIT = 'ba5b6e57f9ba58c967fbe54dafb5eaa12fcc77c9'  # google/fonts, 2026-12
BASE = f'https://raw.githubusercontent.com/google/fonts/{COMMIT}/ofl/'
FONTS = {
    'chiron-goround-tc': ('chirongoroundtc', 'ChironGoRoundTC[wght].ttf', '47cd5ff5153799d4c0d05bcc64da849e13b8eb842e46728a66bf2d52c480231f'),
    'noto-sans-tc': ('notosanstc', 'NotoSansTC[wght].ttf', '864727d210d54f2537bbe23b3a839436c3992af72de9322af5270897246bd44f'),
    'm-plus-1-code': ('mplus1code', 'MPLUS1Code[wght].ttf', 'ff68678c5bd7e9d9d6ab6d57e4355aabe30f6b8f8bff9bd59baf6a7807dcfd36'),
    'alegreya-italic': ('alegreya', 'Alegreya-Italic[wght].ttf', 'fa915eec76227935dc5fb678953c94b71287c360928013cfdb441dfe52f5a391'),
}
CSS = 'https://fonts.googleapis.com/css2?family=Chiron+GoRound+TC:wght@400..900'
KEEP = ['ccmp', 'kern', 'liga', 'locl', 'mark', 'mkmk', 'rvrn', 'halt']  # halt: browsers use it to tighten 「」，。

here = pathlib.Path(__file__).resolve().parent.parent / 'themes/kumaki/fonts'
work = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '/tmp/fonts-source')
work.mkdir(parents=True, exist_ok=True)


def fetch(url, name, digest=None, agent='Mozilla/5.0'):
    file = work / name
    if not file.exists():
        file.write_bytes(urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': agent})).read())
    data = file.read_bytes()
    if digest and hashlib.sha256(data).hexdigest() != digest:
        sys.exit(f'{name} 的 sha256 不對，停下來')
    return file


def headline_characters(have):
    served = set()  # what Google Fonts hands out for this family
    css = fetch(CSS, 'chiron.css', agent='Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0 Safari/537.36').read_text()
    for a, b in re.findall(r'U\+([0-9a-f]+)(?:-([0-9a-f]+))?', css, re.I):
        served.update(range(int(a, 16), int(b or a, 16) + 1))

    def big5(c):
        try:
            return bool(chr(c).encode('cp950'))
        except UnicodeEncodeError:
            return False
    other = lambda c: c < 0x2e80 or 0x3000 <= c < 0x3400 or 0xfe30 <= c < 0xfe70 or 0xff00 <= c < 0xfff0
    return {c for c in have if c in served or big5(c) or other(c)}


here.mkdir(parents=True, exist_ok=True)
for name, (folder, file, digest) in FONTS.items():
    url = BASE + folder + '/'
    source = fetch(url + file.replace('[', '%5B').replace(']', '%5D'), file, digest)
    (here / f'{name}.OFL.txt').write_bytes(fetch(url + 'OFL.txt', f'{name}.OFL.txt').read_bytes())
    o = subset.Options()
    o.layout_features, o.name_IDs, o.notdef_outline, o.flavor = KEEP, ['*'], True, 'woff2'
    o.drop_tables += ['vhea', 'vmtx', 'VVAR', 'DSIG']
    font = subset.load_font(str(source), o)
    chars = set(font.getBestCmap())
    if name == 'chiron-goround-tc':
        chars = headline_characters(chars)
    s = subset.Subsetter(o)
    s.populate(unicodes=chars)
    s.subset(font)
    subset.save_font(font, str(here / f'{name}.woff2'), o)
    print(f'{name}: {len(chars)} 字，{(here / f"{name}.woff2").stat().st_size / 1e6:.1f} MB', flush=True)
