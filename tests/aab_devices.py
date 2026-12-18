"""Verificação local da divisão e seleção de APKs. Não instala os pacotes de prova."""
from hashlib import sha256
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile
import subprocess, os, sys, json, secrets

def run(*args):
    result = subprocess.run([str(x) for x in args], text=True, capture_output=True)
    if result.returncode:
        raise RuntimeError((result.stdout + result.stderr)[-1600:])
    return result.stdout

def inspect(bundle, location):
    tools = Path(os.getenv('LA_BUILD_TOOLS', str(ROOT / 'buildtools/build-tools')))
    tool = Path(os.getenv('LA_BUNDLETOOL', str(ROOT / 'buildtools/dl/bundletool-all-1.18.3.jar')))
    profiles = [
        (26, ['armeabi-v7a'], 240),
        (30, ['arm64-v8a','armeabi-v7a'], 320),
        (35, ['x86_64','x86'], 160),
        (36, ['arm64-v8a'], 480),
    ]
    result = {
        'metodo':'Seleção de arquivos no bundletool. Ensaios com perfis de aparelhos, sem instalação. APKs intermediários com certificado descartável.',
        'arquivo':bundle.name, 'sha256':sha256(bundle.read_bytes()).hexdigest(),
        'bundletool':run('java','-jar',tool,'version').strip(), 'testes':[],
    }
    with ZipFile(bundle) as z:
        assets = {p[5:]:sha256(z.read(p)).digest() for p in z.namelist() if p.startswith('base/assets/') and not p.endswith('/')}
        assert 'assets/web/index.html' in assets
    with TemporaryDirectory(prefix='la-apks-') as t:
        tmp=Path(t)
        key=tmp/'probe.p12'; pwd=tmp/'password'; sets=tmp/'probe.apks'
        pwd.write_text(secrets.token_hex(32)+'\n')
        run('keytool','-genkeypair','-alias','probe','-keyalg','RSA','-keysize','2048','-validity','5','-keystore',key,'-storetype','PKCS12','-storepass:file',pwd,'-dname','CN=Temporary APK selection probe')
        run('java','-jar',tool,'build-apks',f'--bundle={bundle}',f'--output={sets}',f'--ks={key}','--ks-key-alias=probe',f'--ks-pass=file:{pwd}')
        for sdk,abis,density in profiles:
            spec={'supportedAbis':abis,'supportedLocales':['pt-BR'],'screenDensity':density,'sdkVersion':sdk}
            desc=tmp/f'{sdk}.json'; desc.write_text(json.dumps(spec))
            out=tmp/f'api-{sdk}'
            run('java','-jar',tool,'extract-apks',f'--apks={sets}',f'--device-spec={desc}',f'--output-dir={out}')
            apks=sorted(out.glob('*.apk'))
            assert apks, sdk
            combined={}; dex=False
            for apk in apks:
                run(tools/'apksigner','verify','--min-sdk-version',sdk,'--max-sdk-version',sdk,apk)
                with ZipFile(apk) as z:
                    assert z.testzip() is None
                    combined.update({p:sha256(z.read(p)).digest() for p in z.namelist() if p.startswith('assets/') and not p.endswith('/')})
                    dex |= 'classes.dex' in z.namelist()
            assert combined == assets and dex, sdk
            result['testes'].append({'perfil':spec, 'pacotes':[p.name for p in apks], 'ativos_identicos':len(combined),'dex':dex,'assinaturas_teste_verificadas':True})
    location.write_text(json.dumps(result,indent=2,ensure_ascii=False)+'\n')
    print(result['sha256'], 'perfis',len(result['testes']), 'ativos',len(assets))

if __name__=='__main__':
    ROOT=Path(__file__).resolve().parent.parent
    inspect(Path(sys.argv[1]).resolve(),Path(sys.argv[2]))
