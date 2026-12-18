#!/usr/bin/env bash
# Linux x86_64. Os downloads são da distribuição oficial Google/Android.
# Conheça os termos da licença do Android SDK em https://developer.android.com/studio/terms.
set -euo pipefail
[[ "$(uname -s)" == Linux && "$(uname -m)" == x86_64 ]] || { echo 'Este roteiro exige Linux x86_64.' >&2; exit 1; }
for tool in java keytool unzip zip curl sha256sum python3; do command -v "$tool" > /dev/null || { echo "Falta $tool" >&2; exit 1; }; done
java -m jdk.compiler/com.sun.tools.javac.Main -version
java -m jdk.jartool/sun.security.tools.jarsigner.Main -help > /dev/null
cd "$(dirname "${BASH_SOURCE[0]}")"
mkdir -p dl
fetch(){
  local url="$1" sha="$2" dest="dl/${1##*/}"
  if [[ ! -f "$dest" ]]; then
    curl -fLsS --retry 2 --proto '=https' --proto-redir '=https' -o "$dest.part" "$url"
    echo "$sha  $dest.part" | sha256sum -c -
    mv "$dest.part" "$dest"
  fi
  echo "$sha  $dest" | sha256sum -c -
}
fetch 'https://dl.google.com/android/repository/build-tools_r36_linux.zip' 5d9ac77fb6ff43d9da518a337b4fcf8f9097113df531d99ccefe80ef7ce8250b
fetch 'https://dl.google.com/android/repository/platform-36_r02.zip' 37607369a28c5b640b3a7998868d45898ebcb777565a0e85f9acf36f29631d2e
fetch 'https://github.com/google/bundletool/releases/download/1.18.3/bundletool-all-1.18.3.jar' a099cfa1543f55593bc2ed16a70a7c67fe54b1747bb7301f37fdfd6d91028e29
if [[ ! -d build-tools ]]; then
  unzip -qq dl/build-tools_r36_linux.zip
  mv android-16 build-tools
fi
unzip -qo dl/platform-36_r02.zip android-36/android.jar
build-tools/aapt2 version
build-tools/d8 --version
java -jar dl/bundletool-all-1.18.3.jar version
