"""Carrega os recursos do APK real em Chromium sob a política do WebView. Sem rede nem conta."""
from pathlib import Path
from zipfile import ZipFile
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright
import os, sys, re, json, hashlib, mimetypes

root=Path(__file__).resolve().parent.parent
apk=Path(sys.argv[1])
src=(root/'android/app/src/main/java/br/com/lattesassist/app/ShellClient.java').read_text()
csp=''.join(re.findall(r'"([^"]*)"',src.split('private static final String CSP =')[1].split('private final MainActivity')[0]))
assert 'connect-src' in csp and 'script-src' in csp
origin='https://appassets.androidplatform.net'
result={'metodo':'Arquivos extraídos do APK assinado e executados pelo Chromium. A origem do Android e a entrega dos recursos são simuladas, sem login ou rede externa.','sha256':hashlib.sha256(apk.read_bytes()).hexdigest(),'testes':[]}
with ZipFile(apk) as z, sync_playwright() as pw:
 def run(route):
    url=urlsplit(route.request.url)
    if url.netloc!='appassets.androidplatform.net' or url.scheme!='https' or url.path=='/web/sw.js' or route.request.method!='GET':
        failed.append(url.path); return route.abort()
    k='assets'+url.path
    if k not in z.namelist():
        failed.append(url.path);return route.abort()
    req.add(url.path)
    typ={'.js':'application/javascript','.webmanifest':'application/manifest+json'}.get(Path(k).suffix,mimetypes.guess_type(k)[0])
    route.fulfill(status=200,body=z.read(k),content_type=typ,headers={'X-Content-Type-Options':'nosniff','Cache-Control':'no-store','Content-Security-Policy':csp})
 browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
 result['chromium']=browser.version
 for w,h in [(320,568),(392,760),(760,392)]:
    failed=[];req=set();errors=[]
    c=browser.new_context(locale='pt-BR',viewport={'width':w,'height':h},is_mobile=True,has_touch=True)
    c.route('**/*',run)
    p=c.new_page();p.set_default_timeout(11000)
    p.on('pageerror',lambda e:errors.append(str(e)[:120]))
    p.goto(origin+'/web/index.html')
    for i in range(100):
        if p.evaluate("document.documentElement.dataset.loaded==='2.0.0'&&authReady"): break
        p.wait_for_timeout(110)
    else: raise RuntimeError((errors,failed,p.inner_text('body')[:230]))
    visible=p.is_visible('#authGateLogin')
    assert p.evaluate("!!cloudClient&&document.querySelector('.app').inert") and visible
    assert p.evaluate("document.documentElement.scrollWidth<=window.innerWidth")
    p.tap('#authGateLogin')
    login=p.inner_text('#authGateStatus')
    p.tap('#authGateForgotPassword')
    p.tap('#recoveryRequestSend')
    recover=p.inner_text('#recoveryRequestStatus')
    p.tap('#recoveryRequestClose')
    assert 'e-mail' in login and 'e-mail' in recover
    assert not errors and not failed,(errors,failed)
    result['testes'].append(dict(tela=[w,h],modulos=len([x for x in req if '/app-' in x]),ativos=len(req),login=login,recuperacao=recover,erros=errors,rede_ou_ausentes=failed))
    c.close()
 browser.close()
Path(sys.argv[2]).write_text(json.dumps(result,indent=2,ensure_ascii=False)+'\n')
print(result)
