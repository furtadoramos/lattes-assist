"""Simula o formulário em servidor isolado e confere os recursos efetivamente instalados."""
import os,json,threading,http.server,pathlib,functools,sys
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright
root=pathlib.Path(__file__).resolve().parents[1]
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
class Local(http.server.ThreadingHTTPServer):request_queue_size=128
testServer=Local(('127.0.0.1',0),functools.partial(Quiet,directory=str(root/'web')))
threading.Thread(target=testServer.serve_forever,daemon=True).start()
base='http://127.0.0.1:%s/'%testServer.server_port
cases=[];errors=[]
def check(label,condition):
 cases.append([label,bool(condition)]);print(cases[-1],flush=True);assert condition,label
def page(c):
 p=c.new_page()
 p.on('pageerror',lambda err:errors.append(str(err)[:170]));return p
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
 c=b.new_context(**pw.devices['Pixel 7'],locale='pt-BR',service_workers='block')
 p=page(c);p.set_default_timeout(7500)
 mock="""window.supabase={createClient:(a,b,options)=>{window.config=options;window.calls=[];return {auth:{signInWithPassword:async c=>c.password==='teste-exemplo'?{data:{session:{}}}:{error:{message:'incorreta'}},signOut:async opts=>{window.closedScope=opts.scope}},from(name){if(name!=='la_user_requests')throw Error();return {insert(v){window.calls.push(v);return this},select(){return this},eq(){return this},is(){this.read=true;return this},single:async function(){if(!this.read&&window.repeat)return {error:{code:'23505'}};return {data:{ticket:'protocolo-exemplo',created_at:new Date().toISOString()}}}}}}}}"""
 def intercept(r):
  if not r.request.url.startswith(base):raise Exception('acesso remoto inesperado')
  if urlsplit(r.request.url).path.endswith('supabase.js'):return r.fulfill(body=mock,content_type='application/javascript')
  r.continue_()
 c.route('**/*',intercept)
 p.goto(base+'privacidade.html');check('Política pública sem login',p.get_by_role('heading',name='Política de privacidade').is_visible())
 p.goto(base+'excluir-conta.html')
 p.fill('#email','test@example.invalid');p.fill('#password','teste-exemplo');p.click('#send')
 check('O consentimento explícito é obrigatório',not p.evaluate("document.querySelector('form').checkValidity()"))
 p.check('#confirm');p.once('dialog',lambda d:d.dismiss());p.click('#send')
 check('Cancelar não envia solicitação',p.evaluate('!window.calls'))
 p.once('dialog',lambda d:d.accept());p.click('#send');p.get_by_text("protocolo-exemplo").wait_for(timeout=4000)
 check('Pedido registrado sem incluir senha, ID de terceiro ou e-mail',p.evaluate('window.calls')==[{'subject':'excluir_conta','message':''}])
 check('Sessão isolada e saída local',p.evaluate("!config.auth.persistSession && !config.auth.detectSessionInUrl && window.closedScope==='local'"))
 check('Recibo não promete conclusão', 'protocolo-exemplo' in p.inner_text('#receipt') and 'ainda não' in p.inner_text('#receipt'))
 check('Senha apagada',p.input_value('#password')=='')
 p.goto(base+'excluir-conta.html?tipo=suporte');p.fill('#email','test@example.invalid');p.fill('#password','qualquer');p.click('#send')
 check('Credenciais incorretas não registram pedidos',p.evaluate('!calls.length') and 'confirmar a conta' in p.inner_text('#receipt'))
 p.evaluate('window.repeat=true');p.fill('#password','teste-exemplo');p.click('#send')
 check('Pedido repetido preserva o protocolo','protocolo-exemplo' in p.inner_text('#receipt') and 'Já existe' in p.inner_text('#receipt'))
 c.close()
 c=b.new_context(**pw.devices['Pixel 7'],locale='pt-BR')
 p=page(c);p.goto(base);p.wait_for_function("document.documentElement.dataset.loaded==='2.0.0'&&authReady&&!!navigator.serviceWorker.controller")
 check('Carregamento autenticável da interface no modo móvel',p.locator('#authGateLogin').is_visible() and p.evaluate('!!cloudClient'))
 check('Novo painel de sincronização e link de exclusão acessíveis',p.evaluate("!!document.querySelector('#dsForm') && !!document.querySelector('#authGate a[href*=excluir-conta]')"))
 cd=c.new_cdp_session(p);check('Sem falhas de instalação do PWA',not cd.send('Page.getInstallabilityErrors')['installabilityErrors'])
 check('Ficheiros principais disponíveis no cache',p.evaluate('''async()=> (await (await caches.open((await caches.keys())[0])).keys()).length''')==61)
 c.set_offline(True);p.reload();p.wait_for_function("document.documentElement.dataset.loaded==='2.0.0'&&authReady")
 check('Reabertura sem rede',p.locator('#authGateLogin').is_visible())
 check('Sem exceções JavaScript',not errors)
 b.close()
(root/'tests/release_results.json').write_text(json.dumps({'casos':cases,'erros':errors},ensure_ascii=False,indent=1))
testServer.shutdown()
