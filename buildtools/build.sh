#!/usr/bin/env bash
# Linux x86_64. Java 21. Android SDK 36. Build-Tools 36.0.0. bundletool 1.18.3.
# Usage: LA_KEYSTORE=... LA_PASS_FILE=... LA_KEY_ALIAS=upload ./build.sh android/app/src/main dist
set -euo pipefail
umask 077
die(){ printf '%s\n' "$*" >&2; exit 1; }
[[ $# == 2 ]] || die "Uso: $0 android/app/src/main saida"
: "${LA_KEYSTORE:?Arquivo PKCS12/JKS de assinatura ausente}"
: "${LA_PASS_FILE:?Arquivo de senha da chave ausente}"
LA_KEY_ALIAS="${LA_KEY_ALIAS:-upload}"
KEY="$(realpath "$LA_KEYSTORE")"
PASS="$(realpath "$LA_PASS_FILE")"
[[ -r "$KEY" && -s "$PASS" ]] || die 'Arquivo de assinatura ou senha inválido'
BASE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BT="${LA_BUILD_TOOLS:-$BASE/build-tools}"
JAR="${LA_ANDROID_JAR:-$BASE/android-36/android.jar}"
BUNDLE="${LA_BUNDLETOOL:-$BASE/dl/bundletool-all-1.18.3.jar}"
PACKAGE="${LA_PACKAGE:-br.com.lattesassist.app}"
VC="${LA_VERSION_CODE:-1}"
VN="${LA_VERSION_NAME:-2.0.0}"
[[ "$VC" =~ ^[1-9][0-9]*$ && "$VN" =~ ^[a-zA-Z0-9._-]+$ ]] || die 'Versão inválida'
SRC="$(realpath "$1")"
mkdir -p "$2"
OUT="$(realpath "$2")"
[[ -f "$SRC/AndroidManifest.xml" && -d "$SRC/res" && -d "$SRC/java" && -f "$SRC/assets/web/index.html" ]] || die 'Fontes, manifesto ou página inicial ausentes'
for p in "$SRC"/*; do case "$KEY" in "$p"|"$p"/*) die 'Retire a chave do diretório do aplicativo';; esac; case "$PASS" in "$p"|"$p"/*) die 'Retire a senha do diretório do aplicativo';; esac; done
[[ -z "$(find "$SRC/assets" \( -type l -o -iname '*.jks' -o -iname '*.keystore' -o -iname '*.p12' -o -name '.env' -o -iname '*.pem' -o -name '*.key' \) -print -quit)" ]] || die 'Ativo privado ou vínculo simbólico detectado no diretório do aplicativo'
for f in "$BT"/{aapt2,d8,zipalign,apksigner} "$JAR" "$BUNDLE"; do [[ -r "$f" ]] || die "Falta $f"; done
T="$(mktemp -d)"
trap 'e=$?; if [[ $e != 0 && -f "$LOG" ]]; then tail -32 "$LOG" >&2; fi; rm -rf "$T"' EXIT
PREFIX="LattesAssist-$VN"
LOG="$T/${PREFIX}-validacao.txt"
mkdir -p "$T"/{generated,classes,dex,base}
cd "$T"
python3 - "$SRC/AndroidManifest.xml" "$PACKAGE" "$VC" "$VN" <<'PY'
from xml.etree import ElementTree as ET
from pathlib import Path
import sys,re
src,package,version_code,version_name=sys.argv[1:]
a='{http://schemas.android.com/apk/res/android}'
s=Path(src).read_text()
root=ET.fromstring(s)
if root.get('package',package)!=package:raise ValueError('Pacote diferente do informado')
if not root.get('package'):s=re.sub(r'<manifest\b','<manifest package="'+package+'"',s,count=1)
if root.find('application').get(a+'debuggable')=='true':raise ValueError('Versão de depuração proibida')
if root.get(a+'versionCode',version_code)!=version_code or root.get(a+'versionName',version_name)!=version_name:raise ValueError('Revisar versionCode e versionName')
sdk=root.find('uses-sdk')
if sdk is not None and (sdk.get(a+'targetSdkVersion','36')!='36' or sdk.get(a+'minSdkVersion','26')!='26'):raise ValueError('Espera-se minSDK 26 e targetSDK 36')
Path('AndroidManifest.xml').write_text(s)
PY
ARGS=(--manifest AndroidManifest.xml -I "$JAR" -A "$SRC/assets" --version-code "$VC" --version-name "$VN" --min-sdk-version 26 --target-sdk-version 36 --auto-add-overlay)
printf '\nRecursos Android e código Java\n'
"$BT/aapt2" compile --dir "$SRC/res" -o compiled.zip
"$BT/aapt2" link "${ARGS[@]}" --proto-format --java generated -o base.zip compiled.zip
"$BT/aapt2" link "${ARGS[@]}" -o unsigned.apk compiled.zip
mapfile -d '' -t java_sources < <(find "$SRC/java" generated -name '*.java' -print0)
java -m jdk.compiler/com.sun.tools.javac.Main -source 8 -target 8 -Xlint:-options -encoding UTF-8 -g:none -bootclasspath "$JAR:$BT/core-lambda-stubs.jar" -d classes "${java_sources[@]}"
(cd classes && zip -q -r ../classes.jar .)
"$BT/d8" --min-api 26 --release --lib "$JAR" --output dex classes.jar
[[ -s dex/classes.dex ]] || die 'DEX ausente'
printf '\nAndroid App Bundle\n'
unzip -qq base.zip -d base
mkdir -p base/manifest
mv base/AndroidManifest.xml base/manifest/
cp -r dex base/
(cd base && zip -q -r ../module.zip .)
java -jar "$BUNDLE" build-bundle --modules=module.zip --output=unsigned.aab
java -m jdk.jartool/sun.security.tools.jarsigner.Main -keystore "$KEY" -storepass:file "$PASS" -keypass:file "$PASS" -digestalg SHA-256 -signedjar "$PREFIX.aab" unsigned.aab "$LA_KEY_ALIAS"
printf '\nAPK instalável\n'
zip -q -j unsigned.apk dex/*.dex
"$BT/zipalign" -P 16 -f 4 unsigned.apk aligned.apk
"$BT/apksigner" sign --ks "$KEY" --ks-key-alias "$LA_KEY_ALIAS" --ks-pass "file:$PASS" --v4-signing-enabled false --out "$PREFIX.apk" aligned.apk
run_verify(){
    printf 'Pacote %s  versão %s (%s)\n' "$PACKAGE" "$VN" "$VC"
    java -jar "$BUNDLE" version
    "$BT/aapt2" version
    "$BT/d8" --version
    printf '\nValidação do AAB\n'
    java -jar "$BUNDLE" validate --bundle="$PREFIX.aab"
    java -jar "$BUNDLE" dump manifest --bundle="$PREFIX.aab" --module=base > manifest-bundle.xml
    cat manifest-bundle.xml
    java -Duser.language=en -m jdk.jartool/sun.security.tools.jarsigner.Main -verify "$PREFIX.aab" | tee jarsigner.log
    grep -Fq 'jar verified.' jarsigner.log
    aab_cert=$(keytool -J-Duser.language=en -printcert -jarfile "$PREFIX.aab" | awk '/SHA256:/ {gsub(/::?/,"",$2);print tolower($2);exit}')
    [[ $aab_cert =~ ^[a-f0-9]{64}$ ]] || return 1
    printf 'Certificado AAB SHA256 %s\n' "$aab_cert"
    printf '\nValidação do APK\n'
    "$BT/zipalign" -c -P 16 4 "$PREFIX.apk"
    "$BT/apksigner" verify --verbose --print-certs "$PREFIX.apk"
    "$BT/aapt2" dump badging "$PREFIX.apk"
    printf '\nGeração de APK universal do AAB\n'
    java -jar "$BUNDLE" build-apks --bundle="$PREFIX.aab" --output=derived.apks --mode=universal --ks="$KEY" --ks-key-alias="$LA_KEY_ALIAS" --ks-pass="file:$PASS"
    unzip -q derived.apks universal.apk
    "$BT/apksigner" verify --verbose --print-certs universal.apk
    for apk in "$PREFIX.apk" universal.apk; do
      badging="$("$BT/aapt2" dump badging "$apk")"
      "$BT/apksigner" verify --print-certs "$apk" | grep -F "Signer #1 certificate SHA-256 digest: $aab_cert" >/dev/null
      grep -Fq "package: name='$PACKAGE' versionCode='$VC' versionName='$VN'" <<<"$badging"
      grep -Fq "minSdkVersion:'26'" <<<"$badging"
      grep -Fq "targetSdkVersion:'36'" <<<"$badging"
      grep -Fq "launchable-activity:" <<<"$badging"
      ! grep -q 'application-debuggable' <<<"$badging" || return 1
    done
    python3 - "$SRC/assets" "$PREFIX" <<'PY'
import zipfile,pathlib,sys,hashlib
root=pathlib.Path(sys.argv[1]);name=sys.argv[2]
items={p.relative_to(root).as_posix():p.read_bytes() for p in root.rglob('*') if p.is_file() and not any(c.startswith('.') for c in p.relative_to(root).parts)}
for fn,prefix,dex in [(name+'.apk','assets/','classes.dex'),(name+'.aab','base/assets/','base/dex/classes.dex'),('universal.apk','assets/','classes.dex')]:
    with zipfile.ZipFile(fn) as z:
        if z.testzip() or not z.read(dex).startswith(b'dex'):raise ValueError('Erro em '+fn)
        for k,b in items.items():
            if z.read(prefix+k)!=b:raise ValueError('Divergência em '+k)
        print(f'{fn}  {len(items)} ativos conferidos  DEX e CRC válidos')
PY
    sha256sum "$PREFIX.apk" "$PREFIX.aab"
}
run_verify | tee "$LOG" > /dev/null
for e in apk aab; do install -m 0644 "$PREFIX.$e" "$OUT/$PREFIX.$e"; done
install -m 0644 "$LOG" "$OUT/$PREFIX-validacao.txt"
tail -5 "$LOG"
echo "Pacotes em $OUT"
