import subprocess

def style(pcm, role, text):
 # Resample for a younger timbre, then correct the speaking rate separately.
 if role:
  pitch=1.17
  speed=1.105 if text.endswith('!') else 1.075
  tone='equalizer=f=3800:t=q:w=1:g=2'
 else:
  pitch=1.29
  speed=1.015 if text.endswith('?') else 1.045
  tone='equalizer=f=2100:t=q:w=1:g=1.5'
 filters=f'highpass=f=105,asetrate={round(24000*pitch)},aresample=24000,atempo={speed/pitch},{tone},alimiter=limit=0.93:level=false'
 raw=subprocess.run(['ffmpeg','-v','error','-threads','1','-filter_threads','1','-f','s16le','-ar','24000','-ac','1','-i','pipe:0','-af',filters,'-f','s16le','pipe:1'],input=pcm,stdout=subprocess.PIPE,check=True,timeout=12).stdout
 if not raw: raise ValueError('Empty speech')
 return raw

import sys, json, io, wave, array, base64, traceback, contextlib
with contextlib.redirect_stdout(sys.stderr):
 import torch
 torch.set_num_threads(1)
 model,_=torch.hub.load('snakers4/silero-models', 'silero_tts', language='ru',speaker='v5_4_ru',trust_repo=True,skip_validation=True)
for line in sys.stdin:
 try:
  item=json.loads(line)
  with contextlib.redirect_stdout(sys.stderr),torch.inference_mode():
   spoken=item['text']
   if not item['role'] and spoken.endswith('?'):
    spoken=spoken.replace('А зачем ', 'А... зачем ').replace('А если ', 'А... если ')
   audio=model.apply_tts(text=spoken,speaker='kseniya' if item['role'] else 'aidar', sample_rate=24000)
   pcm=array.array('h',audio.flatten().clamp(-1,1).mul(32767).short().tolist())
   buf=io.BytesIO()
   with wave.open(buf,'wb') as f:
    f.setparams((1,2,24000,0,'NONE','NONE'))
    f.writeframes(style(pcm.tobytes(),item['role'],item['text']))
  print(base64.b64encode(buf.getvalue()).decode(),flush=True)
 except Exception:
  traceback.print_exc()
  print('ERROR',flush=True)
