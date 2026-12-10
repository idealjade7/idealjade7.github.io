t=open('template.html').read()
t=t.replace('/*__QUESTIONS__*/',open('questions.js').read()).replace('/*__GAME__*/',open('music.js').read()+'\n'+open('game.js').read().replace('/*__RENDER3D__*/',open('render3d.js').read())+'\n'+open('features.js').read())
open('tower-science.html','w').write(t); print(len(t))
