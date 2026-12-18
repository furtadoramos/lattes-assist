# Lattes Assist para Android 2.0.0

Aplicativo híbrido para Android 8.0 (API 26) e versões posteriores, destino API 36 e identificador br.com.lattesassist.app. A atividade Android incorpora localmente a interface web da mesma revisão e os leitores de PDF e OCR em português. A versão web permanece na raiz deste projeto. A entrada por e-mail, as consultas bibliográficas e a transferência de dados exigem internet.

A pasta android/app/src/main contém a atividade, os seletores de arquivos e a captura por câmera, a identificação da origem local, a ponte de exportação, os recursos e o manifesto. O aplicativo solicita somente INTERNET no manifesto. O seletor do sistema deixa o usuário escolher os arquivos e o local dos downloads. O limite da ponte de exportação é 128 MiB por arquivo. Para o OCR de PDF há um limite de 20 páginas selecionadas por arquivo.

## Compilação

Em um checkout limpo deste ramo, use Linux x86_64 com JDK 21, Python 3, Bash, curl, zip e unzip. Revise os [termos do Android SDK](https://developer.android.com/studio/terms) antes de instalar as ferramentas. Os pacotes conhecidos têm resumos SHA-256 registrados para conferência.

1. Execute `bash buildtools/prepare.sh` para instalar as ferramentas locais.
2. Execute `bash buildtools/prepare-assets.sh` para montar os recursos web e os leitores locais. A pasta web é preparada a partir da raiz. Use um checkout limpo sempre que mudar a versão.
3. Configure LA_KEYSTORE e LA_PASS_FILE com caminhos absolutos externos ao repositório. A senha fica em um arquivo com uma única linha. A chave padrão usa o alias upload e senha igual à do armazenamento. A cada distribuição pelo Play Console aumente LA_VERSION_CODE e defina LA_VERSION_NAME.
4. Execute `bash buildtools/build.sh android/app/src/main dist`. O script gera APK e AAB, executa o bundletool e compara assinaturas e recursos do APK direto e do APK universal.

O fluxo de teste da branch cria uma chave descartável na própria máquina de compilação. Essa chave nunca deve ser usada na distribuição. Mantenha o material privado da assinatura e as credenciais de serviço fora do Git.

## Dados e operação

A interface usa sessão do Supabase e banco local por dispositivo. A sincronização mantém cópias cifradas separadas do cofre manual. A publicação de uma edição depende da revisão e do identificador que o cliente leu antes do envio. Quando há dois estados divergentes, as opções substituem o conteúdo por inteiro. A consulta de atendimento gera um protocolo e exige análise administrativa. A autenticação no formulário usa uma sessão temporária independente.

Os arquivos de migration documentam a atualização já aplicada ao projeto de produção. Não reaplique essa migração. Testes de interface em tests usam perfis e dados sintéticos, sem credenciais reais. A validação dos aplicativos e a aprovação no Google Play são etapas distintas.
