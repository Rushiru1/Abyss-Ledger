import numpy as np, json, sys
env=sys.argv[1] if len(sys.argv)>1 else 'dungeon'
m=json.load(open(f'render_{env}.json'));SR=m['SR'];GAP=m['GAP'];chunk=m['chunk'];meta=m['meta']
raw=np.fromfile(f'render_{env}.pcm',dtype=np.int16).astype(np.float32)/32768
# chunks are concatenated; each chunk has its own length
rows=[];pos=0;tot=len(meta)
x=[];
n=len(meta)
off=0
clips=[]
for s in range(0,n,chunk):
    k=min(chunk,n-s);L=int(np.ceil(SR*GAP*k))*2
    seg=raw[off:off+L].reshape(-1,2);off+=L
    for i in range(k):
        clips.append(seg[int(i*GAP*SR):int((i+1)*GAP*SR)])
print('%-14s %-22s %6s %7s %7s %7s %7s'%('sound','opts','peak','rmsdB','centHz','len90','nan'))
bad=0
for (name,o),c in zip(meta,clips):
    mono=c.mean(axis=1);pk=np.abs(c).max();
    on=np.where(np.abs(mono)>pk*0.02)[0]
    if len(on)==0:print('%-14s SILENT'%name);bad+=1;continue
    a,b=on[0],on[-1]
    seg=mono[a:b+1]
    rms=np.sqrt((seg**2).mean());
    # energy-based length: time until cumulative energy hits 98%
    e=np.cumsum(seg**2);ln=np.searchsorted(e,e[-1]*.98)/SR
    F=np.abs(np.fft.rfft(seg*np.hanning(len(seg))));fr=np.fft.rfftfreq(len(seg),1/SR);cent=(F*fr).sum()/(F.sum()+1e-9)
    nan=int(np.isnan(c).any()or np.isinf(c).any())
    o2=','.join(f'{k}={v}' for k,v in o.items())[:22]
    flag=''
    if pk>.999:flag+=' CLIP'
    if pk<.05:flag+=' QUIET'
    if nan:flag+=' NAN';bad+=1
    print('%-14s %-22s %6.2f %7.1f %7.0f %7.2f %7d%s'%(name,o2,pk,20*np.log10(rms+1e-9),cent,ln,nan,flag))
print('bad',bad)
