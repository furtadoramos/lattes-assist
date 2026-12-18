"""Dois perfis Chromium locais. Nenhuma requisição autenticada ou gravação em servidores externos."""
import os, json, threading, base64, http.server, functools
from urllib.parse import urlsplit
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
mock=r"""
(() => {
 const user={id:'00000000-0000-0000-0000-000000000001',email:'alfa@example.invalid'};
 const wire=(op,key,value)=>window.simulate({op,key,value});
 const ok=data=>({data,error:null});
 window.supabase={createClient:()=>({
  auth:{getSession:async()=>ok({session:{user}}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}}),
    signOut:async()=>ok(null)},
  from(table){return {select(){return this},eq(){return this},async maybeSingle(){return ok(table==='user_device_sync'?await wire('get'):null)}}},
  async rpc(n,args){if (n!=='la_sync_publish')throw new Error('rpc');return ok(await wire('cas',n,args))},
  storage:{from(bucket){if(bucket!=='lattes-assist-vaults')throw new Error('bucket');return {
    async list(key){return ok(await wire('list',key))},async remove(keys){return ok(await wire('remove',keys))},
    async upload(key,b){return ok(await wire('put',key,bytesToBase64(new Uint8Array(await b.arrayBuffer()))))},
    async download(key){return ok(new Blob([base64ToBytes(await wire('read',key))]))}
  }}}
 })};
})();
"""
class Server(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass

store={};head=None;collide=False;traffic=[];errors=[];checks=[];cancel=[]
def check(case,ok):
 print(case,ok,flush=True)
 assert ok,case
 checks.append(case)
def simulate(packet):
 global head,collide
 op=packet['op']; key=packet.get('key'); value=packet.get('value')
 traffic.append(packet)
 if op=='get':return head
 if op=='cas':
  if collide:
   collide=False
   return 0
  if (value['expected_revision'],value['expected_vault'])!=((head['revision'],head['vault_id']) if head else (0,None)):return 0
  assert any('/'+value['new_vault']+'/header.bin' in x for x in store)
  head=dict(revision=value['expected_revision']+1,vault_id=value['new_vault'],previous_id=value['expected_vault'],updated_at='2026-12-18T17:00:00Z')
  return head['revision']
 if op=='put':assert key not in store; store[key]=value
 if op=='read':return store[key]
 if op=='list':return [dict(name=k.split('/')[-1]) for k in store if k.startswith(key+'/')]
 if op=='remove':
  for k in key:store.pop(k)
def dialog(d):
 if cancel:cancel.pop();d.dismiss()
 else:d.accept()

def page(browser,url):
 c=browser.new_context(locale='pt-BR',service_workers='block')
 def route(r):
  if r.request.url.startswith(url):
   if urlsplit(r.request.url).path in ['/app-44.js','/app-45.js'] and not (ROOT/'web'/urlsplit(r.request.url).path[1:]).exists():
    return r.fulfill(body='',content_type='text/javascript')
   return r.continue_()
  r.abort()
 c.route('**/*',route)
 c.add_init_script(mock)
 p=c.new_page();p.set_default_timeout(8000)
 p.expose_function('simulate',simulate)
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('dialog',dialog)
 p.goto(url)
 p.wait_for_function("!!window.LattesSync&&canReadWorkspace()&&document.documentElement.dataset.loaded")
 p.evaluate('window.LattesSync.show()');p.wait_for_timeout(100)
 return p
def do(p,button):
 p.locator('#'+button).click()
 p.wait_for_function("!document.querySelector('#dsForm button').disabled")
 return p.inner_text('#dsState')
def start(p,pw='senha teste local 2026',yes=True):
 p.fill('#dsPassword',pw);p.fill('#dsRepeat',pw)
 if yes:p.check('#dsConsent')
 p.locator('#dsForm button').click()
 p.wait_for_function("!document.querySelector('#dsForm button').disabled")
 return p.inner_text('#dsState')
def edit(p,n):
 p.evaluate("n=>{state.settings.email='edicao'+n+'@example.invalid';save()}",n)
def email(p):return p.evaluate('state.settings.email')
def set_of_versions():return {p.split('/')[1] for p in store}
def run(browser,url):
 global collide,head
 a=page(browser,url);b=page(browser,url)
 a.evaluate("parseLattes(demoXml.replace('0000000000000000','1234567891234567'),'curriculo.xml')")
 a.evaluate("""()=>processFiles([new File(['Atestado de atividade sintética'], 'prova.txt', {type:'text/plain'})])""")
 check('Sem consulta ou envio antes do consentimento',not traffic)
 start(a,yes=False);check('Exige consentimento explícito',not traffic)
 first=start(a);print(first)
 check('Primeira publicação confirmada',head and head['revision']==1)
 check('Conteúdo não aparece no transporte',all(all(t.encode() not in base64.b64decode(data) for t in ['Atestado','Pesquisador','prova.txt','senha teste local']) for data in store.values()))
 check('Senha fora das requisições e armazenamento','senha teste local' not in (json.dumps(traffic)+a.evaluate('JSON.stringify([localStorage,sessionStorage])')))
 check('Campos de senha limpos',not a.input_value('#dsPassword') and not a.input_value('#dsRepeat'))
 check('Senha incorreta mantém espaço vazio','incorreta' in start(b,'senha incorreta') and b.evaluate('!state.cv&&!state.documents.length'))
 print(start(b))
 check('Conta recebe XML e metadados em segundo perfil',b.evaluate("state.cv?.lattesId==='1234567891234567'&&state.documents.length===1&&!!state.runtime.rawXml"))
 check('Arquivo original íntegro',b.evaluate("async()=> (await dbGetBlob(state.documents[0].id)).text()")=='Atestado de atividade sintética')
 do(b,'dsNow');check('Nenhuma publicação duplicada sem alterações',head['revision']==1)
 edit(b,1);do(b,'dsNow');check('Segundo dispositivo envia nova edição',head['revision']==2)
 print(do(a,'dsNow'))
 check('Primeiro perfil recebe nova versão',email(a)=='edicao1@example.invalid')
 edit(a,2);edit(b,3);do(a,'dsNow');do(b,'dsNow')
 check('Edições simultâneas ficam separadas',b.is_visible('#dsChoice') and head['revision']==3 and email(b)=='edicao3@example.invalid')
 check('Apenas as duas últimas revisões',set_of_versions()=={head['previous_id'],head['vault_id']})
 cancel.append(True);do(b,'dsPull');check('Cancelamento conserva versão local',b.is_visible('#dsChoice') and email(b)=='edicao3@example.invalid')
 do(b,'dsPull');check('Escolha da versão remota',not b.is_visible('#dsChoice') and email(b)==email(a))
 edit(b,9);collide=True;do(b,'dsNow')
 check('Conflito atômico detectado',b.is_visible('#dsChoice') and head['revision']==3 and email(b)=='edicao9@example.invalid' and len(set_of_versions())==2)
 do(b,'dsPush');check('Usuário confirma e preserva a edição local',head['revision']==4 and len(set_of_versions())==2)
 do(b,'dsPrevious');check('Recuperação da anterior só altera estado local e pausa sincronização',email(b)==email(a) and b.is_visible('#dsForm') and head['revision']==4)
 start(b);check('Reativação detecta duas cópias divergentes',b.is_visible('#dsChoice'))
 do(b,'dsPull')
 edit(b,10);do(b,'dsNow')
 keys=[k for k in store if head['vault_id'] in k and '/f0-0.bin' in k]
 old=store[keys[0]];store[keys[0]]='AQID'
 result=do(a,'dsNow')
 check('Arquivo danificado preserva estado anterior','incompleta' in result and email(a)=='edicao2@example.invalid')
 store[keys[0]]=old
 do(a,'dsNow');check('Outro aparelho alcança a versão mais recente após repetição',email(a)==email(b)=='edicao10@example.invalid')
 b.context.set_offline(True);edit(b,11);do(b,'dsNow')
 check('Alterações offline mantidas localmente',head['revision']==5 and email(b)=='edicao11@example.invalid')
 b.context.set_offline(False);b.wait_for_function("document.querySelector('#dsState').textContent.includes('Versão 6')")
 check('Reconexão publica alteração pendente',head['revision']==6)
 b.evaluate('lockApplication()');b.wait_for_function("!document.getElementById('dsForm').hidden")
 check('Bloqueio descarta consentimento e chave',b.evaluate("!document.getElementById('dsConsent').checked"))
 a.reload();a.wait_for_function("!!window.LattesSync&&canReadWorkspace()&&document.documentElement.dataset.loaded")
 a.evaluate('window.LattesSync.show()')
 check('A recarga exige novo consentimento',a.is_visible('#dsForm') and not a.is_checked('#dsConsent'))
 edit(a,12);start(a);check('A cópia recarregada sem XML pede escolha explícita',a.is_visible('#dsChoice') and not a.evaluate('!!state.runtime.rawXml'))
 do(a,'dsPush')
 check('Revisão idêntica conserva o XML original ao promover estado local',a.evaluate('!!state.runtime.rawXml') and email(a)=='edicao12@example.invalid' and head['revision']==7)
 a.evaluate("window.dispatchEvent(new StorageEvent('storage',{key:'lattesAssist.cv'}))")
 check('Outra aba altera dados e pausa a sincronização',a.is_visible('#dsForm'))
 a.context.close();b.context.close()
 head=None;store.clear()
 a=page(browser,url);b=page(browser,url)
 start(a);start(b)
 check('Ativa em dois perfis vazios sem envio espontâneo',head is None and not store)
 a.evaluate("parseLattes(demoXml.replace('0000000000000000','1234567891234567'),'curriculo.xml')")
 do(a,'dsNow');do(b,'dsNow')
 check('Nova publicação chega ao perfil que iniciou vazio',b.evaluate('!!state.runtime.rawXml') and head['revision']==1)
 do(b,'dsStop');edit(b,4)
 check('Desativação revoga a autorização local',b.is_visible('#dsForm') and not b.is_checked('#dsConsent'))
 check('Sem exceções em JavaScript',not errors)
 print('OK',len(checks))
if __name__=='__main__':
 server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Server,directory=str(ROOT/'web')))
 threading.Thread(target=server.serve_forever,daemon=True).start()
 try:
  with sync_playwright() as pw:
   browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
   try:run(browser,'http://127.0.0.1:%s/'%server.server_port)
   finally:
    browser.close()
    print('Exceções',errors)
 finally:server.shutdown()
