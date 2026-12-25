"""The title font's own k is the old German one without a right leg; people read it as cut off. This gives it a modern k.
UnifrakturCook is under the SIL Open Font License with a reserved name, so the changed font carries another one."""
from fontTools.ttLib import TTFont
from fontTools.pens.ttGlyphPen import TTGlyphPen
F='src/assets/fonts/'; f=TTFont('art/source/fonts/unifrakturcook-latin-700.woff2'); p=TTGlyphPen(None)
p.moveTo((478,205)); p.qCurveTo((352,58),(315,15)); p.qCurveTo((241,71),(94,184),(21,240)); p.qCurveTo((89,299),(131,399),(132,444)); p.lineTo((137,1049)); p.qCurveTo((137,1114),(126,1294),(87,1356))
p.lineTo((417,1535)); p.qCurveTo((390,1415),(381,1157),(381,1024)); p.lineTo((380,742)); p.qCurveTo((540,905),(640,1092)); p.lineTo((868,892)); p.qCurveTo((735,775),(598,692)); p.qCurveTo((740,440),(905,232)); p.lineTo((668,12)); p.qCurveTo((520,250),(378,560)); p.lineTo((377,437)); p.qCurveTo((377,350),(400,292),(478,205)); p.closePath()
f['glyf']['k']=p.glyph(); f['hmtx']['k']=(915,21); g=f['glyf']['k']; g.recalcBounds(f['glyf'])
if 'GPOS' in f: # the old pairs were made for the narrow letter
    for l in f['GPOS'].table.LookupList.Lookup:
        for s in l.SubTable:
            s=getattr(s,'ExtSubTable',s)
            if getattr(s,'Format',0)==1 and hasattr(s,'PairSet'):
                for c,ps in zip(s.Coverage.glyphs,s.PairSet):
                    ps.PairValueRecord=[r for r in ps.PairValueRecord if c!='k' and r.SecondGlyph!='k']; ps.PairValueCount=len(ps.PairValueRecord)
            elif getattr(s,'Format',0)==2 and hasattr(s,'Class1Record'):
                a=s.ClassDef1.classDefs.get('k'); b=s.ClassDef2.classDefs.pop('k',None)
                if a is not None or 'k' in s.Coverage.glyphs: s.Coverage.glyphs=[x for x in s.Coverage.glyphs if x!='k']; s.ClassDef1.classDefs.pop('k',None)
for n in f['name'].names:
    if n.nameID in(1,3,4,6,16): n.string='DoDBlackletter'
f.flavor='woff2'; f.save(F+'dod-blackletter-700.woff2')
