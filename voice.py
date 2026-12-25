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
   audio=model.apply_tts(text=spoken,speaker='kseniya' if item['role'] else 'aidar', sample_rate=24000)
   pcm=array.array('h',audio.flatten().clamp(-1,1).mul(32767).short().tolist())
   buf=io.BytesIO()
   with wave.open(buf,'wb') as f:
    f.setparams((1,2,24000,0,'NONE','NONE'))
    f.writeframes(pcm.tobytes())
  print(base64.b64encode(buf.getvalue()).decode(),flush=True)
 except Exception:
  traceback.print_exc()
  print('ERROR',flush=True)
