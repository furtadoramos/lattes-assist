"""Synthetic OCR/PDF smoke test of the Android overlay. Every request intercepted."""
import io, json, mimetypes, os, pathlib, sys
from urllib.parse import urlsplit
from PIL import Image, ImageDraw, ImageFont
from reportlab.pdfgen import canvas
from reportlab.lib.utils import ImageReader
from playwright.sync_api import sync_playwright
BASE = pathlib.Path(__file__).resolve().parent
WEB = pathlib.Path(os.environ.get('OFFLINE_ROOT',str(BASE / 'web'))).resolve()
ORIGIN = 'https://appassets.androidplatform.net'
CSP = "default-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' blob:; worker-src 'self' blob:; style-src 'self' 'unsafe-inline'; font-src 'self' data: blob:; img-src 'self' data: blob:; manifest-src 'self'; connect-src 'self' blob: data: https://pxdrxyrbjfdrdjzjttif.supabase.co https://api.crossref.org https://api.datacite.org https://api.openalex.org https://pub.orcid.org"
HTML = """<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><body>
<input id="upload" type="file"><script>
const state={runtime:{}, settings:{ocrLang:'por'}};
function updateDocProgress(){}
function clean(v){return (v||'').toString().trim()}
</script><script src="app-12.js"></script></body></html>"""
events = dict(files=[],blocked=[],failed=[],errors=[],console=[],results={})
def serve(route):
    req = route.request
    if not req.url.startswith(ORIGIN+'/web/'):
        events['blocked'].append(req.url)
        return route.abort()
    name = urlsplit(req.url).path[5:]
    p = WEB / name
    events['files'].append(name)
    if name == 'index.html':
        body,kind=HTML,'text/html; charset=UTF-8'
    elif p.resolve().is_relative_to(WEB) and p.is_file():
        kind = {'.js':'application/javascript','.mjs':'application/javascript','.wasm':'application/wasm'}.get(p.suffix,mimetypes.guess_type(name)[0] or 'application/octet-stream')
        body = p.read_bytes()
    else:
        events['failed'].append(name)
        return route.abort()
    route.fulfill(status=200,content_type=kind,headers={'Content-Security-Policy':CSP,'X-Content-Type-Options':'nosniff'},body=body)

lines=['CERTIFICADO DE PARTICIPAÇÃO','Seminário de Literatura Brasileira','Atividade de extensão em 2026']
img=Image.new('RGB',(1410,510),'white');draw=ImageDraw.Draw(img)
for i,line in enumerate(lines):
    draw.text((80,90+i*102),line,fill='black',font=ImageFont.truetype(os.getenv('OCR_FONT','DejaVuSans.ttf'),57))
out=io.BytesIO();img.save(out,'PNG');image=out.getvalue()
def pdf(scan):
    b=io.BytesIO();page=canvas.Canvas(b,pagesize=(705,255))
    if scan:
        page.drawImage(ImageReader(io.BytesIO(image)),0,0,705,255)
    else:
        page.setFont('Helvetica',21)
        for idx,line in enumerate(lines):
            page.drawString(40,200-idx*42,line)
    page.showPage();page.save();return b.getvalue()
samples=[('certificado.pdf','application/pdf',pdf(False),0),('foto.png','image/png',image,1),('digitalizado.pdf','application/pdf',pdf(True),1)]
try:
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
        events['chromium']=browser.version
        ctx=browser.new_context(**pw.devices['Pixel 7'],service_workers='block',locale='pt-BR')
        ctx.route('**/*',serve)
        p=ctx.new_page()
        p.on('pageerror',lambda e:events['errors'].append(str(e)))
        p.on('console',lambda m:events['console'].append([m.type,m.text[:220]]) if m.type in {'error','warning'} else None)
        p.goto(ORIGIN+'/web/index.html')
        for filename,mime,data,nocr in samples:
            p.set_input_files('#upload',{'name':filename,'mimeType':mime,'buffer':data})
            value=p.evaluate("""()=>Promise.race([extractFile(document.querySelector('#upload').files[0]),new Promise((_,reject)=>setTimeout(()=>reject(new Error('Tempo esgotado')),30000))])""")
            events['results'][filename]=value
            print(filename,value)
            assert value['ocrPages']==nocr
            assert all(m in value['text'].lower() for m in ['certificado','literatura','2026'])
        assert not (events['errors'] or events['blocked'] or events['failed']),events
        assert any(name.endswith('por.traineddata') for name in events['files'])
        assert any(name.endswith('pdf.worker.min.mjs') for name in events['files'])
        browser.close()
        events['ok']=True
finally:
    (BASE/'results.json').write_text(json.dumps(events,ensure_ascii=False,indent=2)+'\n')
    print('Requests',len(events['files']),'blocked',events['blocked'],'failed',events['failed'],'ok',events.get('ok',False))
    print(events['errors'],events['console'])
