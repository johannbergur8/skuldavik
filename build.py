import base64
r=lambda p:open(p,encoding='utf8').read()
b=lambda p:base64.b64encode(open(p,'rb').read()).decode()
F='fonts/'
fonts=f'''/* Letur: Lilita One og Nunito, bæði með SIL Open Font License, felld inn svo ekkert þurfi að sækja */
@font-face{{font-family:"Lilita One";src:url(data:font/woff2;base64,{b(F+'lilita-one-latin-400-normal.woff2')}) format("woff2")}}
@font-face{{font-family:Nunito;font-weight:200 1000;src:url(data:font/woff2;base64,{b(F+'nunito-latin-wght-normal.woff2')}) format("woff2")}}'''
js='\n'.join(r(f'src/{f}.js') for f in('core','games','zrules','texts','art','art2','art3','app','hub','rettir','kit','mavar','zombi','boot'))
h=r('src/shell.html').replace('/*CSS*/',r('src/style.css').replace('/*FONTS*/',fonts)).replace('/*JS*/',js)
open('index.html','w',encoding='utf8').write(h);print(len(h)//1024,'KB')
