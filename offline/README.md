# Leitor local de comprovantes

O Android utiliza PDF.js 6.2.108 e Tesseract.js 7.0.0 com o modelo de português do projeto tessdata_fast. Os recursos de reconhecimento e os certificados permanecem no dispositivo durante a leitura. A sincronização do cofre, quando ativada, é uma operação separada.

## Integração ao projeto

1. Execute `python3 offline/prepare.py` na raiz do projeto com Python 3.10 ou superior. A primeira preparação precisa de internet para obter os arquivos especificados em `sources.json`. O script verifica o SHA-256 antes de extrair os componentes.
2. Copie a aplicação web para `android/app/src/main/assets/web/`. Sobreponha o conteúdo de `offline/web/` na mesma pasta, sem apagar os outros módulos ou a pasta `assets/native/`. Mantenha os avisos e as licenças que acompanham os arquivos.
3. Em novas compilações, use `python3 offline/prepare.py --offline` quando o cache de fontes já estiver disponível. O parâmetro `--cache` permite especificar outra pasta para o cache. O parâmetro `--source` indica o arquivo de origem app-12.js caso a estrutura local seja diferente.

O script exige uma cópia compatível do leitor web. Se o código original mudar, a geração para até que se revise a adaptação. A versão Android usa os scripts e modelos locais, escolhe a variante WebAssembly de acordo com os recursos do processador e libera cada tarefa de PDF após o processamento. O perfil de cores, os mapas de caracteres e as fontes básicas do PDF.js acompanham o leitor.

## Verificação

O ensaio em `check.py` requer Python, Playwright, Pillow, ReportLab e a fonte DejaVu Sans. Execute `python3 offline/check.py` depois de preparar os recursos. `CHROMIUM` pode indicar o navegador instalado e `OFFLINE_ROOT` pode apontar para a pasta que será incluída no pacote Android.

O Chromium emula uma tela móvel. O ensaio usa a origem HTTPS do aplicativo e sua política de conteúdo. Apenas os arquivos do pacote podem responder a solicitações. Uma solicitação externa, um recurso ausente ou a perda dos termos de controle interrompe o teste. O arquivo `results.json` registra as verificações com um PDF textual, uma imagem PNG e um PDF digitalizado, gerados no próprio ensaio.

## Limites

A leitura óptica cobre até 20 páginas selecionadas por documento. A extração de texto nativo percorre o PDF inteiro. A legibilidade de documentos reais depende da resolução, inclinação, contraste e tipografia. A confiança estimada pelo motor não indica a porcentagem de acerto do leitor em outros documentos. A identificação de nomes, eventos, datas e carga horária exige revisão antes da aprovação.

A abertura do aplicativo e a autenticação continuam sujeitas às regras da conta. O teste do leitor em Chromium não valida o seletor de arquivos, a câmera ou o Android System WebView de um aparelho físico.
