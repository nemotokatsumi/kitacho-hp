#!/usr/bin/env python3
"""Shift_JIS のファイル名が入った zip を文字化けなしで展開する。
使い方: python3 -I unzip_sjis.py <zipファイル> <展開先フォルダ(空のもの)>
"""
import sys, zipfile, pathlib

src, dest = sys.argv[1], pathlib.Path(sys.argv[2])
dest.mkdir(parents=True, exist_ok=True)
with zipfile.ZipFile(src) as z:
    for info in z.infolist():
        name = info.filename
        if not info.flag_bits & 0x800:  # UTF-8 フラグなし → cp437 として読まれているので戻す
            try:
                name = name.encode('cp437').decode('cp932')
            except (UnicodeEncodeError, UnicodeDecodeError):
                pass
        target = (dest / name).resolve()
        if not str(target).startswith(str(dest.resolve())):
            raise SystemExit(f'不正なパス: {name}')
        if info.is_dir():
            target.mkdir(parents=True, exist_ok=True)
            continue
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(z.read(info))
        print(name)
