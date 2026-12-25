#!/usr/bin/env python3
"""Independent standard-library PNG RGBA decoder and transparency acceptance.
Exits nonzero when any asset lacks transparent exterior pixels; never edits assets.
"""
import hashlib,json,os,struct,sys,zlib
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
OUT=Path(os.environ.get("MATHLAB_ARTIFACT_DIR","report"));OUT.mkdir(parents=True,exist_ok=True)
def paeth(a,b,c):
 p=a+b-c;pa,pb,pc=abs(p-a),abs(p-b),abs(p-c)
 return a if pa<=pb and pa<=pc else b if pb<=pc else c
def decode_png(b):
 assert b[:8]==b"\x89PNG\r\n\x1a\n","bad PNG signature"
 pos=8;chunks=[];idat=[]
 while pos<len(b):
  n=struct.unpack_from(">I",b,pos)[0];kind=b[pos+4:pos+8];data=b[pos+8:pos+8+n];crc=struct.unpack_from(">I",b,pos+8+n)[0];assert zlib.crc32(kind+data)&0xffffffff==crc,(kind,"CRC")
  chunks.append(kind);pos+=n+12
  if kind==b"IHDR":w,h,depth,color,comp,flt,interlace=struct.unpack(">IIBBBBB",data)
  if kind==b"IDAT":idat.append(data)
  if kind==b"IEND":break
 assert chunks[0]==b"IHDR" and chunks[-1]==b"IEND" and pos==len(b)
 assert (depth,color,comp,flt,interlace)==(8,6,0,0,0),"RGBA8 noninterlaced required"
 raw=zlib.decompress(b"".join(idat));stride=w*4
 assert len(raw)==h*(stride+1)
 rows=[];prior=bytearray(stride);q=0
 for _ in range(h):
  typ=raw[q];q+=1;r=bytearray(raw[q:q+stride]);q+=stride;assert typ<=4
  for i in range(stride):
   left=r[i-4] if i>=4 else 0;up=prior[i];ul=prior[i-4] if i>=4 else 0
   pred=(0,left,up,(left+up)//2,paeth(left,up,ul))[typ]
   r[i]=(r[i]+pred)&255
  rows.append(r);prior=r
 return w,h,rows
results=[]
for kind,label in [('learning','修了'),('proficiency','習熟'),('mastery','制覇')]:
 p=ROOT/'mathlab/images/badges'/f'{kind}.png';b=p.read_bytes()
 try:
  w,h,r=decode_png(b);assert (w,h)==(650,650)
  hist=[0]*256
  for row in r:
   for a in row[3::4]:hist[a]+=1
  corners=[list(r[y][4*x:4*x+4]) for x,y in [(0,0),(w-1,0),(0,h-1),(w-1,h-1)]]
  edge=[a for row in (r[0],r[-1]) for a in row[3::4]]+[row[3] for row in r[1:-1]]+[row[-1] for row in r[1:-1]]
  # Transparent background: genuine alpha=0 pixels, all four exterior corners alpha=0,
  # and opaque artwork must still be present. No hardcoded percentage of anti-aliasing.
  ok=(hist[0]>0 and hist[255]>0 and all(x[3]==0 for x in corners))
  d={'kind':kind,'name':label,'bytes':len(b),'sha256':hashlib.sha256(b).hexdigest(),'gitBlob':hashlib.sha1(f"blob {len(b)}\0".encode()+b).hexdigest(),'width':w,'height':h,'format':'RGBA8','crc':'PASS','pixelCount':w*h,'alphaMin':next(i for i,n in enumerate(hist) if n),'alphaMax':max(i for i,n in enumerate(hist) if n),'transparent':hist[0],'partial':sum(hist[1:255]),'opaque':hist[255],'edgeTransparent':edge.count(0),'edgePixels':len(edge),'corners':corners,'alphaHistogram':hist,'transparency':'PASS' if ok else 'FAIL'}
 except Exception as e:d={'kind':kind,'name':label,'transparency':'FAIL','error':str(e)}
 results.append(d);print(d['transparency'],label,{k:v for k,v in d.items() if k not in ['alphaHistogram','name','kind','transparency']})
report={'total':len(results),'passed':sum(d['transparency']=='PASS' for d in results),'failed':sum(d['transparency']=='FAIL' for d in results),'results':results}
(OUT/'badge-image-alpha.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
print('TOTAL',report['passed'],'/',report['total'])
sys.exit(bool(report['failed']))
