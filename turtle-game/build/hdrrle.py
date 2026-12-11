# hdrrle.py IN.b64.txt OUT.b64.txt — rewrite a flat Radiance .hdr (base64) with run-length coded scanlines; lossless
import sys,base64,re
b=base64.b64decode(open(sys.argv[1]).read());i=b.index(b'\n\n')+2;j=b.index(b'\n',i);hd=b[:j+1];m=re.match(rb'-Y (\d+) \+X (\d+)',b[i:j]);H,W=int(m[1]),int(m[2]);px=b[j+1:]
assert len(px)==W*H*4,(len(px),W*H*4)
out=bytearray(hd)
def rle(ch):
    o=bytearray();n=len(ch);k=0
    while k<n:
        r=1
        while k+r<n and r<127 and ch[k+r]==ch[k]:r+=1
        if r>=3:o+=bytes([128+r,ch[k]]);k+=r;continue
        s=k;l=0
        while k<n and l<128:
            r=1
            while k+r<n and r<3 and ch[k+r]==ch[k]:r+=1
            if r>=3:break
            k+=1;l+=1
        o+=bytes([l])+ch[s:s+l]
    return o
for y in range(H):
    row=px[y*W*4:(y+1)*W*4];out+=bytes([2,2,W>>8,W&255])
    for c in range(4):out+=rle(row[c::4])
open(sys.argv[2],'w').write(base64.b64encode(out).decode());print('flat',len(px)//1024,'KB -> rle',len(out)//1024,'KB; b64',len(base64.b64encode(out))//1024,'KB')
