# 원본 조각을 합쳐 germ-invasion-2.html 한 파일을 만들어요:  python3 build.py
import os,json
d=os.path.dirname(os.path.abspath(__file__)); rd=lambda n:open(os.path.join(d,n),encoding='utf-8').read()
js='\n'.join(rd(n) for n in ['engine.js','rules.js','weapons.js','extra.js','bossfx.js','bio.js','story.js','ending.js','music2.js','audio2.js','boot.js'])
q=json.loads(rd('questions.json'))
js=js.replace('/*__QDATA__*/null',json.dumps(q,ensure_ascii=False,separators=(',',':')).replace('</','<\\/'))
out=rd('template.html').replace('/*__GAME__*/',js)
p=os.path.join(d,'..','..','germ-invasion-2.html'); open(p,'w',encoding='utf-8').write(out); print('만들었어요:',os.path.normpath(p),len(out)//1024,'KB')
