import os,subprocess,wave,json
import numpy as np
from pathlib import Path
out=Path(os.environ['CLIP_DIR'])
hz=24000
def ff(*args, data=None):
 return subprocess.run(['ffmpeg','-v','error','-y','-threads','1',*args],input=data,stdout=subprocess.PIPE,check=True).stdout
music=np.frombuffer(ff('-i','rap.mp3','-ac','1','-ar','24000','-f','f32le','-'),dtype='<f4')[:hz*30]
assert len(music)==hz*30
voice=np.zeros(len(music))
for i in range(12):
 with wave.open(str(out/f'v3-{40+i}.wav')) as w:
  x=np.frombuffer(w.readframes(w.getnframes()),dtype='<i2').astype(float)/32768
 voiced=np.flatnonzero(abs(x)>.008)
 assert len(voiced)>0
 x=x[max(0,voiced[0]-400):voiced[-1]+800]
 rate=max(1.06 if i%2 else 1.19,len(x)/(hz*2.33))
 x=np.interp(np.arange(0,len(x),rate),np.arange(len(x)),x)
 x=np.tanh(x*.185/(np.mean(x*x)**.5+.001))
 j=i*60000+1200
 voice[j:j+len(x)]=x
env=np.sqrt(np.mean(voice.reshape(-1,600)**2,axis=1))
(out/'levels.json').write_text(json.dumps(np.clip(env*720,0,100).astype(int).tolist()))
mix=.79*voice+.38*music
ff('-f','f32le','-ar','24000','-ac','1','-i','-','-b:a','96k',str(out/'battle.mp3'),data=np.clip(mix,-.98,.98).astype('<f4').tobytes())
print('Mixed 12 bars, 30 seconds')

