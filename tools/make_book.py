"""Turns what tools/combos.test.ts finds into src/sim/book.ts, the combos the computer knows. python3 tools/make_book.py found1.json found2.json"""
import json,sys,re
book={}
for f in sys.argv[1:]:
    for q in json.load(open(f)):
        for b in (q['best'],q['cheap']):
            if len(b['path'].split())>1: book.setdefault(q['who'],{})[b['path']]=(b['dmg'],round(b['mp']))
src=open('src/combos.ts').read()
for who,lines in re.findall(r"^  (\w+): \[(.*?)\],$",src,re.M):
    for l in re.findall(r"'([^']+)'",lines): book.setdefault(who,{}).setdefault(l,(0,0))
out="// Made by tools/make_book.py from a search through all combos: [what to press, damage, MP]. A damage of 0 is a short starter from src/combos.ts.\nexport const BOOK: Record<string, [string, number, number][]> = {\n"
for who in sorted(book): out+=f"  {who}: ["+", ".join(f"['{p}', {d}, {m}]" for p,(d,m) in sorted(book[who].items(),key=lambda x:-x[1][0]))+"],\n"
open('src/sim/book.ts','w').write(out+"};\n"); print({k:len(v) for k,v in book.items()})
