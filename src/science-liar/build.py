# template.html + js → science-liar.html (단원 용어·캐릭터·접속은 캐치 사이언스 것을 함께 써요)
import os,re
d=os.path.dirname(os.path.abspath(__file__)); rd=lambda n:open(os.path.join(d,n),encoding='utf-8').read()
av=rd('../catch-science/avatar.js').split('// 친구들의 답 한 줄')[0]
db=rd('../catch-science/db.js')
js='\n'.join(['// ───── 단원 용어 (catch-science/words.js)',rd('../catch-science/words.js'),rd('terms.js'),av,db]+['// ───── '+n+'\n'+rd(n) for n in ['game.js','ui.js','student.js','host.js','main.js']])
open(os.path.join(d,'../../science-liar.html'),'w',encoding='utf-8').write(rd('template.html').replace('/*JS*/',js))
print('ok',len(js))
