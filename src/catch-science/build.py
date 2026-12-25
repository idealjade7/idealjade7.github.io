# template.html + js → catch-science.html
import os
d=os.path.dirname(os.path.abspath(__file__)); rd=lambda n:open(os.path.join(d,n),encoding='utf-8').read()
js='\n'.join('// ───── '+n+'\n'+rd(n) for n in ['words.js','avatar.js','db.js','game.js','board.js','records.js','scene.js','plaza.js','bgm.js','student.js','host.js','free.js','main.js'])
open(os.path.join(d,'../../catch-science.html'),'w',encoding='utf-8').write(rd('template.html').replace('/*JS*/',js))
print('ok')
