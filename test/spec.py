import numpy as np, json, sys
import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt
want=sys.argv[1].split(',')
def load(env):
    m=json.load(open(f'render_{env}.json'));SR=m['SR'];GAP=m['GAP'];chunk=m['chunk'];meta=m['meta']
    raw=np.fromfile(f'render_{env}.pcm',dtype=np.int16).astype(np.float32)/32768
    clips=[];off=0;n=len(meta)
    for s in range(0,n,chunk):
        k=min(chunk,n-s);L=int(np.ceil(SR*GAP*k))*2;seg=raw[off:off+L].reshape(-1,2);off+=L
        for i in range(k):clips.append(seg[int(i*GAP*SR):int((i+1)*GAP*SR)].mean(axis=1))
    return meta,clips,SR
fig,ax=plt.subplots(len(want),2,figsize=(12,2.3*len(want)))
for j,env in enumerate(['town','dungeon']):
    meta,clips,SR=load(env)
    for i,w in enumerate(want):
        nm,*opt=w.split(':');idx=[k for k,(n,o) in enumerate(meta) if n==nm and (not opt or all(str(o.get(kv.split('=')[0]))==kv.split('=')[1] for kv in opt[0].split('/')))][0]
        a=ax[i][j] if len(want)>1 else ax[j]
        a.specgram(clips[idx][:int(3.2*SR)],NFFT=1024,Fs=SR,noverlap=768,cmap='magma',vmin=-130,vmax=-30);a.set_ylim(0,12000);a.set_title(f'{env}: {w}',fontsize=8)
plt.tight_layout();plt.savefig(sys.argv[2],dpi=70)
