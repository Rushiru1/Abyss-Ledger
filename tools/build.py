#!/usr/bin/env python3
"""Build Lantern Abyss.

The game is plain browser JavaScript split into modules in src/. There is no bundler and no module system:
the files are concatenated, in the order listed in FILES, into ONE classic <script>, so every top-level
const / let / function is shared by all later files. Order therefore matters (see README.md, "Build order").

Outputs
  docs/index.html      the playable standalone page (three.js r128 and the two Google fonts load from CDNs).
                       This is what GitHub Pages serves (Settings > Pages > Branch: main, folder: /docs).
  test/test.html       the same page with three.js inlined and no network needs. The Playwright tests load this one.
                       Needs `npm install` first (three@0.128.0 is read from node_modules).
  dist/artifact.html   an HTML fragment (no doctype/head/body) for hosts that wrap the page themselves, such as
                       Claude Artifacts. Gitignored.

Usage:  python3 tools/build.py
"""
import os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'src')

from order import FILES

THREE_CDN = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js'
FONTS = ('<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n'
         '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Pixelify+Sans:wght@500;600&family=Rubik:wght@400;500;600&display=swap">\n')
SEARCH_META = ('<meta name="claude:search" content="Lantern Abyss is a browser action RPG in the style of Path of Exile and Diablo, with painted '
               'Vanillaware-style 2D characters in a 3D world. Delve random hilly dungeon floors, take stairs set into cave walls, open chests, '
               'solve puzzles, roll loot in six rarity tiers and build a character with a large passive tree. Cold, echoing music and spatial sound. '
               'Press Tab for a big translucent map while you keep moving. Between dives you grow a camp into a village and town with a river, farms '
               'and villagers: place, turn and move buildings in build mode. A merchant buys your loot and sells it back.">\n')


def read(name):
    with open(os.path.join(SRC, name), encoding='utf-8') as f:
        return f.read()


def write(rel, text):
    path = os.path.join(ROOT, rel)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'w', encoding='utf-8') as f:
        f.write(text)
    return path


missing = [f for f in FILES if not os.path.exists(os.path.join(SRC, f))]
if missing:
    sys.exit('missing source files: ' + ', '.join(missing))

js = ''.join(read(f) + '\n' for f in FILES)
css, body = read('style.css'), read('body.html')
title = '<title>Lantern Abyss</title>\n'

# 1. host fragment (Claude Artifacts adds doctype/head/body itself)
fragment = (title + SEARCH_META + FONTS + '<style>' + css + '</style>\n' + body +
            '<script src="' + THREE_CDN + '"></script>\n<script>\n' + js + '</script>\n')
write('dist/artifact.html', fragment)

# 2. standalone page, CDN three.js (GitHub Pages)
page_head = ('<!doctype html>\n<html lang="en"><head><meta charset="utf-8">'
             '<meta name="viewport" content="width=device-width,initial-scale=1">\n' + title + FONTS + '<style>' + css + '</style>\n</head>\n<body>\n')
standalone = page_head + body + '<script src="' + THREE_CDN + '"></script>\n<script>\n' + js + '</script>\n</body></html>\n'
write('docs/index.html', standalone)

# 3. test page, three.js inlined (works offline)
three_path = os.path.join(ROOT, 'node_modules', 'three', 'build', 'three.min.js')
if os.path.exists(three_path):
    with open(three_path, encoding='utf-8') as f:
        three = f.read()
    test_page = ('<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">\n' + title +
                 '<style>' + css + '</style></head><body>' + body + '<script>' + three + '</script>\n<script>\n' + js + '</script></body></html>')
    write('test/test.html', test_page)
    test_note = ', test/test.html'
else:
    test_note = ' (test/test.html skipped: run `npm install` first so three.js is available)'

print('built docs/index.html (%d KB), dist/artifact.html%s; js %d KB' % (len(standalone) // 1024, test_note, len(js) // 1024))
