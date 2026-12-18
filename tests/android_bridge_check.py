"""Local protocol checks for the Android download bridge. No credentials, network or real device."""
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
bridge = (root / 'android/app/src/main/assets/native/downloads.js').read_text(encoding='utf-8')
bridge = bridge.replace('__LA_CHANNEL__', 'local-test')
functions = [line for asset in (root/'web').glob('app-*.js')
             for line in asset.read_text(encoding='utf-8').splitlines()
             if line.startswith(('function download(name,', 'function downloadBackup('))]
assert len(functions) == 2
rows = []
def verify(title, condition):
    rows.append(dict(caso=title, passou=condition))
    assert condition, title

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    page = browser.new_page(service_workers="block")
    page.set_default_timeout(7000)
    errors = []
    native = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('download', lambda f: native.append(f.suggested_filename))
    page.route('**/*', lambda route: route.fulfill(content_type='text/html', body='<body>Teste</body>'))
    page.goto('https://example.invalid/index.html')
    verify('A ponte rejeita páginas de origem diferente', page.evaluate(bridge) is False)
    page.goto('https://appassets.androidplatform.net/web/index.html')
    verify('A ponte aceita a origem incorporada', page.evaluate(bridge) is True)
    page.add_script_tag(content='\n'.join(functions))
    page.evaluate("""() => {
      window.state={documents:[{name:'original.png',id:'1'}]};
      window.dbGetBlob=async()=>new Blob(['conteúdo']);
      window.openOriginal=()=>{throw Error('não interceptou')};
      document.documentElement.dataset.loaded='teste';
      window.files=[]; window.issues=[]; window.chunkCount=0;
      const channel=new MessageChannel();
      window.postMessage('local-test',location.origin,[channel.port1]);
      const m=channel.port2; let job;
      m.onmessage=({data})=>{
        if (data[0]==='B'){
          if (job) issues.push('transfers overlapped');
          job=JSON.parse(data.slice(1));job.bytes=[];
          if(job.name==='cancel.txt'){m.postMessage('cancel');job=null;return}
        }else if(data[0]==='C'){
          if(data.length>65537) issues.push('chunk too large');
          const bytes=atob(data.slice(1));
          for(let i=0;i<bytes.length;i++) job.bytes.push(bytes.charCodeAt(i));
          chunkCount++;
        }else if(data==='F'){
          if(job.bytes.length!==job.size) issues.push('wrong file size');
          files.push({name:job.name,size:job.size,text:new TextDecoder().decode(Uint8Array.from(job.bytes))});
          job=null;m.postMessage('saved');return;
        }else{issues.push('invalid frame');return}
        m.postMessage('next')
      };
    }""")
    page.evaluate("""() => {
      download('currículo.xml','<nome>João</nome>','application/xml');
      downloadBackup('backup.json',{x:'ç'});
      download('vazio.txt','');
      const anchor=document.createElement('a');
      anchor.href=URL.createObjectURL(new Blob(['x'.repeat(98304)+'fim']));
      anchor.download='grande.txt';anchor.click();URL.revokeObjectURL(anchor.href);
      openOriginal('1');
    }""")
    page.wait_for_function('files.length===5')
    verify('XML preserva acentos', page.evaluate("files[0].text==='<nome>João</nome>'"))
    verify('Backup conserva JSON', page.evaluate("JSON.parse(files[1].text).x==='ç'"))
    verify('Exportação vazia', page.evaluate('files[2].size===0'))
    verify('Transferência em múltiplos blocos após revogação do URL',
           page.evaluate("files[3].text==='x'.repeat(98304)+'fim' && chunkCount===6"))
    verify('Arquivo original sai pelo seletor', page.evaluate("files[4].text==='conteúdo'&&files[4].name==='original.png'"))
    page.evaluate("""() => {
      const a=document.createElement('a');a.download='manual.txt';a.href='data:text/plain,Exemplo';
      document.body.appendChild(a);a.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}));
    }""")
    page.wait_for_function('files.length===6')
    verify('Clique manual em endereço de dados',page.evaluate("files[5].text==='Exemplo'"))
    page.evaluate("download('cancel.txt','a'); download('dependente.txt','b')")
    page.wait_for_timeout(300)
    page.evaluate("download('novo.txt','c')")
    page.wait_for_function('files.length===7')
    verify('Cancelar interrompe o lote e permite nova exportação',page.evaluate("files[6].name==='novo.txt'"))
    verify('Sem duplicação, sobreposição ou erros JS', not errors and not native and not page.evaluate('issues'))
    print(json.dumps({'ambiente':'Chromium local e porta de mensagens simulada, sem Android',
                      'navegador':browser.version, 'casos':rows}, ensure_ascii=False, indent=2))
    browser.close()
