# Lattes Assist v1.9.0

[Abrir a aplicação](https://furtadoramos.github.io/lattes-assist/?v=1.9.0) · [Recuperar senha](https://furtadoramos.github.io/lattes-assist/?recover=1&v=1.9.0) · [Instalação](https://furtadoramos.github.io/lattes-assist/instalar.html?v=1.9.0)

O Lattes Assist auxilia a revisão do currículo. Ele trabalha com uma cópia do XML, comprovantes e referências bibliográficas. A submissão do currículo permanece sob controle do titular na Plataforma Lattes.

## Uso após a atualização

1. Entre com a conta habitual no mesmo perfil do navegador. Conserve o armazenamento local e, antes de trocar de titular, exporte uma cópia de segurança.
2. Se a versão anterior deixou operações na Fila, confira a identificação das obras. Reimporte o XML original para trabalhar com a cópia de reconstrução. Operações antigas sem vínculo comprovado ficam suspensas para conferência. O painel oferece a exportação das operações suspensas.
3. Confira o comparativo antes de usar um XML reconstruído. Gere novamente qualquer pacote baixado antes da atualização e revise eventuais alterações feitas em versões anteriores.

## Mudanças na versão 1.9.0

- Validação da estrutura do XML e da identidade do titular, com correspondência dos artigos por dados bibliográficos. A posição na lista deixou de determinar o alvo de uma alteração.
- Revisões e exclusões de documentos, remoções da Fila e restaurações invalidam resultados que dependiam do estado anterior.
- Correção da leitura de PDFs, da consolidação de referências e métricas do Publish or Perish e da atribuição de autoria nas consultas externas.
- Recuperação de senha na tela principal, início da sessão com cliente local do Supabase, revisão da navegação por toque e atualização dos recursos da aplicação instalada.
- Compatibilidade com os caminhos anteriores /rc/ e /beta/. O acesso à conta, as consultas externas e o primeiro carregamento de recursos de leitura podem exigir internet.

A aplicação conserva dados localmente. Uma nova versão não corrige retroativamente documentos já baixados ou informações enviadas a terceiros. Não inclua dados pessoais em relatos públicos de problemas.

## Identidade dos registros

As chaves internas de correspondência entre versões não são gravadas no currículo. O XML exportado pode ser conferido no comparativo semântico. O código do cliente Supabase é distribuído com sua licença em vendor/supabase-LICENSE.txt.
