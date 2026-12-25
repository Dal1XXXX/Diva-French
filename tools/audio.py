#!/usr/bin/env python3
"""Озвучка: python3 tools/audio.py   — записывает недостающие mp3 (голоса Piper: siwis — женский, gilles — мужской).
Файлы: audio/<хеш>.mp3 и audio/m/<хеш>.mp3, хеш считается так же, как ahash() в js/core.js.
Нужно: pip install piper-tts, ffmpeg, node. Голоса скачиваются сами в /tmp/voices."""
import json,unicodedata,subprocess,os,sys,re,warnings,numpy as np
warnings.filterwarnings('ignore')
from multiprocessing import Pool
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));os.chdir(ROOT)
URL='https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/vits-piper-%s.tar.bz2'
VO={'f':('/tmp/voices/siwis1','fr_FR-siwis-medium',1.12),'m':('/tmp/voices/gilles1','fr_FR-gilles-low',1.12)}
# как читать то, что движок произносит неверно (на экране текст прежний)
SAY=[('François Ier','François premier'),('Louis XIV','Louis quatorze'),('Tim Burton','Time Beurtonne'),('Méliès','Méliesse'),('Inès','Inesse'),(' Pei ',' Peille '),('survolent','survole'),('corroborent','corrobore'),(' / ',', '),('/',', '),('…',','),('+',' ')]
def ahash(t):
    t=unicodedata.normalize('NFC',t).strip();h=0x811c9dc5
    for ch in t:h^=ord(ch);h=(h*0x01000193)&0xffffffff
    return f'{h:08x}'
def say(t):
    for a,b in SAY:t=t.replace(a,b)
    t=re.sub(r'\s*\([^)]*\)','',t).replace('«','').replace('»','');t=re.sub(r'\s+',' ',t).strip().rstrip(',').strip()
    return t if re.search(r'[.!?]$',t) else t+'.'
V={}
def load():
    import onnxruntime as ort
    from piper import PiperVoice
    for k,(d,n,_) in VO.items():
        p=f'{d}/{n}.onnx';v=PiperVoice.load(p,p+'.json');so=ort.SessionOptions();so.intra_op_num_threads=1;so.inter_op_num_threads=1
        v.session=ort.InferenceSession(p,so,providers=['CPUExecutionProvider']);V[k]=v
def trim(a):
    a=a/max(1e-6,np.abs(a).max());k=np.convolve(np.abs(a),np.ones(110)/110,'same');i=np.where(k>.006)[0]
    return a[max(0,i[0]-200):i[-1]+400] if len(i) else a
def job(x):
    f,t,v=x
    if os.path.exists(f):return 0
    try:
        from piper.config import SynthesisConfig
        out=[];sr=22050
        for c in V[v].synthesize(say(t),syn_config=SynthesisConfig(length_scale=VO[v][2])):
            sr=c.sample_rate
            if out:out.append(np.zeros(int(sr*.22),np.float32))
            out.append(trim(c.audio_float_array))
        a=np.concatenate(out);a=a/max(1e-6,np.abs(a).max())*.94;a=np.concatenate([a,np.zeros(int(sr*.12),np.float32)])
        tmp=f+'.part'
        p=subprocess.run(['ffmpeg','-loglevel','error','-y','-f','s16le','-ar',str(sr),'-ac','1','-i','-','-c:a','libmp3lame','-q:a','5','-f','mp3',tmp],input=(a*32767).astype('<i2').tobytes())
        if p.returncode:return 0
        os.replace(tmp,f);return len(a)/sr
    except Exception as e:print('не озвучено:',v,t,'—',e,flush=True);return 0
def main():
    for d,n,_ in VO.values():
        if not os.path.exists(f'{d}/{n}.onnx'):
            os.makedirs(d,exist_ok=True);subprocess.run(f'curl -sL {URL%n} | tar xj -C {d} --strip-components=1',shell=True,check=True)
    P=json.loads(subprocess.run(['node','tools/phrases.mjs'],capture_output=True,text=True,check=True).stdout)
    os.makedirs('audio/m',exist_ok=True);todo=[];idx={'f':{},'m':{}}
    for t,v in P:
        h=ahash(t)
        if idx[v].get(h,t)!=t:print('совпал хеш:',t,'/',idx[v][h])
        idx[v][h]=t;f=('audio/m/' if v=='m' else 'audio/')+h+'.mp3'
        if not os.path.exists(f):todo.append((f,t,v))
    print('фраз',len(P),'| записать',len(todo),flush=True)
    if todo:
        with Pool(2,initializer=load) as pool:
            sec=n=0
            for d in pool.imap_unordered(job,todo,chunksize=6):
                sec+=d;n+=1
                if n%500==0:print(n,'/',len(todo),flush=True)
        print('записано секунд',round(sec))
    if '--clean' in sys.argv:
        for v,d in (('f','audio'),('m','audio/m')):
            for f in os.listdir(d):
                if f.endswith('.mp3') and f[:-4] not in idx[v]:os.remove(f'{d}/{f}')
    for v,d in (('f','audio'),('m','audio/m')):json.dump(idx[v],open(d+'/index.json','w'),ensure_ascii=False,indent=0,sort_keys=True)
    miss=sum(not os.path.exists(('audio/m/' if v=='m' else 'audio/')+ahash(t)+'.mp3') for t,v in P)
    print('готово, без записи осталось',miss,'| размер',subprocess.run('du -sh audio',shell=True,capture_output=True,text=True).stdout.split()[0])
if __name__=='__main__':main()
