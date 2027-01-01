"""Records the radio lines that assets/radio.json does not have yet. Reads tools/lines.json. See README."""
import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
import sherpa_onnx as so,json,soundfile as sf,subprocess,base64,glob,numpy as np
d='kokoro-int8-en-v0_19/'
t=so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(kokoro=so.OfflineTtsKokoroModelConfig(model=d+'model.int8.onnx',voices=d+'voices.bin',tokens=d+'tokens.txt',data_dir=d+'espeak-ng-data'),num_threads=2)))
w='sherpa-onnx-whisper-base.en/base.en-'
try: r=so.OfflineRecognizer.from_whisper(encoder=w+'encoder.int8.onnx',decoder=w+'decoder.int8.onnx',tokens=w+'tokens.txt',language='en')
except Exception as e: r=None;print(e)
out={};tot=0
import os
old=json.load(open('../assets/radio.json'))
for i,(txt,me,say) in enumerate(json.load(open('lines.json'))):
    say=say.replace('ay-tiss','aytiss').replace('cav okay','. Kav, okay').replace('Zulu','Zooloo').replace('via Romeo','via, Romeo').replace('okay..','okay.').replace('knots. .','knots.').replace('niner','niner')
    if txt in old:
        out[txt]=old[txt];continue
    sid=5 if me==2 else 6 if me else (8 if 'information Kilo. Dep' in txt else 9)
    a=t.generate(say,sid=sid,speed=1.2 if me==2 else 1.05)
    sf.write('x.wav',np.array(a.samples),a.sample_rate)
    f='loudnorm=I=-17,aresample=24000' if me else 'highpass=f=380,lowpass=f=3200,acompressor=threshold=0.08:ratio=6:makeup=3,volume=1.3,alimiter=limit=0.85,aresample=24000'
    if me: subprocess.run(['ffmpeg','-y','-loglevel','error','-i','x.wav','-af',f,'-ac','1','-b:a','32k',f'l{i}.mp3'],check=True)
    else: subprocess.run(['ffmpeg','-y','-loglevel','error','-i','x.wav','-filter_complex',f'anoisesrc=a=0.012:c=pink:r=24000[n];[0:a]adelay=120,apad=pad_dur=0.15[v];[v][n]amix=inputs=2:duration=first:normalize=0,{f}','-ac','1','-b:a','32k',f'l{i}.mp3'],check=True)
    out[txt]=base64.b64encode(open(f'l{i}.mp3','rb').read()).decode();tot+=len(a.samples)/a.sample_rate
    if r:
        subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f'l{i}.mp3','-ar','16000','y.wav']);s,sr=sf.read('y.wav',dtype='float32');st=r.create_stream();st.accept_waveform(sr,s);r.decode_stream(st);print(i,sid,round(len(s)/sr,1),round(float(np.abs(s).max()),2),'|',st.result.text.strip())
json.dump(out,open('../assets/radio.json','w'));print(tot,sum(map(len,out.values())))
