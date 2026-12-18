import re,base64,hashlib
import http.server,functools,threading,pathlib,os,sys,json,io
from playwright.sync_api import sync_playwright
project = pathlib.Path(__file__).resolve().parents[1]
if not (project/'web').exists(): project=pathlib.Path.cwd().resolve().parent
root=project/'web'
java=(project/'android/app/src/main/java/br/com/lattesassist/app/ShellClient.java').read_text()
csp=''.join(re.findall('"([^"]+)"',java[java.index('String CSP ='):java.index('private final MainActivity')]))
assert 'script-src' in csp
def check(name,passed):
 results['verificacoes'].append(dict(caso=name,passou=bool(passed)))
 assert passed,name
results={'modo':'Sessão local simulada, política de conteúdo do aplicativo, OCR local em JPEG sintético, sem câmera física ou conta real.','verificacoes':[]}
class Handler(http.server.SimpleHTTPRequestHandler):
 def end_headers(self):
  self.send_header('Content-Security-Policy',csp);super().end_headers()
 def translate_path(self,path):
  full=pathlib.Path(super().translate_path(path))
  temp=root.parent/'offline/web'/full.relative_to(root)
  return str(temp if temp.is_file() else full)
 def log_message(self,*a):pass
httpd=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=str(root)))
httpd.request_queue_size=100
threading.Thread(target=httpd.serve_forever,daemon=True).start()
base='http://127.0.0.1:%d/'%httpd.server_port
mock="""window.supabase={createClient:()=>{
 const session={user:{id:'demo',email:'demo@example.invalid'}};
 return {auth:{getSession:async()=>({data:{session:null}}),onAuthStateChange(){},signInWithPassword:async()=>({data:{session}}),signOut:async()=>({error:null})},from(table){return {select(){return this},eq(){return this},delete(){return this},data:[],maybeSingle(){return {data:null}},upsert(x){return {}}}}};
}};"""
def run():
 with sync_playwright() as pw:
  browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
  results['chromium']=browser.version
  c=browser.new_context(viewport={'width':360,'height':640},has_touch=True,is_mobile=True,device_scale_factor=3,service_workers='block',locale='pt-BR')
  def route(r):
    if not r.request.url.startswith(base):return r.abort()
    r.continue_()
  c.route('**/*',route);c.add_init_script(mock)
  p=c.new_page();p.set_default_timeout(8000);errs=[]
  def err(e):print('ERROR',str(e)[:180]);errs.append(str(e))
  p.on('pageerror',err);p.on('dialog',lambda d: [print('dialog',d.message),d.accept()]);p.on('console',lambda o:print(o.text[:200]) if o.type=='error' else None)
  p.goto(base);ev=p.evaluate
  def wait(js,timeout=12000):
   for _ in range(timeout//80):
    if ev(js): return
    p.wait_for_timeout(80)
   raise RuntimeError(js)
  wait("document.documentElement.dataset.loaded=='2.0.0'&&authReady")
  check('Links de privacidade e exclusão na entrada',p.locator('#authGate .laLegal a').count()==2)
  p.tap('#laReveal')
  check('Mostrar senha',p.locator('#authGatePassword').get_attribute('type')=='text')
  p.tap('#laReveal')
  check('Ocultar senha',p.locator('#authGatePassword').get_attribute('type')=='password')
  p.fill('#authGateEmail','demo@example.invalid');p.fill('#authGatePassword','local123');p.tap('#authGateLogin');wait("document.querySelector('#authGate').hidden")
  p.tap('[data-destination=documents]')
  jpeg=ev('''()=>{const c=document.createElement('canvas');c.width=1250;c.height=350;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,1250,350);x.fillStyle='black';x.font='bold 48px Arial';x.fillText('CERTIFICADO DE PARTICIPAÇÃO',50,88);x.font='38px Arial';x.fillText('Universidade de Demonstração',50,158);x.fillText('Congresso de literatura brasileira, 12 de agosto de 2026',50,240);return c.toDataURL('image/jpeg',.96).split(',')[1]}''')
  with p.expect_file_chooser() as choice:p.tap('.laCamera')
  input=choice.value
  check('Seletor de captura traseira',input.element.get_attribute('capture')=='environment' and input.element.get_attribute('accept')=='image/*')
  original=base64.b64decode(jpeg)
  input.set_files(dict(name='comprovante.jpg',mimeType='image/jpeg',buffer=original))
  wait('!document.getElementById("laCapture").disabled',timeout=40000)
  check("Um único comprovante",ev("state.documents.length===1"))
  got=ev('[state.documents[0].text,state.documents[0].extraction.method,state.documents[0].sha256]')
  results["ocr"]=got
  check('Integridade SHA-256 do JPEG',got[2]==hashlib.sha256(original).hexdigest())
  check('Reconhecimento em português','literatura brasileira' in got[0] and got[1]=='OCR imagem')
  p.set_input_files('#laCapture',dict(name='repetido.jpg',mimeType='image/jpeg',buffer=original));wait('!document.getElementById("laCapture").disabled')
  check('Deduplicação de imagens',ev('state.documents.length===1 && state.runtime.batchDuplicates===1'))
  p.tap('[data-destination=dashboard]');p.tap('#demoBtn');wait('state.cv!==null')
  for width,height in [(320,568),(360,640),(390,844),(844,390),(563,588),(761,1024),(980,800),(981,800),(1280,720)]:
    p.set_viewport_size({'width':width,'height':height});p.wait_for_timeout(40)
    data=ev('''()=>[...document.querySelectorAll('.nav button[data-panel]')].map(b=>{b.click();return [b.dataset.panel,document.documentElement.scrollWidth<=window.innerWidth+1,document.querySelector('.panel.active')?.id===b.dataset.panel]})''')
    check(f'{width} × {height} · {len(data)} painéis ativáveis sem excesso de largura',len(data)>=16 and all(i[1] and i[2] for i in data))
    if width<=980:
      p.tap('[data-destination=menu]');p.tap('.nav button[data-panel=timeline]')
      check(f'{width} × {height} · navegação por toque',ev("document.querySelector('.panel.active').id==='timeline'"))
      p.tap('[data-destination=dashboard]');p.tap('#laAccount')
      check(f'{width} × {height} · conta',ev("document.querySelector('.panel.active').id==='sources'"))
      p.tap('#laDevice')
      check(f'{width} × {height} · sincronização',ev("document.querySelector('.panel.active').id==='sources' && !!document.getElementById('deviceSyncCard')"))
      p.evaluate('window.laNavigateBack()')
      check(f'{width} × {height} · retorno',ev("document.querySelector('.panel.active').id==='dashboard'"))
  check('Nenhuma exceção JavaScript',not errs)
  browser.close()
if __name__=='__main__':
 try:run()
 finally:
  httpd.shutdown()
  pathlib.Path(__file__).with_suffix('.json').write_text(json.dumps(results,indent=2,ensure_ascii=False))
  print(len(results['verificacoes']),sum(x['passou'] for x in results['verificacoes']))
