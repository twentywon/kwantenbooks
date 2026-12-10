# puts the three cutscene sources back into ../game.js: python3 cutbuild.py (run from this folder)
import os
S=os.path.dirname(os.path.abspath(__file__))+'/'
props=open(S+'cut.props.js',encoding='utf8').read();e=open(S+'cut.engine.js',encoding='utf8').read();d=open(S+'cutdefs.src.js',encoding='utf8').read()
p=S+'../game.js';g=open(p,encoding='utf8').read()
i=g.index("/* ======================= cutscenes:");j=g.index("/* --- taps --- */")
g=g[:i]+props+e+d+"\n"+g[j:];open(p,'w',encoding='utf8').write(g);print('built',len(g))
