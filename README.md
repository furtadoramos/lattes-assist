# Lattes Assist 2.0.2

[Abrir](https://furtadoramos.github.io/lattes-assist/?v=2.0.2) · [Instalar pelo navegador](https://furtadoramos.github.io/lattes-assist/instalar.html?v=2.0.2) · [Recuperar acesso](https://furtadoramos.github.io/lattes-assist/?recover=1&v=2.0.2) · [Privacidade](https://furtadoramos.github.io/lattes-assist/privacidade.html) · [Atendimento e exclusão de conta](https://furtadoramos.github.io/lattes-assist/excluir-conta.html)

Ferramenta independente para conferir cópias do Currículo Lattes, organizar comprovantes e consultar referências bibliográficas. O titular decide o que enviar à [Plataforma Lattes do CNPq](https://lattes.cnpq.br/). Esta ferramenta não realiza submissões ao CNPq.

## Exportações da Fila

Em **10. Fila**, há dois comandos independentes.

* **Exportar arquivo JSON** salva todas as operações aprovadas, inclusive as que o filtro de visualização oculta. O JSON pode conter trechos de comprovantes. Guarde-o em local privado.
* **Exportar arquivo XML para a Plataforma Lattes** confere o arquivo de origem e o titular. Se necessário, selecione o mesmo XML da revisão. Abra os itens, complete os dados documentados, escolha o que incluir e baixe uma nova cópia do currículo completo. Uma operação de vínculo não cria um registro. O relatório lista o que ficou de fora e explica o motivo.

Na edição 2.0.2, o nome do arquivo usa o identificador de 16 dígitos do XML, com a extensão .xml. Escolha outra pasta, sem sobrescrever o original. Retire qualquer sufixo automático, como (1).

O aplicativo confere localmente elementos, ordem, obrigatoriedade e valores enumerados da [DTD publicada pelo CNPq](http://lmpl.cnpq.br/lmpl/Gramaticas/Curriculo/DTD/Fontes/LMPLCurriculo.DTD). Quando necessário, apresenta as diferenças antes da gravação. Na cópia compatível, somente após confirmação, omite atributos de exportações mais recentes ausentes dessa gramática e TIPO não informado de orientação concluída de mestrado. A cópia integral mantém os atributos de origem. Se houver outras divergências, consulte o relatório. A DTD pública pode diferir das regras do serviço em uso.

A cópia contém dados pessoais. Conserve o original em segurança. A conferência local não garante o aceite do importador do CNPq. Compare o resultado na Plataforma Lattes antes de confirmar qualquer atualização. Se o currículo mudou, recomece a partir do XML atualizado. O menu 12 continua dedicado à comparação técnica.

## Trabalhar em mais de um aparelho

1. Faça um backup no dispositivo em que o currículo está mais atualizado. Use a mesma conta nos dois aparelhos.
2. Abra **Sincronizar dispositivos** pelo ícone de sincronização ou na seção de fontes. Defina uma senha de sincronização de pelo menos 12 caracteres, confirme o consentimento e ative a sessão. Aguarde a confirmação da revisão.
3. No outro dispositivo, ative a sincronização usando a mesma senha. Quando não há dados locais, o aplicativo pode trazer a revisão publicada. Em caso de divergência, escolha qual cópia integral deseja manter. Não há fusão automática de duas edições conflitantes.
4. Use **Sincronizar agora** e confira o estado antes de encerrar. A sincronização verifica alterações enquanto a sessão está ativa com o app aberto. Ao fechar, reabra o painel para autorizar novamente. O servidor mantém a referência à revisão corrente e à anterior.

A senha da conta, a do cofre manual e a de sincronização têm funções distintas. Recuperar o acesso por e-mail não recupera as senhas de cifragem. Preserve uma cópia de segurança independente. O navegador e o pacote Android têm áreas locais separadas.

## Cuidados na atualização

O XML original e os documentos exportados anteriormente permanecem fora da intervenção do aplicativo. Não limpe os dados do navegador antes de fazer o backup. Operações sem vínculo seguro com um registro podem ser suspensas para conferência. Ao trabalhar com material da versão 1.8, reimporte o XML e refaça as aprovações suspensas.

A versão web pode depender da internet para carregar leitores de PDF e OCR. O pacote Android inclui leitores locais. Login, serviços bibliográficos, atendimento e transferências entre dispositivos dependem de rede. A presença do aplicativo no Google Play depende da distribuição e da análise da loja.
