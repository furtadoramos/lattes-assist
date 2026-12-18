#!/usr/bin/env python3
"""Prepare a deterministic Android overlay on top of the current web build."""
import argparse
from concurrent.futures import ThreadPoolExecutor
import hashlib
import json
from pathlib import Path
import shutil
import tarfile
import tempfile
import time
import urllib.request

ROOT = Path(__file__).resolve().parent
SOURCES = json.loads((ROOT / 'sources.json').read_text())
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--cache', type=Path, default=ROOT / '.cache')
parser.add_argument('--source', type=Path, default=ROOT.parent / 'web' / 'app-12.js')
parser.add_argument('--output', type=Path, default=ROOT / 'web')
parser.add_argument('--offline', action='store_true', help='Only use already verified local archives')
args = parser.parse_args()
args.cache.mkdir(parents=True, exist_ok=True)

def fetch(key):
    src = SOURCES[key]
    path = args.cache / key
    if path.is_file() and hashlib.sha256(path.read_bytes()).hexdigest() == src['sha256']:
        return
    if args.offline:
        raise SystemExit(f'Missing approved {path}')
    for attempt in range(3):
        try:
            with urllib.request.urlopen(src['url'], timeout=55) as res:
                data = res.read()
            if hashlib.sha256(data).hexdigest() != src['sha256']:
                raise ValueError(f"SHA-256 does not match {key}")
            path.write_bytes(data)
            return
        except OSError:
            if attempt == 2:
                raise
            time.sleep(2 + attempt)

with ThreadPoolExecutor(max_workers=5) as pool:
    list(pool.map(fetch, SOURCES))

def unpack(root):
    notices = root / 'licenses'
    notices.mkdir(parents=True)
    for key, src in SOURCES.items():
        print('Verificado', key)
        if not key.endswith('.tgz'):
            continue
        name = key[:-4]
        with tarfile.open(args.cache / key, 'r:gz') as archive:
            for info in archive.getmembers():
                if not info.isfile() or not info.name.startswith('package/'):
                    continue
                rel = info.name[8:]
                if '..' in Path(rel).parts or Path(rel).is_absolute():
                    raise ValueError(rel)
                target = None
                if rel in ('LICENSE', 'LICENSE.md'):
                    target = notices / (name + '.txt')
                elif name == 'pdfjs-dist':
                    if rel in ('legacy/build/pdf.min.mjs', 'legacy/build/pdf.worker.min.mjs'):
                        target = root / Path(rel).name
                    elif rel.startswith(('cmaps/', 'standard_fonts/', 'iccs/', 'wasm/')):
                        if 'quickjs' not in rel:
                            target = root / rel
                elif name == 'tesseract.js':
                    if rel in ('dist/tesseract.min.js', 'dist/worker.min.js') or rel.endswith('.LICENSE.txt'):
                        target = root / Path(rel).name
                elif name == 'tesseract.js-core':
                    if rel in ('tesseract-core-lstm.wasm.js', 'tesseract-core-simd-lstm.wasm.js', 'tesseract-core-relaxedsimd-lstm.wasm.js'):
                        target = root / rel
                if target:
                    target.parent.mkdir(parents=True,exist_ok=True)
                    target.write_bytes(archive.extractfile(info).read())
    shutil.copyfile(args.cache / 'por-official', root / 'por.traineddata')
    shutil.copyfile(args.cache / 'license-por', notices / 'tessdata_fast.txt')
    shutil.copyfile(ROOT / 'sources.json', notices / 'sources.json')
    shutil.copyfile(ROOT / 'NOTICE.txt', root / 'NOTICE.txt')
    for required in ['por.traineddata', 'pdf.min.mjs', 'pdf.worker.min.mjs', 'tesseract.min.js', 'worker.min.js', 'tesseract-core-lstm.wasm.js', 'tesseract-core-simd-lstm.wasm.js', 'tesseract-core-relaxedsimd-lstm.wasm.js']:
        if not (root / required).is_file():
            raise RuntimeError(required)

def overlay():
    app = args.source.read_text(encoding='utf-8')
    def replace(a,b):
        nonlocal app
        if app.count(a)!=1:
            raise ValueError('Unexpected app-12.js. Review this patch before building: ' + a)
        app = app.replace(a,b)
    replace("'https://cdn.jsdelivr.net/npm/tesseract.js@7/dist/tesseract.min.js'", "laDocumentAsset('tesseract.min.js')")
    replace("T.createWorker(state.settings.ocrLang||'por',undefined,{logger:", """T.createWorker('por',T.OEM.LSTM_ONLY,{
  workerPath:laDocumentAsset('worker.min.js'),workerBlobURL:false,
  corePath:laDocumentAsset(''),langPath:laDocumentAsset(''),gzip:false,cacheMethod:'none',
  logger:""")
    replace("const v='6.2.108';const lib=await import(`https://cdn.jsdelivr.net/npm/pdfjs-dist@${v}/build/pdf.mjs`);lib.GlobalWorkerOptions.workerSrc=`https://cdn.jsdelivr.net/npm/pdfjs-dist@${v}/build/pdf.worker.mjs`;", """const lib=await import(laDocumentAsset('pdf.min.mjs'));lib.GlobalWorkerOptions.workerSrc=laDocumentAsset('pdf.worker.min.mjs');""")
    replace('const pdf=await pdfjs.getDocument({data}).promise;', """const task=pdfjs.getDocument({data,cMapUrl:laDocumentAsset('cmaps/'),cMapPacked:true,standardFontDataUrl:laDocumentAsset('standard_fonts/'),wasmUrl:laDocumentAsset('wasm/'),iccUrl:laDocumentAsset('iccs/'),isEvalSupported:false,enableScripting:false});""")
    replace('const pieces=[],low=[];', 'try{const pdf=await task.promise;const pieces=[],low=[];')
    replace("revise o documento.':''}}", "revise o documento.':''}}finally{await task.destroy()}}")
    if 'https://' in app:
        raise ValueError('Unexpected remote URL in Android document reader')
    return """// Android. PDF, OCR e o modelo de português são parte do aplicativo.
function laDocumentAsset(path){return new URL('./vendor/ocr/'+path,location.href).href}
""" + app

code = overlay()
if args.source.resolve() == (args.output / 'app-12.js').resolve():
    raise SystemExit('The overlay must not replace web/app-12.js in place.')
target = args.output / 'vendor' / 'ocr'
target.parent.mkdir(parents=True,exist_ok=True)
with tempfile.TemporaryDirectory(dir=target.parent) as stage:
    unpack(Path(stage) / 'ocr')
    if target.exists():
        shutil.rmtree(target)
    shutil.move(str(Path(stage) / 'ocr'), target)
(args.output / 'app-12.js').write_text(code,encoding='utf-8')
count = sum(p.is_file() for p in target.rglob('*'))
print(f'{count} assets in {target}')
