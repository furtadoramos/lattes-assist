/* Módulo de exportação local. Estrutura derivada de lattes-toolkit 2.12.1.
MIT License

Copyright (c) 2026 Fernando Paladini

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
(()=>{'use strict';
const template="\u003cdiv class=\"page\">\n\u003cheader>\u003cdiv class=\"stripe\">\u003cspan class=\"brand\">\u003csvg width=\"28\" height=\"28\" viewBox=\"0 0 32 32\" fill=\"none\" aria-hidden=\"true\">\u003cpath d=\"M5 3h14l7 7v18H5zM19 3v7h7M10 14h11M10 19h5\" stroke=\"#fff7d9\" stroke-width=\"2.2\" stroke-linejoin=\"round\"/>\u003ccircle cx=\"24\" cy=\"24\" r=\"8\" fill=\"#fad47e\"/>\u003cpath d=\"m20 24 3 3 5-6\" stroke=\"#17453f\" stroke-width=\"2\"/>\u003c/svg>Lattes Assist \u003cspan>2.0\u003c/span>\u003c/span>\u003cbutton id=\"close\" type=\"button\" hidden>Fechar\u003c/button>\u003csmall id=\"local\">Uso local\u003c/small>\u003c/div>\n\u003ch1>Exportar XML para a Plataforma Lattes\u003c/h1>\u003cp>Prepare uma cópia do XML com as alterações que você conferiu. O original permanece intacto.\u003c/p>\u003c/header>\n\u003cmain>\u003csection class=\"inputs\" id=\"inputs\">\n\u003ch2>\u003cspan class=\"idx\">1\u003c/span>Confira a origem\u003c/h2>\n\u003cdiv class=\"grid\" id=\"sources\">\n\u003clabel>Currículo original em XML\u003cinput type=\"file\" id=\"xml\" accept=\".xml,application/xml,text/xml\">\u003csmall>Use o mesmo arquivo .xml que você abriu no Lattes Assist. Se estiver num ZIP, extraia-o primeiro.\u003c/small>\u003c/label>\n\n\u003c/div>\n\u003cp id=\"inPlace\" hidden>A Fila aberta será usada diretamente. Para confirmar a versão e o titular, selecione o XML de origem.\u003c/p>\n\u003cdiv id=\"topButtons\" class=\"actions\">\u003cbutton class=\"prime\" id=\"check\">Conferir arquivos\u003c/button>\u003cbutton id=\"reset\">Limpar tela\u003c/button>\u003c/div>\n\u003cp class=\"msg\" id=\"message\" role=\"status\" hidden>\u003c/p>\n\u003cp class=\"subtle\">Nenhum arquivo é enviado ao CNPq por esta ferramenta. A cópia inclui os dados pessoais do currículo inteiro. Guarde o XML original e a Fila em local protegido.\u003c/p>\n\u003c/section>\n\u003csection id=\"work\" hidden>\n\u003cdiv id=\"holder\">\u003c/div>\u003ch2>\u003cspan class=\"idx\">2\u003c/span>Escolha o que incluir\u003c/h2>\n\u003cp>Abra cada item, confira os campos e marque \u003cb>Incluir na cópia\u003c/b>. Campos com asterisco são necessários para esta conferência. A escolha de outra categoria reinicia os campos do item. Use apenas informações documentadas. Os ajustes feitos aqui valem somente para esta cópia.\u003c/p>\n\u003cdiv id=\"totals\" class=\"totals\" aria-live=\"polite\">\u003c/div>\n\u003cdiv id=\"rows\">\u003c/div>\n\u003c/section>\n\u003csection id=\"finish\" hidden>\u003ch2>\u003cspan class=\"idx\">3\u003c/span>Revise e baixe\u003c/h2>\u003cp id=\"summary\">\u003c/p>\n\u003cul id=\"chosen\">\u003c/ul>\n\u003cdiv class=\"caution\" id=\"limit\">A verificação local não garante o aceite pelo CNPq. O importador pode exigir outros campos. Se o currículo online mudou depois da extração do XML, atualize a base e revise a Fila antes de continuar.\u003c/div>\n\u003clabel class=\"tick\">\u003cinput id=\"confirm\" type=\"checkbox\">Conferi a seleção e guardei o arquivo original.\u003c/label>\n\u003cdiv class=\"actions\">\u003cbutton class=\"prime\" id=\"download\" disabled>Baixar cópia XML\u003c/button>\u003cbutton id=\"audit\">Baixar relatório de conferência\u003c/button>\u003c/div>\n\u003cp id=\"feedback\" class=\"msg\" role=\"status\" hidden>\u003c/p>\n\u003cp id=\"how\">Na Plataforma Lattes, acesse \u003cb>Atualizar currículo\u003c/b>. Se a opção \u003cb>Importar → Importar XML\u003c/b> estiver disponível, selecione a cópia. Confira as alterações propostas pelo sistema. Interrompa se houver exclusão, substituição ou duplicação inesperada. Não envie a Fila em JSON nem o relatório.\u003c/p>\n\u003c/section>\n\u003cdetails class=\"info\">\u003csummary>O que entra no arquivo?\u003c/summary>\u003cp>O XML reúne os registros originais e as alterações selecionadas. O mecanismo considera a inclusão de publicações, eventos, bancas, orientações concluídas, cursos curtos, prêmios e algumas produções técnicas. Também preenche o DOI ausente de um artigo identificado sem ambiguidade.\u003c/p>\u003cp>Revisões, vínculos de comprovantes e casos sem destino seguro permanecem fora da cópia. O relatório mostra os motivos. Para os demais itens, use \u003cb>11. Atualização assistida\u003c/b> no Lattes Assist. Os arquivos originais dos comprovantes e os trechos extraídos por OCR ficam fora dos registros novos.\u003c/p>\n\u003cp>O programa compara a resumo SHA-256 do arquivo de origem com a versão registrada na Fila, relê a cópia em ISO-8859-1 e verifica se o conteúdo anterior permaneceu intacto, exceto pela inclusão dos DOIs selecionados. Ele não executa a validação pela DTD do CNPq.\u003c/p>\u003c/details>\n\u003cfooter>Lattes Assist 2.0 &nbsp;·&nbsp; Exportação XML · versão 2.0.1\u003cbr>O fechamento descarta o que você digitou nesta tela.\u003cbr>\u003cbutton type=\"button\" id=\"done\">Voltar à Fila\u003c/button>\u003c/footer>\u003c/main>\n\u003c/div>\n", styles=":host{display:block;--green:#11483f;--ink:#193e38;--muted:#50655e;--line:#d2ddd5;--paper:#faf9f4;color-scheme:light}\n*{box-sizing:border-box}[hidden]{display:none!important}\n.page{color:var(--ink);background:var(--paper);font:16px/1.5 system-ui,sans-serif;min-height:100vh;padding-bottom:2rem}\nheader{background:var(--green);color:#fffbeb;padding:24px max(calc((100% - 890px)/2),5%) 34px;border-bottom:5px solid #edb967}\n.stripe,.brand,.actions,.tick,.totals{display:flex;align-items:center;gap:12px;flex-wrap:wrap}\n.stripe{justify-content:space-between}.brand{font:24px Georgia,serif;gap:7px}.brand span{font:700 14px system-ui;color:#ffd787}\n.stripe small{color:#bfe6d5;text-transform:uppercase;font-size:12px;letter-spacing:1.5px;font-weight:700}\nh1,h2{font:normal 2rem/1.1 Georgia,serif;margin:18px 0 10px}h1{font-size:clamp(33px,5vw,49px);letter-spacing:-1px}header p{margin:0;color:#e6f4ed;font-size:17px;max-width:660px}h2{font-size:clamp(23px,3vw,30px);display:flex;align-items:center;gap:12px;margin:0 0 20px}\nmain{width:min(90%,890px);margin:auto}\nsection,.info{background:white;margin:24px 0;padding:clamp(17px,4vw,32px);border-radius:18px;border:1px solid var(--line);box-shadow:0 6px 20px #1c47350a}\n.idx{background:#e0eee4;border-radius:10px;color:var(--green);font:700 16px/34px system-ui;text-align:center;width:34px;flex-shrink:0}\n.grid{display:grid;gap:16px;grid-template-columns:repeat(2,minmax(0,1fr))}\ninput,button,textarea,select{font:inherit;color:inherit;max-width:100%}\nlabel{font-weight:650;font-size:15px;display:block;min-width:0}\ninput:not([type=checkbox]),textarea,select{font-weight:400;padding:10px;border:1px solid #a4bdb1;border-radius:9px;background:#fff;font-size:16px;width:100%;display:block;margin:6px 0}\ninput[type=file]{background:#f7faf6;font-size:14px;padding:12px}\ninput::file-selector-button{padding:6px;border:none;background:#deeee5;color:#16473d;border-radius:5px;cursor:pointer;margin-right:7px}\nsmall,.subtle,footer{font-size:14px;color:var(--muted);font-weight:400;display:block}.subtle{margin:19px 0 0}\nbutton{cursor:pointer;background:white;color:var(--green);border:1px solid #b3c5bd;padding:10px 14px;border-radius:10px;font-size:15px;font-weight:650;min-height:44px}\nbutton.prime{background:var(--green);color:white;border-color:var(--green)}button:disabled{opacity:.55;cursor:default}button:hover:not(:disabled){box-shadow:0 0 0 3px #86b1a2}\n:focus-visible{outline:3px solid #c47715;outline-offset:3px}.actions{margin-top:20px}\n.msg,.caution,#holder{background:#e2f1e9;padding:15px 17px;border-left:4px solid #1c725e;border-radius:5px;font-size:15px;overflow-wrap:anywhere}.caution,.warn{background:#fff2d6;color:#734112;border-color:#c88628}.msg.bad{background:#fff0e9;color:#91341a;border-color:#a13f22}\n#holder{margin-bottom:22px}.totals{margin:16px 0;gap:9px}.totals span{background:#e4f0eb;padding:6px 10px;border-radius:7px;font-size:14px;font-weight:bold}\nsummary{cursor:pointer;overflow-wrap:anywhere;font-weight:650;color:var(--green)}summary small{font-weight:600;font-size:14px;margin-top:4px}\n.item{border:1px solid var(--line);margin-top:12px;border-radius:12px;overflow:hidden}\n.item>summary{padding:16px;background:#fbfcfa}.item[open]>summary{border-bottom:1px solid var(--line)}.item.chosen>summary{background:#e3f5ed}\n.fields{padding:17px}.fields p:first-child{margin-top:0}\n.fields .grid{margin:14px 0}.wide{grid-column:1/-1}\n.fields textarea{min-height:85px}.more{margin:15px 0}.more>summary{font-size:15px}\n.tick{align-items:flex-start;gap:10px;flex-wrap:nowrap;padding:15px 0 4px;cursor:pointer}\n.tick input{flex:0 0 auto;width:20px;height:20px;accent-color:var(--green);margin:2px 0}\n.explain{font-size:14px;padding:10px 12px;border-radius:6px;background:#f2f5f3;overflow-wrap:anywhere}\n.explain.pending{background:#fff5dc;color:#7d5119}ul{padding-left:22px}\nli{margin-bottom:7px;overflow-wrap:anywhere}\nfooter{text-align:center}.status{color:#925017}.chosen .status{color:#1e6a53}\n@media(max-width:610px){.grid{grid-template-columns:1fr}.actions{align-items:stretch;flex-direction:column}header{padding-top:22px;padding-bottom:26px}.fields{padding:13px}.page{font-size:15px}.stripe small{font-size:10px}main{width:94%}.item>summary{padding:13px}.brand{font-size:21px}}\n#holder.warn{background:#fff2d6;border-color:#c88628}.fields label:has([readonly]) input{background:#f3f6f3}select{overflow:hidden;text-overflow:ellipsis}.fields .grid label:has(:required:invalid){color:#873b13}.fields :required:invalid{border-color:#bb8055}\n#done{margin-top:16px}.stripe{position:relative}.page{min-height:auto}#work{scroll-margin-top:16px}.page h1{font-size:clamp(28px,4vw,41px)}";
const model={"maps":{"ARTIGO-PUBLICADO":{"op":["CRIAR_ARTIGO","CRIAR_OU_ATUALIZAR_PRODUCAO"],"label":"Artigo em periódico","path":["PRODUCAO-BIBLIOGRAFICA","ARTIGOS-PUBLICADOS","ARTIGO-PUBLICADO"],"nodes":["ARTIGO-PUBLICADO","DADOS-BASICOS-DO-ARTIGO","DETALHAMENTO-DO-ARTIGO"],"fields":{"NATUREZA":[1,["COMPLETO","RESUMO","NAO_INFORMADO"]],"TITULO-DO-ARTIGO":[1,[]],"ANO-DO-ARTIGO":[1,[]],"PAIS-DE-PUBLICACAO":[1,[]],"IDIOMA":[1,[]],"MEIO-DE-DIVULGACAO":[1,["IMPRESSO","WEB","MEIO_MAGNETICO","MEIO_DIGITAL","FILME","HIPERTEXTO","OUTRO","VARIOS","NAO_INFORMADO"]],"HOME-PAGE-DO-TRABALHO":[1,[]],"FLAG-RELEVANCIA":[1,["SIM","NAO"]],"DOI":[1,[]],"FLAG-DIVULGACAO-CIENTIFICA":[1,["SIM","NAO"]],"TITULO-DO-PERIODICO-OU-REVISTA":[2,[]],"ISSN":[2,[]],"VOLUME":[2,[]],"FASCICULO":[2,[]],"SERIE":[2,[]],"PAGINA-INICIAL":[2,[]],"PAGINA-FINAL":[2,[]],"LOCAL-DE-PUBLICACAO":[2,[]]},"title":"TITULO-DO-ARTIGO","year":"ANO-DO-ARTIGO","required":["NATUREZA","TITULO-DO-PERIODICO-OU-REVISTA"],"venue":"TITULO-DO-PERIODICO-OU-REVISTA","seq":"SEQUENCIA-PRODUCAO","people":"AUTORES"},"LIVRO-PUBLICADO-OU-ORGANIZADO":{"op":["CRIAR_LIVRO","CRIAR_OU_ATUALIZAR_PRODUCAO"],"label":"Livro publicado ou organizado","path":["PRODUCAO-BIBLIOGRAFICA","LIVROS-E-CAPITULOS","LIVROS-PUBLICADOS-OU-ORGANIZADOS","LIVRO-PUBLICADO-OU-ORGANIZADO"],"nodes":["LIVRO-PUBLICADO-OU-ORGANIZADO","DADOS-BASICOS-DO-LIVRO","DETALHAMENTO-DO-LIVRO"],"fields":{"TIPO":[1,["LIVRO_PUBLICADO","LIVRO_ORGANIZADO_OU_EDICAO","NAO_INFORMADO"]],"NATUREZA":[1,["COLETANEA","TEXTO_INTEGRAL","VERBETE","ANAIS","CATALOGO","ENCICLOPEDIA","LIVRO","OUTRA","PERIODICO","NAO_INFORMADO"]],"TITULO-DO-LIVRO":[1,[]],"ANO":[1,[]],"PAIS-DE-PUBLICACAO":[1,[]],"IDIOMA":[1,[]],"MEIO-DE-DIVULGACAO":[1,["IMPRESSO","WEB","MEIO_MAGNETICO","MEIO_DIGITAL","FILME","HIPERTEXTO","OUTRO","VARIOS","NAO_INFORMADO"]],"HOME-PAGE-DO-TRABALHO":[1,[]],"FLAG-RELEVANCIA":[1,["SIM","NAO"]],"DOI":[1,[]],"FLAG-DIVULGACAO-CIENTIFICA":[1,["SIM","NAO"]],"NUMERO-DE-VOLUMES":[2,[]],"NUMERO-DE-PAGINAS":[2,[]],"ISBN":[2,[]],"NUMERO-DA-EDICAO-REVISAO":[2,[]],"NUMERO-DA-SERIE":[2,[]],"CIDADE-DA-EDITORA":[2,[]],"NOME-DA-EDITORA":[2,[]]},"title":"TITULO-DO-LIVRO","year":"ANO","required":["TIPO","NATUREZA","NOME-DA-EDITORA"],"venue":"NOME-DA-EDITORA","seq":"SEQUENCIA-PRODUCAO","people":"AUTORES"},"CAPITULO-DE-LIVRO-PUBLICADO":{"op":["CRIAR_CAPITULO_LIVRO","CRIAR_OU_ATUALIZAR_PRODUCAO"],"label":"Capítulo de livro","path":["PRODUCAO-BIBLIOGRAFICA","LIVROS-E-CAPITULOS","CAPITULOS-DE-LIVROS-PUBLICADOS","CAPITULO-DE-LIVRO-PUBLICADO"],"nodes":["CAPITULO-DE-LIVRO-PUBLICADO","DADOS-BASICOS-DO-CAPITULO","DETALHAMENTO-DO-CAPITULO"],"fields":{"TIPO":[1,[]],"TITULO-DO-CAPITULO-DO-LIVRO":[1,[]],"ANO":[1,[]],"PAIS-DE-PUBLICACAO":[1,[]],"IDIOMA":[1,[]],"MEIO-DE-DIVULGACAO":[1,["IMPRESSO","WEB","MEIO_MAGNETICO","MEIO_DIGITAL","FILME","HIPERTEXTO","OUTRO","VARIOS","NAO_INFORMADO"]],"HOME-PAGE-DO-TRABALHO":[1,[]],"FLAG-RELEVANCIA":[1,["SIM","NAO"]],"DOI":[1,[]],"FLAG-DIVULGACAO-CIENTIFICA":[1,["SIM","NAO"]],"TITULO-DO-LIVRO":[2,[]],"NUMERO-DE-VOLUMES":[2,[]],"PAGINA-INICIAL":[2,[]],"PAGINA-FINAL":[2,[]],"ISBN":[2,[]],"ORGANIZADORES":[2,[]],"NUMERO-DA-EDICAO-REVISAO":[2,[]],"NUMERO-DA-SERIE":[2,[]],"CIDADE-DA-EDITORA":[2,[]],"NOME-DA-EDITORA":[2,[]]},"title":"TITULO-DO-CAPITULO-DO-LIVRO","year":"ANO","required":["TITULO-DO-LIVRO","NOME-DA-EDITORA"],"venue":"TITULO-DO-LIVRO","seq":"SEQUENCIA-PRODUCAO","people":"AUTORES"},"TRABALHO-EM-EVENTOS":{"op":["CRIAR_TRABALHO_EVENTO","CRIAR_OU_ATUALIZAR_PRODUCAO"],"label":"Trabalho publicado em anais","path":["PRODUCAO-BIBLIOGRAFICA","TRABALHOS-EM-EVENTOS","TRABALHO-EM-EVENTOS"],"nodes":["TRABALHO-EM-EVENTOS","DADOS-BASICOS-DO-TRABALHO","DETALHAMENTO-DO-TRABALHO"],"fields":{"NATUREZA":[1,["COMPLETO","RESUMO","RESUMO_EXPANDIDO","NAO_INFORMADO"]],"TITULO-DO-TRABALHO":[1,[]],"ANO-DO-TRABALHO":[1,[]],"PAIS-DO-EVENTO":[1,[]],"IDIOMA":[1,[]],"MEIO-DE-DIVULGACAO":[1,["IMPRESSO","WEB","MEIO_MAGNETICO","MEIO_DIGITAL","FILME","HIPERTEXTO","OUTRO","VARIOS","NAO_INFORMADO"]],"HOME-PAGE-DO-TRABALHO":[1,[]],"FLAG-RELEVANCIA":[1,["SIM","NAO"]],"DOI":[1,[]],"FLAG-DIVULGACAO-CIENTIFICA":[1,["SIM","NAO"]],"CLASSIFICACAO-DO-EVENTO":[2,["INTERNACIONAL","NACIONAL","REGIONAL","LOCAL","NAO_INFORMADO"]],"NOME-DO-EVENTO":[2,[]],"CIDADE-DO-EVENTO":[2,[]],"ANO-DE-REALIZACAO":[2,[]],"TITULO-DOS-ANAIS-OU-PROCEEDINGS":[2,[]],"VOLUME":[2,[]],"FASCICULO":[2,[]],"SERIE":[2,[]],"PAGINA-INICIAL":[2,[]],"PAGINA-FINAL":[2,[]],"ISBN":[2,[]],"NOME-DA-EDITORA":[2,[]],"CIDADE-DA-EDITORA":[2,[]]},"title":"TITULO-DO-TRABALHO","year":"ANO-DO-TRABALHO","required":["NATUREZA","NOME-DO-EVENTO","TITULO-DOS-ANAIS-OU-PROCEEDINGS"],"venue":"TITULO-DOS-ANAIS-OU-PROCEEDINGS","seq":"SEQUENCIA-PRODUCAO","people":"AUTORES"},"TEXTO-EM-JORNAL-OU-REVISTA":{"op":["CRIAR_TEXTO_JORNAL_REVISTA","CRIAR_OU_ATUALIZAR_PRODUCAO"],"label":"Texto em jornal ou revista","path":["PRODUCAO-BIBLIOGRAFICA","TEXTOS-EM-JORNAIS-OU-REVISTAS","TEXTO-EM-JORNAL-OU-REVISTA"],"nodes":["TEXTO-EM-JORNAL-OU-REVISTA","DADOS-BASICOS-DO-TEXTO","DETALHAMENTO-DO-TEXTO"],"fields":{"NATUREZA":[1,["JORNAL_DE_NOTICIAS","REVISTA_MAGAZINE","NAO_INFORMADO"]],"TITULO-DO-TEXTO":[1,[]],"ANO-DO-TEXTO":[1,[]],"PAIS-DE-PUBLICACAO":[1,[]],"IDIOMA":[1,[]],"MEIO-DE-DIVULGACAO":[1,["IMPRESSO","WEB","MEIO_MAGNETICO","MEIO_DIGITAL","FILME","HIPERTEXTO","OUTRO","VARIOS","NAO_INFORMADO"]],"HOME-PAGE-DO-TRABALHO":[1,[]],"FLAG-RELEVANCIA":[1,["SIM","NAO"]],"DOI":[1,[]],"FLAG-DIVULGACAO-CIENTIFICA":[1,["SIM","NAO"]],"TITULO-DO-JORNAL-OU-REVISTA":[2,[]],"ISSN":[2,[]],"FORMATO-DATA-DE-PUBLICACAO":[2,["DDMMAAAA"]],"DATA-DE-PUBLICACAO":[2,[]],"VOLUME":[2,[]],"PAGINA-INICIAL":[2,[]],"PAGINA-FINAL":[2,[]],"LOCAL-DE-PUBLICACAO":[2,[]]},"title":"TITULO-DO-TEXTO","year":"ANO-DO-TEXTO","required":["NATUREZA","TITULO-DO-JORNAL-OU-REVISTA"],"venue":"TITULO-DO-JORNAL-OU-REVISTA","seq":"SEQUENCIA-PRODUCAO","people":"AUTORES"},"OUTRA-PRODUCAO-BIBLIOGRAFICA":{"op":["CRIAR_OUTRA_PRODUCAO_BIBLIOGRAFICA","CRIAR_OU_ATUALIZAR_PRODUCAO"],"label":"Outra produção bibliográfica","path":["PRODUCAO-BIBLIOGRAFICA","DEMAIS-TIPOS-DE-PRODUCAO-BIBLIOGRAFICA","OUTRA-PRODUCAO-BIBLIOGRAFICA"],"nodes":["OUTRA-PRODUCAO-BIBLIOGRAFICA","DADOS-BASICOS-DE-OUTRA-PRODUCAO","DETALHAMENTO-DE-OUTRA-PRODUCAO"],"fields":{"NATUREZA":[1,[]],"TITULO":[1,[]],"ANO":[1,[]],"PAIS-DE-PUBLICACAO":[1,[]],"IDIOMA":[1,[]],"MEIO-DE-DIVULGACAO":[1,["IMPRESSO","WEB","MEIO_MAGNETICO","MEIO_DIGITAL","FILME","HIPERTEXTO","OUTRO","VARIOS","NAO_INFORMADO"]],"HOME-PAGE-DO-TRABALHO":[1,[]],"FLAG-RELEVANCIA":[1,["SIM","NAO"]],"DOI":[1,[]],"FLAG-DIVULGACAO-CIENTIFICA":[1,[]],"EDITORA":[2,[]],"CIDADE-DA-EDITORA":[2,[]],"NUMERO-DE-PAGINAS":[2,[]],"ISSN-ISBN":[2,[]]},"title":"TITULO","year":"ANO","required":["NATUREZA"],"venue":"EDITORA","seq":"SEQUENCIA-PRODUCAO","people":"AUTORES"},"SOFTWARE":{"op":["CRIAR_SOFTWARE"],"label":"Software","path":["PRODUCAO-TECNICA","SOFTWARE"],"nodes":["SOFTWARE","DADOS-BASICOS-DO-SOFTWARE","DETALHAMENTO-DO-SOFTWARE"],"fields":{"NATUREZA":[1,["COMPUTACIONAL","MULTIMIDIA","OUTRO","NAO_INFORMADO"]],"TITULO-DO-SOFTWARE":[1,[]],"ANO":[1,[]],"PAIS":[1,[]],"IDIOMA":[1,[]],"MEIO-DE-DIVULGACAO":[1,["IMPRESSO","WEB","MEIO_MAGNETICO","MEIO_DIGITAL","FILME","HIPERTEXTO","OUTRO","VARIOS","NAO_INFORMADO"]],"HOME-PAGE-DO-TRABALHO":[1,[]],"FLAG-RELEVANCIA":[1,["SIM","NAO"]],"DOI":[1,[]],"FLAG-DIVULGACAO-CIENTIFICA":[1,["SIM","NAO"]],"FLAG-POTENCIAL-INOVACAO":[1,["SIM","NAO"]],"FINALIDADE":[2,[]],"PLATAFORMA":[2,[]],"AMBIENTE":[2,[]],"DISPONIBILIDADE":[2,["RESTRITA","IRRESTRITA","NAO_INFORMADO"]],"INSTITUICAO-FINANCIADORA":[2,[]]},"title":"TITULO-DO-SOFTWARE","year":"ANO","required":["NATUREZA","FINALIDADE"],"venue":"","seq":"SEQUENCIA-PRODUCAO","people":"AUTORES"},"RELATORIO-DE-PESQUISA":{"op":["CRIAR_RELATORIO_PESQUISA"],"label":"Relatório de pesquisa","path":["PRODUCAO-TECNICA","DEMAIS-TIPOS-DE-PRODUCAO-TECNICA","RELATORIO-DE-PESQUISA"],"nodes":["RELATORIO-DE-PESQUISA","DADOS-BASICOS-DO-RELATORIO-DE-PESQUISA","DETALHAMENTO-DO-RELATORIO-DE-PESQUISA"],"fields":{"TITULO":[1,[]],"ANO":[1,[]],"PAIS":[1,[]],"IDIOMA":[1,[]],"MEIO-DE-DIVULGACAO":[1,["IMPRESSO","WEB","MEIO_MAGNETICO","MEIO_DIGITAL","FILME","HIPERTEXTO","OUTRO","VARIOS","NAO_INFORMADO"]],"HOME-PAGE-DO-TRABALHO":[1,[]],"FLAG-RELEVANCIA":[1,["SIM","NAO"]],"DOI":[1,[]],"NOME-DO-PROJETO":[2,[]],"NUMERO-DE-PAGINAS":[2,[]],"DISPONIBILIDADE":[2,[]],"INSTITUICAO-FINANCIADORA":[2,[]]},"title":"TITULO","year":"ANO","required":["NOME-DO-PROJETO"],"venue":"","seq":"SEQUENCIA-PRODUCAO","people":"AUTORES"},"OUTRA-PRODUCAO-TECNICA":{"op":["CRIAR_PRODUCAO_TECNICA","CRIAR_ATIVIDADE_TECNICA"],"label":"Outra produção técnica","path":["PRODUCAO-TECNICA","DEMAIS-TIPOS-DE-PRODUCAO-TECNICA","OUTRA-PRODUCAO-TECNICA"],"nodes":["OUTRA-PRODUCAO-TECNICA","DADOS-BASICOS-DE-OUTRA-PRODUCAO-TECNICA","DETALHAMENTO-DE-OUTRA-PRODUCAO-TECNICA"],"fields":{"NATUREZA":[1,[]],"TITULO":[1,[]],"ANO":[1,[]],"PAIS":[1,[]],"MEIO-DE-DIVULGACAO":[1,["IMPRESSO","WEB","MEIO_MAGNETICO","MEIO_DIGITAL","FILME","HIPERTEXTO","OUTRO","VARIOS","NAO_INFORMADO"]],"IDIOMA":[1,[]],"HOME-PAGE-DO-TRABALHO":[1,[]],"FLAG-RELEVANCIA":[1,["SIM","NAO"]],"DOI":[1,[]],"FLAG-DIVULGACAO-CIENTIFICA":[1,["SIM","NAO"]],"FINALIDADE":[2,[]],"INSTITUICAO-PROMOTORA":[2,[]],"LOCAL":[2,[]],"CIDADE":[2,[]]},"title":"TITULO","year":"ANO","required":["NATUREZA","FINALIDADE"],"venue":"","seq":"SEQUENCIA-PRODUCAO","people":"AUTORES"},"PREMIO-TITULO":{"op":["CRIAR_PREMIO"],"label":"Prêmio ou título","path":["DADOS-GERAIS","PREMIOS-TITULOS","PREMIO-TITULO"],"nodes":["PREMIO-TITULO"],"fields":{"NOME-DO-PREMIO-OU-TITULO":[0,[]],"NOME-DA-ENTIDADE-PROMOTORA":[0,[]],"ANO-DA-PREMIACAO":[0,[]]},"title":"NOME-DO-PREMIO-OU-TITULO","year":"ANO-DA-PREMIACAO","required":["NOME-DA-ENTIDADE-PROMOTORA"],"venue":"","seq":"","people":""},"FORMACAO-COMPLEMENTAR-CURSO-DE-CURTA-DURACAO":{"op":["CRIAR_FORMACAO_COMPLEMENTAR"],"label":"Curso de curta duração","path":["DADOS-COMPLEMENTARES","FORMACAO-COMPLEMENTAR","FORMACAO-COMPLEMENTAR-CURSO-DE-CURTA-DURACAO"],"nodes":["FORMACAO-COMPLEMENTAR-CURSO-DE-CURTA-DURACAO"],"fields":{"NIVEL":[0,[]],"CARGA-HORARIA":[0,[]],"NOME-INSTITUICAO":[0,[]],"NOME-ORGAO":[0,[]],"NOME-CURSO":[0,[]],"STATUS-DO-CURSO":[0,["EM_ANDAMENTO","CONCLUIDO","INCOMPLETO"]],"ANO-DE-INICIO":[0,[]],"ANO-DE-CONCLUSAO":[0,[]]},"title":"NOME-CURSO","year":"ANO-DE-INICIO","required":["STATUS-DO-CURSO","NOME-INSTITUICAO"],"venue":"","seq":"SEQUENCIA-FORMACAO","people":""},"PARTICIPACAO-EM-CONGRESSO":{"op":["CRIAR_PARTICIPACAO_EVENTO"],"label":"Participação · Congresso","path":["DADOS-COMPLEMENTARES","PARTICIPACAO-EM-EVENTOS-CONGRESSOS","PARTICIPACAO-EM-CONGRESSO"],"nodes":["PARTICIPACAO-EM-CONGRESSO","DADOS-BASICOS-DA-PARTICIPACAO-EM-CONGRESSO","DETALHAMENTO-DA-PARTICIPACAO-EM-CONGRESSO"],"fields":{"NATUREZA":[1,[]],"TITULO":[1,[]],"ANO":[1,[]],"PAIS":[1,[]],"IDIOMA":[1,[]],"MEIO-DE-DIVULGACAO":[1,["IMPRESSO","WEB","MEIO_MAGNETICO","MEIO_DIGITAL","FILME","HIPERTEXTO","OUTRO","VARIOS","NAO_INFORMADO"]],"HOME-PAGE-DO-TRABALHO":[1,[]],"FLAG-RELEVANCIA":[1,["SIM","NAO"]],"TIPO-PARTICIPACAO":[1,[]],"FORMA-PARTICIPACAO":[1,[]],"DOI":[1,[]],"FLAG-DIVULGACAO-CIENTIFICA":[1,["SIM","NAO"]],"NOME-DO-EVENTO":[2,[]],"NOME-INSTITUICAO":[2,[]],"LOCAL-DO-EVENTO":[2,[]],"CIDADE-DO-EVENTO":[2,[]]},"title":"TITULO","year":"ANO","required":["NOME-DO-EVENTO","TIPO-PARTICIPACAO"],"venue":"","seq":"SEQUENCIA-PRODUCAO","people":"PARTICIPANTE-DE-EVENTOS-CONGRESSOS"},"PARTICIPACAO-EM-FEIRA":{"op":["CRIAR_PARTICIPACAO_EVENTO"],"label":"Participação · Feira","path":["DADOS-COMPLEMENTARES","PARTICIPACAO-EM-EVENTOS-CONGRESSOS","PARTICIPACAO-EM-FEIRA"],"nodes":["PARTICIPACAO-EM-FEIRA","DADOS-BASICOS-DA-PARTICIPACAO-EM-FEIRA","DETALHAMENTO-DA-PARTICIPACAO-EM-FEIRA"],"fields":{"NATUREZA":[1,[]],"TITULO":[1,[]],"ANO":[1,[]],"PAIS":[1,[]],"IDIOMA":[1,[]],"MEIO-DE-DIVULGACAO":[1,["IMPRESSO","WEB","MEIO_MAGNETICO","MEIO_DIGITAL","FILME","HIPERTEXTO","OUTRO","VARIOS","NAO_INFORMADO"]],"HOME-PAGE-DO-TRABALHO":[1,[]],"FLAG-RELEVANCIA":[1,["SIM","NAO"]],"TIPO-PARTICIPACAO":[1,[]],"FORMA-PARTICIPACAO":[1,[]],"DOI":[1,[]],"FLAG-DIVULGACAO-CIENTIFICA":[1,["SIM","NAO"]],"NOME-DO-EVENTO":[2,[]],"NOME-INSTITUICAO":[2,[]],"LOCAL-DO-EVENTO":[2,[]],"CIDADE-DO-EVENTO":[2,[]]},"title":"TITULO","year":"ANO","required":["NOME-DO-EVENTO","TIPO-PARTICIPACAO"],"venue":"","seq":"SEQUENCIA-PRODUCAO","people":"PARTICIPANTE-DE-EVENTOS-CONGRESSOS"},"PARTICIPACAO-EM-SEMINARIO":{"op":["CRIAR_PARTICIPACAO_EVENTO"],"label":"Participação · Seminário","path":["DADOS-COMPLEMENTARES","PARTICIPACAO-EM-EVENTOS-CONGRESSOS","PARTICIPACAO-EM-SEMINARIO"],"nodes":["PARTICIPACAO-EM-SEMINARIO","DADOS-BASICOS-DA-PARTICIPACAO-EM-SEMINARIO","DETALHAMENTO-DA-PARTICIPACAO-EM-SEMINARIO"],"fields":{"NATUREZA":[1,[]],"TITULO":[1,[]],"ANO":[1,[]],"PAIS":[1,[]],"IDIOMA":[1,[]],"MEIO-DE-DIVULGACAO":[1,["IMPRESSO","WEB","MEIO_MAGNETICO","MEIO_DIGITAL","FILME","HIPERTEXTO","OUTRO","VARIOS","NAO_INFORMADO"]],"HOME-PAGE-DO-TRABALHO":[1,[]],"FLAG-RELEVANCIA":[1,["SIM","NAO"]],"TIPO-PARTICIPACAO":[1,[]],"FORMA-PARTICIPACAO":[1,[]],"DOI":[1,[]],"FLAG-DIVULGACAO-CIENTIFICA":[1,["SIM","NAO"]],"NOME-DO-EVENTO":[2,[]],"NOME-INSTITUICAO":[2,[]],"LOCAL-DO-EVENTO":[2,[]],"CIDADE-DO-EVENTO":[2,[]]},"title":"TITULO","year":"ANO","required":["NOME-DO-EVENTO","TIPO-PARTICIPACAO"],"venue":"","seq":"SEQUENCIA-PRODUCAO","people":"PARTICIPANTE-DE-EVENTOS-CONGRESSOS"},"PARTICIPACAO-EM-SIMPOSIO":{"op":["CRIAR_PARTICIPACAO_EVENTO"],"label":"Participação · Simpósio","path":["DADOS-COMPLEMENTARES","PARTICIPACAO-EM-EVENTOS-CONGRESSOS","PARTICIPACAO-EM-SIMPOSIO"],"nodes":["PARTICIPACAO-EM-SIMPOSIO","DADOS-BASICOS-DA-PARTICIPACAO-EM-SIMPOSIO","DETALHAMENTO-DA-PARTICIPACAO-EM-SIMPOSIO"],"fields":{"NATUREZA":[1,[]],"TITULO":[1,[]],"ANO":[1,[]],"PAIS":[1,[]],"IDIOMA":[1,[]],"MEIO-DE-DIVULGACAO":[1,["IMPRESSO","WEB","MEIO_MAGNETICO","MEIO_DIGITAL","FILME","HIPERTEXTO","OUTRO","VARIOS","NAO_INFORMADO"]],"HOME-PAGE-DO-TRABALHO":[1,[]],"FLAG-RELEVANCIA":[1,["SIM","NAO"]],"TIPO-PARTICIPACAO":[1,[]],"FORMA-PARTICIPACAO":[1,[]],"DOI":[1,[]],"FLAG-DIVULGACAO-CIENTIFICA":[1,["SIM","NAO"]],"NOME-DO-EVENTO":[2,[]],"NOME-INSTITUICAO":[2,[]],"LOCAL-DO-EVENTO":[2,[]],"CIDADE-DO-EVENTO":[2,[]]},"title":"TITULO","year":"ANO","required":["NOME-DO-EVENTO","TIPO-PARTICIPACAO"],"venue":"","seq":"SEQUENCIA-PRODUCAO","people":"PARTICIPANTE-DE-EVENTOS-CONGRESSOS"},"PARTICIPACAO-EM-OFICINA":{"op":["CRIAR_PARTICIPACAO_EVENTO"],"label":"Participação · Oficina","path":["DADOS-COMPLEMENTARES","PARTICIPACAO-EM-EVENTOS-CONGRESSOS","PARTICIPACAO-EM-OFICINA"],"nodes":["PARTICIPACAO-EM-OFICINA","DADOS-BASICOS-DA-PARTICIPACAO-EM-OFICINA","DETALHAMENTO-DA-PARTICIPACAO-EM-OFICINA"],"fields":{"NATUREZA":[1,[]],"TITULO":[1,[]],"ANO":[1,[]],"PAIS":[1,[]],"IDIOMA":[1,[]],"MEIO-DE-DIVULGACAO":[1,["IMPRESSO","WEB","MEIO_MAGNETICO","MEIO_DIGITAL","FILME","HIPERTEXTO","OUTRO","VARIOS","NAO_INFORMADO"]],"HOME-PAGE-DO-TRABALHO":[1,[]],"FLAG-RELEVANCIA":[1,["SIM","NAO"]],"TIPO-PARTICIPACAO":[1,[]],"FORMA-PARTICIPACAO":[1,[]],"DOI":[1,[]],"FLAG-DIVULGACAO-CIENTIFICA":[1,["SIM","NAO"]],"NOME-DO-EVENTO":[2,[]],"NOME-INSTITUICAO":[2,[]],"LOCAL-DO-EVENTO":[2,[]],"CIDADE-DO-EVENTO":[2,[]]},"title":"TITULO","year":"ANO","required":["NOME-DO-EVENTO","TIPO-PARTICIPACAO"],"venue":"","seq":"SEQUENCIA-PRODUCAO","people":"PARTICIPANTE-DE-EVENTOS-CONGRESSOS"},"PARTICIPACAO-EM-ENCONTRO":{"op":["CRIAR_PARTICIPACAO_EVENTO"],"label":"Participação · Encontro","path":["DADOS-COMPLEMENTARES","PARTICIPACAO-EM-EVENTOS-CONGRESSOS","PARTICIPACAO-EM-ENCONTRO"],"nodes":["PARTICIPACAO-EM-ENCONTRO","DADOS-BASICOS-DA-PARTICIPACAO-EM-ENCONTRO","DETALHAMENTO-DA-PARTICIPACAO-EM-ENCONTRO"],"fields":{"NATUREZA":[1,[]],"TITULO":[1,[]],"ANO":[1,[]],"PAIS":[1,[]],"IDIOMA":[1,[]],"MEIO-DE-DIVULGACAO":[1,["IMPRESSO","WEB","MEIO_MAGNETICO","MEIO_DIGITAL","FILME","HIPERTEXTO","OUTRO","VARIOS","NAO_INFORMADO"]],"HOME-PAGE-DO-TRABALHO":[1,[]],"FLAG-RELEVANCIA":[1,["SIM","NAO"]],"TIPO-PARTICIPACAO":[1,[]],"FORMA-PARTICIPACAO":[1,[]],"DOI":[1,[]],"FLAG-DIVULGACAO-CIENTIFICA":[1,["SIM","NAO"]],"NOME-DO-EVENTO":[2,[]],"NOME-INSTITUICAO":[2,[]],"LOCAL-DO-EVENTO":[2,[]],"CIDADE-DO-EVENTO":[2,[]]},"title":"TITULO","year":"ANO","required":["NOME-DO-EVENTO","TIPO-PARTICIPACAO"],"venue":"","seq":"SEQUENCIA-PRODUCAO","people":"PARTICIPANTE-DE-EVENTOS-CONGRESSOS"},"PARTICIPACAO-EM-EXPOSICAO":{"op":["CRIAR_PARTICIPACAO_EVENTO"],"label":"Participação · Exposição","path":["DADOS-COMPLEMENTARES","PARTICIPACAO-EM-EVENTOS-CONGRESSOS","PARTICIPACAO-EM-EXPOSICAO"],"nodes":["PARTICIPACAO-EM-EXPOSICAO","DADOS-BASICOS-DA-PARTICIPACAO-EM-EXPOSICAO","DETALHAMENTO-DA-PARTICIPACAO-EM-EXPOSICAO"],"fields":{"NATUREZA":[1,[]],"TITULO":[1,[]],"ANO":[1,[]],"PAIS":[1,[]],"IDIOMA":[1,[]],"MEIO-DE-DIVULGACAO":[1,["IMPRESSO","WEB","MEIO_MAGNETICO","MEIO_DIGITAL","FILME","HIPERTEXTO","OUTRO","VARIOS","NAO_INFORMADO"]],"HOME-PAGE-DO-TRABALHO":[1,[]],"FLAG-RELEVANCIA":[1,["SIM","NAO"]],"TIPO-PARTICIPACAO":[1,[]],"FORMA-PARTICIPACAO":[1,[]],"DOI":[1,[]],"FLAG-DIVULGACAO-CIENTIFICA":[1,["SIM","NAO"]],"NOME-DO-EVENTO":[2,[]],"NOME-INSTITUICAO":[2,[]],"LOCAL-DO-EVENTO":[2,[]],"CIDADE-DO-EVENTO":[2,[]]},"title":"TITULO","year":"ANO","required":["NOME-DO-EVENTO","TIPO-PARTICIPACAO"],"venue":"","seq":"SEQUENCIA-PRODUCAO","people":"PARTICIPANTE-DE-EVENTOS-CONGRESSOS"},"PARTICIPACAO-EM-OLIMPIADA":{"op":["CRIAR_PARTICIPACAO_EVENTO"],"label":"Participação · Olimpíada","path":["DADOS-COMPLEMENTARES","PARTICIPACAO-EM-EVENTOS-CONGRESSOS","PARTICIPACAO-EM-OLIMPIADA"],"nodes":["PARTICIPACAO-EM-OLIMPIADA","DADOS-BASICOS-DA-PARTICIPACAO-EM-OLIMPIADA","DETALHAMENTO-DA-PARTICIPACAO-EM-OLIMPIADA"],"fields":{"NATUREZA":[1,[]],"TITULO":[1,[]],"ANO":[1,[]],"PAIS":[1,[]],"IDIOMA":[1,[]],"MEIO-DE-DIVULGACAO":[1,["IMPRESSO","WEB","MEIO_MAGNETICO","MEIO_DIGITAL","FILME","HIPERTEXTO","OUTRO","VARIOS","NAO_INFORMADO"]],"HOME-PAGE-DO-TRABALHO":[1,[]],"FLAG-RELEVANCIA":[1,["SIM","NAO"]],"TIPO-PARTICIPACAO":[1,[]],"FORMA-PARTICIPACAO":[1,[]],"DOI":[1,[]],"FLAG-DIVULGACAO-CIENTIFICA":[1,["SIM","NAO"]],"NOME-DO-EVENTO":[2,[]],"NOME-INSTITUICAO":[2,[]],"LOCAL-DO-EVENTO":[2,[]],"CIDADE-DO-EVENTO":[2,[]]},"title":"TITULO","year":"ANO","required":["NOME-DO-EVENTO","TIPO-PARTICIPACAO"],"venue":"","seq":"SEQUENCIA-PRODUCAO","people":"PARTICIPANTE-DE-EVENTOS-CONGRESSOS"},"OUTRAS-PARTICIPACOES-EM-EVENTOS-CONGRESSOS":{"op":["CRIAR_PARTICIPACAO_EVENTO"],"label":"Participação · Outro evento","path":["DADOS-COMPLEMENTARES","PARTICIPACAO-EM-EVENTOS-CONGRESSOS","OUTRAS-PARTICIPACOES-EM-EVENTOS-CONGRESSOS"],"nodes":["OUTRAS-PARTICIPACOES-EM-EVENTOS-CONGRESSOS","DADOS-BASICOS-DE-OUTRAS-PARTICIPACOES-EM-EVENTOS-CONGRESSOS","DETALHAMENTO-DE-OUTRAS-PARTICIPACOES-EM-EVENTOS-CONGRESSOS"],"fields":{"NATUREZA":[1,[]],"TITULO":[1,[]],"ANO":[1,[]],"PAIS":[1,[]],"IDIOMA":[1,[]],"MEIO-DE-DIVULGACAO":[1,["IMPRESSO","WEB","MEIO_MAGNETICO","MEIO_DIGITAL","FILME","HIPERTEXTO","OUTRO","VARIOS","NAO_INFORMADO"]],"HOME-PAGE-DO-TRABALHO":[1,[]],"FLAG-RELEVANCIA":[1,["SIM","NAO"]],"TIPO-PARTICIPACAO":[1,[]],"FORMA-PARTICIPACAO":[1,[]],"DOI":[1,[]],"FLAG-DIVULGACAO-CIENTIFICA":[1,["SIM","NAO"]],"NOME-DO-EVENTO":[2,[]],"NOME-INSTITUICAO":[2,[]],"LOCAL-DO-EVENTO":[2,[]],"CIDADE-DO-EVENTO":[2,[]]},"title":"TITULO","year":"ANO","required":["NOME-DO-EVENTO","TIPO-PARTICIPACAO"],"venue":"","seq":"SEQUENCIA-PRODUCAO","people":"PARTICIPANTE-DE-EVENTOS-CONGRESSOS"},"APRESENTACAO-DE-TRABALHO":{"op":["CRIAR_PARTICIPACAO_EVENTO"],"label":"Apresentação de trabalho","path":["PRODUCAO-TECNICA","DEMAIS-TIPOS-DE-PRODUCAO-TECNICA","APRESENTACAO-DE-TRABALHO"],"nodes":["APRESENTACAO-DE-TRABALHO","DADOS-BASICOS-DA-APRESENTACAO-DE-TRABALHO","DETALHAMENTO-DA-APRESENTACAO-DE-TRABALHO"],"fields":{"NATUREZA":[1,["COMUNICACAO","CONFERENCIA","CONGRESSO","SEMINARIO","SIMPOSIO","OUTRA","NAO_INFORMADO"]],"TITULO":[1,[]],"ANO":[1,[]],"PAIS":[1,[]],"IDIOMA":[1,[]],"FLAG-RELEVANCIA":[1,["SIM","NAO"]],"DOI":[1,[]],"FLAG-DIVULGACAO-CIENTIFICA":[1,["SIM","NAO"]],"NOME-DO-EVENTO":[2,[]],"INSTITUICAO-PROMOTORA":[2,[]],"LOCAL-DA-APRESENTACAO":[2,[]],"CIDADE-DA-APRESENTACAO":[2,[]]},"title":"TITULO","year":"ANO","required":["NATUREZA","NOME-DO-EVENTO"],"venue":"","seq":"SEQUENCIA-PRODUCAO","people":"AUTORES"},"PARTICIPACAO-EM-BANCA-DE-MESTRADO":{"op":["CRIAR_BANCA"],"label":"Banca · Mestrado","path":["DADOS-COMPLEMENTARES","PARTICIPACAO-EM-BANCA-TRABALHOS-CONCLUSAO","PARTICIPACAO-EM-BANCA-DE-MESTRADO"],"nodes":["PARTICIPACAO-EM-BANCA-DE-MESTRADO","DADOS-BASICOS-DA-PARTICIPACAO-EM-BANCA-DE-MESTRADO","DETALHAMENTO-DA-PARTICIPACAO-EM-BANCA-DE-MESTRADO"],"fields":{"NATUREZA":[1,[]],"TIPO":[1,["ACADEMICO","PROFISSIONALIZANTE","NAO_INFORMADO"]],"TITULO":[1,[]],"ANO":[1,[]],"PAIS":[1,[]],"IDIOMA":[1,[]],"HOME-PAGE":[1,[]],"DOI":[1,[]],"NOME-DO-CANDIDATO":[2,[]],"NOME-INSTITUICAO":[2,[]],"NOME-ORGAO":[2,[]],"NOME-CURSO":[2,[]]},"title":"TITULO","year":"ANO","required":["NOME-DO-CANDIDATO","NOME-INSTITUICAO"],"venue":"","seq":"SEQUENCIA-PRODUCAO","people":"PARTICIPANTE-BANCA"},"PARTICIPACAO-EM-BANCA-DE-DOUTORADO":{"op":["CRIAR_BANCA"],"label":"Banca · Doutorado","path":["DADOS-COMPLEMENTARES","PARTICIPACAO-EM-BANCA-TRABALHOS-CONCLUSAO","PARTICIPACAO-EM-BANCA-DE-DOUTORADO"],"nodes":["PARTICIPACAO-EM-BANCA-DE-DOUTORADO","DADOS-BASICOS-DA-PARTICIPACAO-EM-BANCA-DE-DOUTORADO","DETALHAMENTO-DA-PARTICIPACAO-EM-BANCA-DE-DOUTORADO"],"fields":{"NATUREZA":[1,[]],"TITULO":[1,[]],"ANO":[1,[]],"PAIS":[1,[]],"IDIOMA":[1,[]],"HOME-PAGE":[1,[]],"DOI":[1,[]],"NOME-DO-CANDIDATO":[2,[]],"NOME-INSTITUICAO":[2,[]],"NOME-ORGAO":[2,[]],"NOME-CURSO":[2,[]]},"title":"TITULO","year":"ANO","required":["NOME-DO-CANDIDATO","NOME-INSTITUICAO"],"venue":"","seq":"SEQUENCIA-PRODUCAO","people":"PARTICIPANTE-BANCA"},"PARTICIPACAO-EM-BANCA-DE-EXAME-QUALIFICACAO":{"op":["CRIAR_BANCA"],"label":"Banca · Qualificação","path":["DADOS-COMPLEMENTARES","PARTICIPACAO-EM-BANCA-TRABALHOS-CONCLUSAO","PARTICIPACAO-EM-BANCA-DE-EXAME-QUALIFICACAO"],"nodes":["PARTICIPACAO-EM-BANCA-DE-EXAME-QUALIFICACAO","DADOS-BASICOS-DA-PARTICIPACAO-EM-BANCA-DE-EXAME-QUALIFICACAO","DETALHAMENTO-DA-PARTICIPACAO-EM-BANCA-DE-EXAME-QUALIFICACAO"],"fields":{"NATUREZA":[1,[]],"TITULO":[1,[]],"ANO":[1,[]],"PAIS":[1,[]],"IDIOMA":[1,[]],"HOME-PAGE":[1,[]],"DOI":[1,[]],"NOME-DO-CANDIDATO":[2,[]],"NOME-INSTITUICAO":[2,[]],"NOME-ORGAO":[2,[]],"NOME-CURSO":[2,[]]},"title":"TITULO","year":"ANO","required":["NOME-DO-CANDIDATO","NOME-INSTITUICAO"],"venue":"","seq":"SEQUENCIA-PRODUCAO","people":"PARTICIPANTE-BANCA"},"PARTICIPACAO-EM-BANCA-DE-APERFEICOAMENTO-ESPECIALIZACAO":{"op":["CRIAR_BANCA"],"label":"Banca · Aperfeiçoamento ou especialização","path":["DADOS-COMPLEMENTARES","PARTICIPACAO-EM-BANCA-TRABALHOS-CONCLUSAO","PARTICIPACAO-EM-BANCA-DE-APERFEICOAMENTO-ESPECIALIZACAO"],"nodes":["PARTICIPACAO-EM-BANCA-DE-APERFEICOAMENTO-ESPECIALIZACAO","DADOS-BASICOS-DA-PARTICIPACAO-EM-BANCA-DE-APERFEICOAMENTO-ESPECIALIZACAO","DETALHAMENTO-DA-PARTICIPACAO-EM-BANCA-DE-APERFEICOAMENTO-ESPECIALIZACAO"],"fields":{"NATUREZA":[1,[]],"TITULO":[1,[]],"ANO":[1,[]],"PAIS":[1,[]],"IDIOMA":[1,[]],"HOME-PAGE":[1,[]],"DOI":[1,[]],"NOME-DO-CANDIDATO":[2,[]],"NOME-INSTITUICAO":[2,[]],"NOME-ORGAO":[2,[]],"NOME-CURSO":[2,[]]},"title":"TITULO","year":"ANO","required":["NOME-DO-CANDIDATO","NOME-INSTITUICAO"],"venue":"","seq":"SEQUENCIA-PRODUCAO","people":"PARTICIPANTE-BANCA"},"PARTICIPACAO-EM-BANCA-DE-GRADUACAO":{"op":["CRIAR_BANCA"],"label":"Banca · Graduação","path":["DADOS-COMPLEMENTARES","PARTICIPACAO-EM-BANCA-TRABALHOS-CONCLUSAO","PARTICIPACAO-EM-BANCA-DE-GRADUACAO"],"nodes":["PARTICIPACAO-EM-BANCA-DE-GRADUACAO","DADOS-BASICOS-DA-PARTICIPACAO-EM-BANCA-DE-GRADUACAO","DETALHAMENTO-DA-PARTICIPACAO-EM-BANCA-DE-GRADUACAO"],"fields":{"NATUREZA":[1,[]],"TITULO":[1,[]],"ANO":[1,[]],"PAIS":[1,[]],"IDIOMA":[1,[]],"HOME-PAGE":[1,[]],"DOI":[1,[]],"NOME-DO-CANDIDATO":[2,[]],"NOME-INSTITUICAO":[2,[]],"NOME-ORGAO":[2,[]],"NOME-CURSO":[2,[]]},"title":"TITULO","year":"ANO","required":["NOME-DO-CANDIDATO","NOME-INSTITUICAO"],"venue":"","seq":"SEQUENCIA-PRODUCAO","people":"PARTICIPANTE-BANCA"},"OUTRAS-PARTICIPACOES-EM-BANCA":{"op":["CRIAR_BANCA"],"label":"Banca · Outra banca","path":["DADOS-COMPLEMENTARES","PARTICIPACAO-EM-BANCA-TRABALHOS-CONCLUSAO","OUTRAS-PARTICIPACOES-EM-BANCA"],"nodes":["OUTRAS-PARTICIPACOES-EM-BANCA","DADOS-BASICOS-DE-OUTRAS-PARTICIPACOES-EM-BANCA","DETALHAMENTO-DE-OUTRAS-PARTICIPACOES-EM-BANCA"],"fields":{"NATUREZA":[1,[]],"TIPO":[1,[]],"TITULO":[1,[]],"ANO":[1,[]],"PAIS":[1,[]],"IDIOMA":[1,[]],"HOME-PAGE":[1,[]],"DOI":[1,[]],"NOME-DO-CANDIDATO":[2,[]],"NOME-INSTITUICAO":[2,[]],"NOME-ORGAO":[2,[]],"NOME-CURSO":[2,[]]},"title":"TITULO","year":"ANO","required":["NOME-DO-CANDIDATO","NOME-INSTITUICAO"],"venue":"","seq":"SEQUENCIA-PRODUCAO","people":"PARTICIPANTE-BANCA"},"ORIENTACOES-CONCLUIDAS-PARA-MESTRADO":{"op":["CRIAR_OU_ATUALIZAR_ORIENTACAO"],"label":"Orientação concluída · Mestrado","path":["OUTRA-PRODUCAO","ORIENTACOES-CONCLUIDAS","ORIENTACOES-CONCLUIDAS-PARA-MESTRADO"],"nodes":["ORIENTACOES-CONCLUIDAS-PARA-MESTRADO","DADOS-BASICOS-DE-ORIENTACOES-CONCLUIDAS-PARA-MESTRADO","DETALHAMENTO-DE-ORIENTACOES-CONCLUIDAS-PARA-MESTRADO"],"fields":{"NATUREZA":[1,[]],"TIPO":[1,["ACADEMICO","PROFISSIONALIZANTE","NAO_INFORMADO"]],"TITULO":[1,[]],"ANO":[1,[]],"PAIS":[1,[]],"IDIOMA":[1,[]],"HOME-PAGE":[1,[]],"FLAG-RELEVANCIA":[1,["SIM","NAO"]],"DOI":[1,[]],"TIPO-DE-ORIENTACAO":[2,["ORIENTADOR_PRINCIPAL","CO_ORIENTADOR"]],"NOME-DO-ORIENTADO":[2,[]],"NOME-DA-INSTITUICAO":[2,[]],"NOME-ORGAO":[2,[]],"NOME-DO-CURSO":[2,[]],"FLAG-BOLSA":[2,[]],"NOME-DA-AGENCIA":[2,[]],"NUMERO-DE-PAGINAS":[2,[]]},"title":"TITULO","year":"ANO","required":["NOME-DO-ORIENTADO","NOME-DA-INSTITUICAO","TIPO-DE-ORIENTACAO"],"venue":"","seq":"SEQUENCIA-PRODUCAO","people":""},"ORIENTACOES-CONCLUIDAS-PARA-DOUTORADO":{"op":["CRIAR_OU_ATUALIZAR_ORIENTACAO"],"label":"Orientação concluída · Doutorado","path":["OUTRA-PRODUCAO","ORIENTACOES-CONCLUIDAS","ORIENTACOES-CONCLUIDAS-PARA-DOUTORADO"],"nodes":["ORIENTACOES-CONCLUIDAS-PARA-DOUTORADO","DADOS-BASICOS-DE-ORIENTACOES-CONCLUIDAS-PARA-DOUTORADO","DETALHAMENTO-DE-ORIENTACOES-CONCLUIDAS-PARA-DOUTORADO"],"fields":{"NATUREZA":[1,[]],"TITULO":[1,[]],"ANO":[1,[]],"PAIS":[1,[]],"IDIOMA":[1,[]],"HOME-PAGE":[1,[]],"FLAG-RELEVANCIA":[1,["SIM","NAO"]],"DOI":[1,[]],"TIPO-DE-ORIENTACAO":[2,["ORIENTADOR_PRINCIPAL","CO_ORIENTADOR"]],"NOME-DO-ORIENTADO":[2,[]],"NOME-DA-INSTITUICAO":[2,[]],"NOME-ORGAO":[2,[]],"NOME-DO-CURSO":[2,[]],"FLAG-BOLSA":[2,[]],"NOME-DA-AGENCIA":[2,[]],"NUMERO-DE-PAGINAS":[2,[]]},"title":"TITULO","year":"ANO","required":["NOME-DO-ORIENTADO","NOME-DA-INSTITUICAO","TIPO-DE-ORIENTACAO"],"venue":"","seq":"SEQUENCIA-PRODUCAO","people":""},"OUTRAS-ORIENTACOES-CONCLUIDAS":{"op":["CRIAR_OU_ATUALIZAR_ORIENTACAO"],"label":"Orientação concluída · Outra orientação","path":["OUTRA-PRODUCAO","ORIENTACOES-CONCLUIDAS","OUTRAS-ORIENTACOES-CONCLUIDAS"],"nodes":["OUTRAS-ORIENTACOES-CONCLUIDAS","DADOS-BASICOS-DE-OUTRAS-ORIENTACOES-CONCLUIDAS","DETALHAMENTO-DE-OUTRAS-ORIENTACOES-CONCLUIDAS"],"fields":{"NATUREZA":[1,["MONOGRAFIA_DE_CONCLUSAO_DE_CURSO_APERFEICOAMENTO_E_ESPECIALIZACAO","TRABALHO_DE_CONCLUSAO_DE_CURSO_GRADUACAO","INICIACAO_CIENTIFICA","ORIENTACAO-DE-OUTRA-NATUREZA"]],"TIPO":[1,[]],"TITULO":[1,[]],"ANO":[1,[]],"PAIS":[1,[]],"IDIOMA":[1,[]],"HOME-PAGE":[1,[]],"FLAG-RELEVANCIA":[1,["SIM","NAO"]],"DOI":[1,[]],"NOME-DO-ORIENTADO":[2,[]],"NOME-DA-INSTITUICAO":[2,[]],"NOME-ORGAO":[2,[]],"NOME-DO-CURSO":[2,[]],"FLAG-BOLSA":[2,[]],"NOME-DA-AGENCIA":[2,[]],"TIPO-DE-ORIENTACAO-CONCLUIDA":[2,[]],"NUMERO-DE-PAGINAS":[2,[]]},"title":"TITULO","year":"ANO","required":["NOME-DO-ORIENTADO","NOME-DA-INSTITUICAO","NATUREZA"],"venue":"","seq":"SEQUENCIA-PRODUCAO","people":""}},"order":{"CURRICULO-VITAE":["DADOS-GERAIS","PRODUCAO-BIBLIOGRAFICA","PRODUCAO-TECNICA","OUTRA-PRODUCAO","DADOS-COMPLEMENTARES"],"PRODUCAO-BIBLIOGRAFICA":["TRABALHOS-EM-EVENTOS","ARTIGOS-PUBLICADOS","LIVROS-E-CAPITULOS","TEXTOS-EM-JORNAIS-OU-REVISTAS","DEMAIS-TIPOS-DE-PRODUCAO-BIBLIOGRAFICA","ARTIGOS-ACEITOS-PARA-PUBLICACAO"],"ARTIGOS-PUBLICADOS":["ARTIGO-PUBLICADO"],"LIVROS-E-CAPITULOS":["LIVROS-PUBLICADOS-OU-ORGANIZADOS","CAPITULOS-DE-LIVROS-PUBLICADOS"],"LIVROS-PUBLICADOS-OU-ORGANIZADOS":["LIVRO-PUBLICADO-OU-ORGANIZADO"],"CAPITULOS-DE-LIVROS-PUBLICADOS":["CAPITULO-DE-LIVRO-PUBLICADO"],"TRABALHOS-EM-EVENTOS":["TRABALHO-EM-EVENTOS"],"TEXTOS-EM-JORNAIS-OU-REVISTAS":["TEXTO-EM-JORNAL-OU-REVISTA"],"DEMAIS-TIPOS-DE-PRODUCAO-BIBLIOGRAFICA":["OUTRA-PRODUCAO-BIBLIOGRAFICA","PARTITURA-MUSICAL","PREFACIO-POSFACIO","TRADUCAO"],"PRODUCAO-TECNICA":["CULTIVAR-REGISTRADA","SOFTWARE","PATENTE","CULTIVAR-PROTEGIDA","DESENHO-INDUSTRIAL","MARCA","TOPOGRAFIA-DE-CIRCUITO-INTEGRADO","PRODUTO-TECNOLOGICO","PROCESSOS-OU-TECNICAS","TRABALHO-TECNICO","DEMAIS-TIPOS-DE-PRODUCAO-TECNICA"],"DEMAIS-TIPOS-DE-PRODUCAO-TECNICA":["APRESENTACAO-DE-TRABALHO","CARTA-MAPA-OU-SIMILAR","CURSO-DE-CURTA-DURACAO-MINISTRADO","DESENVOLVIMENTO-DE-MATERIAL-DIDATICO-OU-INSTRUCIONAL","EDITORACAO","MANUTENCAO-DE-OBRA-ARTISTICA","MAQUETE","ORGANIZACAO-DE-EVENTO","PROGRAMA-DE-RADIO-OU-TV","RELATORIO-DE-PESQUISA","MIDIA-SOCIAL-WEBSITE-BLOG","OUTRA-PRODUCAO-TECNICA"],"DADOS-GERAIS":["RESUMO-CV","OUTRAS-INFORMACOES-RELEVANTES","ENDERECO","FORMACAO-ACADEMICA-TITULACAO","ATUACOES-PROFISSIONAIS","AREAS-DE-ATUACAO","IDIOMAS","PREMIOS-TITULOS","LICENCAS"],"PREMIOS-TITULOS":["PREMIO-TITULO"],"DADOS-COMPLEMENTARES":["FORMACAO-COMPLEMENTAR","PARTICIPACAO-EM-BANCA-TRABALHOS-CONCLUSAO","PARTICIPACAO-EM-BANCA-JULGADORA","PARTICIPACAO-EM-EVENTOS-CONGRESSOS","ORIENTACOES-EM-ANDAMENTO","INFORMACOES-ADICIONAIS-INSTITUICOES","INFORMACOES-ADICIONAIS-CURSOS"],"FORMACAO-COMPLEMENTAR":["FORMACAO-COMPLEMENTAR-DE-EXTENSAO-UNIVERSITARIA","MBA","FORMACAO-COMPLEMENTAR-CURSO-DE-CURTA-DURACAO","OUTROS"],"PARTICIPACAO-EM-EVENTOS-CONGRESSOS":["PARTICIPACAO-EM-CONGRESSO","PARTICIPACAO-EM-FEIRA","PARTICIPACAO-EM-SEMINARIO","PARTICIPACAO-EM-SIMPOSIO","PARTICIPACAO-EM-OFICINA","PARTICIPACAO-EM-ENCONTRO","PARTICIPACAO-EM-EXPOSICAO","PARTICIPACAO-EM-OLIMPIADA","OUTRAS-PARTICIPACOES-EM-EVENTOS-CONGRESSOS"],"PARTICIPACAO-EM-BANCA-TRABALHOS-CONCLUSAO":["PARTICIPACAO-EM-BANCA-DE-MESTRADO","PARTICIPACAO-EM-BANCA-DE-DOUTORADO","PARTICIPACAO-EM-BANCA-DE-EXAME-QUALIFICACAO","PARTICIPACAO-EM-BANCA-DE-APERFEICOAMENTO-ESPECIALIZACAO","PARTICIPACAO-EM-BANCA-DE-GRADUACAO","OUTRAS-PARTICIPACOES-EM-BANCA"],"OUTRA-PRODUCAO":["PRODUCAO-ARTISTICA-CULTURAL","ORIENTACOES-CONCLUIDAS","DEMAIS-TRABALHOS"],"ORIENTACOES-CONCLUIDAS":["ORIENTACOES-CONCLUIDAS-PARA-MESTRADO","ORIENTACOES-CONCLUIDAS-PARA-DOUTORADO","ORIENTACOES-CONCLUIDAS-PARA-POS-DOUTORADO","OUTRAS-ORIENTACOES-CONCLUIDAS"]}};

// Conversão local. Não depende de conexão nem de autenticação no CNPq.
const {maps,order}=model;
const clean=x=>typeof x==='string'||Number.isFinite(x)?String(x).trim():'';
const canonical=x=>clean(x).normalize('NFC').replace(/\s+/g,' ').toLocaleLowerCase('pt-BR');
const key=x=>canonical(x).normalize('NFD').replace(/\p{M}/gu,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const normDOI=x=>clean(x).replace(/^https?:\/\/(dx\.)?doi\.org\//i,'').replace(/^doi:\s*/i,'').toLowerCase();
const goodDOI=x=>/^10\.\d{4,9}\/[^\s<>"\u0000-\u001f]+$/i.test(x);
const pick=(obj,k)=>Object.hasOwn(obj,k)?obj[k]:null;
const all=(n,t)=>Array.from(n.getElementsByTagName(t));
const first=(el,k)=>Array.from(el.children).find(n=>n.tagName===k);
const attr=(n,k)=>clean(n?.getAttribute(k));
function requireThat(v,msg){if(!v)throw new Error(msg)}
function articleKey(article){
 const b=first(article,'DADOS-BASICOS-DO-ARTIGO'),d=first(article,'DETALHAMENTO-DO-ARTIGO');
 const authors=all(article,'AUTORES').map(a=>attr(a,'NOME-COMPLETO-DO-AUTOR')||attr(a,'NOME-PARA-CITACAO')).filter(Boolean);
 return JSON.stringify([attr(b,'TITULO-DO-ARTIGO'),attr(b,'ANO-DO-ARTIGO'),attr(d,'TITULO-DO-PERIODICO-OU-REVISTA'),attr(d,'ISSN'),...authors].map(canonical).concat(normDOI(attr(b,'DOI'))))
}
function decode(bytes){
 const header=new TextDecoder('ascii').decode(bytes.slice(0,320));
 let enc=header.match(/^\s*<\?xml[^>]*encoding\s*=\s*["']([^"']+)["']/i)?.[1]||'utf-8';
 requireThat(/^(utf-?8|windows-1252|iso-8859-1|latin-?1)$/i.test(enc),'Codificação desconhecida. Use o XML original extraído do ZIP da Plataforma Lattes.');
 try{return new TextDecoder(enc,{fatal:true}).decode(bytes)}
 catch{throw Error('Não foi possível ler os acentos. Selecione o XML original sem convertê-lo.')}
}
function parseXml(text,demonstration=false){
 requireThat(!/<!ENTITY|<\?xml-stylesheet|<!DOCTYPE[^>]*\[/i.test(text),'Definições internas de entidades e folhas de estilo externas não são aceitas.');
 const without=text.replace(/<!DOCTYPE\s+CURRICULO-VITAE(?:\s+SYSTEM\s+["'](?:\.\/)?(?:LMPLCurriculo|curriculo|CurriculoLattes)\.dtd["'])?\s*>/i,'');
 requireThat(!/<!DOCTYPE/i.test(without),'Referência de DTD não reconhecida. Use uma exportação original do Lattes.');
 const doc=new DOMParser().parseFromString(text,'application/xml');
 const root=doc.documentElement,dg=first(root,'DADOS-GERAIS');
 requireThat(!doc.querySelector('parsererror')&&root.tagName==='CURRICULO-VITAE'&&!root.namespaceURI&&dg&&attr(dg,'NOME-COMPLETO')&&root.querySelectorAll(':scope > DADOS-GERAIS').length===1,'XML inválido. É preciso o currículo completo, com os dados do titular.');
 requireThat(demonstration||attr(root,'SISTEMA-ORIGEM-XML')&&['NOME-EM-CITACOES-BIBLIOGRAFICAS','NACIONALIDADE','PERMISSAO-DE-DIVULGACAO'].every(k=>dg.hasAttribute(k)),'O currículo não contém os atributos básicos de uma exportação completa. Obtenha um XML novo do Lattes.');
 return doc
}
async function readSource(bytes,pack,demonstration=false){
 requireThat(pack?.schema==='lattes-assist.queue.v1.6'&&pack.cv&&Array.isArray(pack.operations),'Escolha o JSON gerado em 10. Fila → Exportar fila JSON. Um backup, um relatório ou o pacote de atualização não servem nesta etapa.');
 requireThat(pack.operations.length,'A Fila está vazia. Aprove uma operação no Lattes Assist e exporte a Fila novamente.');
 requireThat(pack.operations.length<=1000,'A Fila excede o limite de 1.000 operações desta edição.');
 requireThat(globalThis.crypto?.subtle,'Este navegador não consegue conferir o arquivo local. Abra a ferramenta em um navegador atualizado no computador.');
 const internalDemo=demonstration&&cv.revision==='demo-1.9.0'&&cv.lattesId==='0000000000000000'&&decode(bytes)===demoXml;
 const hash=internalDemo?'demo-1.9.0':Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
 const cv=pack.cv;
 requireThat(hash===cv.revision,'O XML difere do arquivo usado para formar a Fila. Use exatamente o mesmo .xml, sem editar, converter ou compactar. Se atualizou o currículo, confira a Fila na nova versão antes de exportar.');
 const doc=parseXml(decode(bytes),internalDemo),root=doc.documentElement,dg=first(root,'DADOS-GERAIS'),id=attr(root,'NUMERO-IDENTIFICADOR'),name=attr(dg,'NOME-COMPLETO');
 requireThat(/^\d{16}$/.test(id)&&id===cv.lattesId&&canonical(name)===canonical(cv.name),'Titular divergente ou sem identificador Lattes confirmado. Confira a conta e o XML original.');
 const ctx={doc,hash,name,id,internalDemo,demo:/^0+$/.test(id),seen:new Set(),rows:[],owner:'id:'+id,ids:new Set()};
 for(const node of doc.querySelectorAll('[DOI]'))if(attr(node,'DOI'))ctx.seen.add('doi:'+normDOI(attr(node,'DOI')));
 for(const [tag,m] of Object.entries(maps))for(const n of all(doc,tag)){
  const b=m.nodes.length>1?first(n,m.nodes[1]):n;
  if(attr(b,m.title))ctx.seen.add(recordKey(m,attr(b,m.title),attr(b,m.year)));
 }
 const repeated=new Set();
 for(const q of pack.operations){if(ctx.ids.has(q?.id))repeated.add(q?.id);ctx.ids.add(q?.id)}
 ctx.rows=pack.operations.map((q,i)=>makeRow(ctx,q,i,repeated));
 return ctx
}
function recordKey(m,title,year){
 const group=m.people==='PARTICIPANTE-DE-EVENTOS-CONGRESSOS'?'evento':m.people==='PARTICIPANTE-BANCA'?'banca':m.nodes[0];
 return group+'|'+key(title)+'|'+clean(year)
}
function makeRow(ctx,q,i,repeated){
 const r={i,q,selected:false,title:clean(q?.title),reason:'',options:[],values:{},choice:''};
 function skip(msg){r.reason=msg;return r}
 if(!clean(q?.id)||repeated.has(q.id)||!r.title||!q.patch||typeof q.patch!=='object')return skip('Registro sem identificação única, título ou dados.');
 if(q.binding?.legacy||q.binding?.owner!==ctx.owner||q.binding?.revision!==ctx.hash)return skip('O titular ou a versão do XML mudou. Confira e aprove de novo.');
 if(!clean(q.approvedAt)||!Number.isFinite(Date.parse(q.approvedAt))||!['pending','approved'].includes(q.status))return skip('Sem aprovação válida na Fila ativa.');
 if(q.operation==='VINCULAR_EVIDENCIA_A_REGISTRO')return skip('Vínculo de comprovante. Permanece no Lattes Assist, sem criar outro registro.');
 if(q.operation==='ATUALIZAR_ARTIGO'){
  const doi=normDOI(q.patch.doi);
  if(!goodDOI(doi)||!q.binding.article||q.patch.classification?.key&&q.patch.classification.key!=='ARTIGO')return skip('DOI inválido ou artigo sem identificação segura.');
  const articles=all(ctx.doc,'ARTIGO-PUBLICADO'),matched=articles.filter(n=>articleKey(n)===q.binding.article);
  if(matched.length!==1)return skip('Não há um único artigo com a identidade aprovada.');
  const target=first(matched[0],'DADOS-BASICOS-DO-ARTIGO');
  if(!target||attr(target,'DOI')||canonical(attr(target,'TITULO-DO-ARTIGO'))!==canonical(r.title))return skip('O artigo já tem DOI ou o título diverge. Verifique o original.');
  r.doi=doi;r.article=articles.indexOf(matched[0]);return r
 }
 if(q.targetId)return skip('Alteração de um registro existente. Faça a revisão individual no Lattes.');
 r.options=Object.keys(maps).filter(t=>maps[t].op.includes(q.operation));
 if(!r.options.length)return skip('Sem correspondência segura para esta operação. Use o preenchimento guiado do menu 11.');
 if(r.options.length===1&&q.patch.classification?.subtype&&q.patch.classification.subtype!==r.options[0])return skip('Classificação e operação divergentes. Reclassifique na Fila.');
 if(r.options.length===1)setType(r,r.options[0]);
 return r
}
function setType(r,tag){
 r.choice=r.options.includes(tag)?tag:'';r.selected=false;
 const v=r.values=Object.create(null);
 if(!r.choice)return;
 const m=maps[r.choice],p=r.q.patch,f=p.fields||{};
 const single=a=>Array.isArray(a)&&a.length===1?clean(a[0]):'';
 const put=(k,val)=>{if(k&&Object.hasOwn(m.fields,k)&&clean(val))v[k]=clean(val)};
 put(m.title,r.title);put(m.year,clean(p.year)||single(f.years));put(m.venue,p.venue);
 put('DOI',normDOI(p.doi||f.doi||single(f.dois)));put('ISSN',p.issn||f.issn);put('ISBN',p.isbn||f.isbn);
 put('CARGA-HORARIA',f.workload);put('VOLUME',p.volume);put('FASCICULO',p.issue);put('PAGINA-INICIAL',p.pageStart);put('PAGINA-FINAL',p.pageEnd);
 for(const name of ['NOME-DA-INSTITUICAO','NOME-INSTITUICAO','INSTITUICAO-PROMOTORA','NOME-DA-ENTIDADE-PROMOTORA'])put(name,single(f.institutions));
 if(m.people&&Array.isArray(p.authors))v.people=p.authors.map(clean).filter(Boolean).join('\n')
}
const names={'DOI':'DOI','ISSN':'ISSN','ISSN-ISBN':'ISSN ou ISBN','ISBN':'ISBN','FLAG-BOLSA':'Bolsa','FLAG-DIVULGACAO-CIENTIFICA':'Divulgação científica','FLAG-RELEVANCIA':'Destaque','FLAG-POTENCIAL-INOVACAO':'Potencial de inovação','DATA-DE-PUBLICACAO':'Data de publicação (DDMMAAAA)','TIPO-PARTICIPACAO':'Tipo de participação','FORMA-PARTICIPACAO':'Forma de participação','NOME-CURSO':'Nome do curso','NOME-INSTITUICAO':'Nome da instituição','NOME-ORGAO':'Nome do órgão','HOME-PAGE-DO-TRABALHO':'Endereço web','HOME-PAGE':'Endereço web','FASCICULO':'Fascículo'};
function label(k){
 return names[k]||k.toLowerCase().replace(/-/g,' ').replace(/\b(capitulo|titulo|instituicao|edicao|premiacao|numero|pagina|pais|divulgacao|orientacao|classificacao|periodico|serie|conclusao|inicio|realizacao|citacao|apresentacao|nivel|agencia|horaria|relatorio|publicacao|revisao|orgao)\b/g,x=>({capitulo:'capítulo',titulo:'título',instituicao:'instituição',edicao:'edição',premiacao:'premiação',numero:'número',pagina:'página',pais:'país',divulgacao:'divulgação',orientacao:'orientação',classificacao:'classificação',periodico:'periódico',serie:'série',conclusao:'conclusão',inicio:'início',realizacao:'realização',citacao:'citação',apresentacao:'apresentação',nivel:'nível',agencia:'agência',horaria:'horária',relatorio:'relatório',publicacao:'publicação',revisao:'revisão',orgao:'órgão'})[x]).replace(/^./,x=>x.toUpperCase())
}
const participants=r=>clean(r.values.people).split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
const pLabel=m=>m.people==='AUTORES'?'Autoria completa, na ordem da publicação':'Participantes, na ordem do registro';
function validateRow(ctx,r){
 r.keys=[];
 if(r.reason)return r.reason;
 if(r.doi){r.keys.push('doi:'+r.doi,'alvo:'+r.article)}
 else {
  if(!r.choice)return 'Escolha a categoria conforme o comprovante.';
  const m=maps[r.choice],v=r.values;
  const missing=[m.title,m.year,...m.required].filter(k=>!clean(v[k])).map(label);
  if(m.people&&!participants(r).length)missing.push(pLabel(m));
  if(missing.length)return 'Complete os campos em destaque. '+missing.join(' · ')+'.';
  if(m.people&&participants(r).some(name=>!key(name)))return 'Informe um nome completo por linha.';
  if(m.people&&new Set(participants(r).map(key)).size!==participants(r).length)return 'Confira os nomes repetidos entre os participantes.';
  for(const [k,[,choices]] of Object.entries(m.fields)){
   const value=clean(v[k]);if(!value)continue;
   if(choices.length&&!choices.includes(value))return 'Confira a opção em '+label(k)+'.';
   if(k.startsWith('ANO')&&!/^[12]\d{3}$/.test(value))return 'Informe o ano com quatro algarismos.';
   if(k==='DATA-DE-PUBLICACAO'){
    const [,d,o,y]=value.match(/^(\d\d)(\d\d)(\d{4})$/)||[],date=new Date(Date.UTC(+y,+o-1,+d));
    if(date.getUTCFullYear()!==+y||date.getUTCMonth()+1!==+o||date.getUTCDate()!==+d||y!==v[m.year])return 'Data de publicação inválida ou diferente do ano informado.'
   }
   if(k==='DOI'&&!goodDOI(normDOI(value)))return 'Confira o DOI.';
   if(k==='ISSN'&&!/^\d{7}[\dX]$/i.test(value.replace(/[-\s]/g,'')))return 'Confira os oito caracteres do ISSN.';
   if(k==='ISBN'&&!/^(\d{9}[\dX]|\d{13})$/i.test(value.replace(/[-\s]/g,'')))return 'Confira o ISBN de 10 ou 13 caracteres.';
  }
  if(v['STATUS-DO-CURSO']==='EM_ANDAMENTO'&&v['ANO-DE-CONCLUSAO'])return 'Confira o ano de conclusão. O curso consta como em andamento.';
  if(v['STATUS-DO-CURSO']==='CONCLUIDO'&&!(+v['ANO-DE-CONCLUSAO']>=+v[m.year]))return 'Complete o ano de conclusão em Mais campos e confira a ordem das datas.';
  if(Object.values(v).some(t=>/[\x00-\x08\x0b\x0c\x0e-\x1f\ufffe\uffff]/u.test(t)))return 'Há um caractere inválido nos campos.';
  r.keys.push(recordKey(m,v[m.title],v[m.year]));
  if(clean(v.DOI))r.keys.push('doi:'+normDOI(v.DOI));
 }
 if(r.keys.some(k=>ctx.seen.has(k)))return 'Há coincidência de DOI ou de título, tipo e ano no XML. Evite duplicar o registro.';
 return ''
}
function evaluate(ctx){
 const used=new Set();
 for(const r of ctx.rows){
  r.error=validateRow(ctx,r);
  if(r.error)r.selected=false;
  if(r.selected){
   if(r.keys.some(k=>used.has(k))){r.selected=false;continue}
   r.keys.forEach(k=>used.add(k))
  }
 }
 for(const r of ctx.rows)if(!r.selected&&!r.error&&r.keys.some(k=>used.has(k)))r.error='Conflito com outra seleção. Confira o DOI, o título e o destino.';
 return ctx.rows.filter(r=>r.selected)
}

// As alterações são feitas em um clone descartável do XML. Preserva os demais campos.
function place(parent,tag,repeating){
 const siblings=Array.from(parent.children),existing=siblings.filter(e=>e.tagName===tag);
 if(!repeating&&existing.length){
  requireThat(existing.length===1,'Há vários grupos '+tag+'. Confira a estrutura do XML antes de incluir um item.');
  return existing[0]
 }
 const schema=order[parent.tagName],index=schema?.indexOf(tag);
 requireThat(index>=0,'Caminho de inclusão não reconhecido.');
 const before=siblings.find(node=>schema.indexOf(node.tagName)>index);
 return parent.insertBefore(parent.ownerDocument.createElement(tag),before||null)
}
function compose(ctx){
 const earlier=ctx.rows.filter(r=>r.selected),chosen=evaluate(ctx);
 requireThat(chosen.length&&earlier.length===chosen.length,'A seleção mudou. Faça a conferência antes de gerar a cópia.');
 const xml=ctx.doc.cloneNode(true),root=xml.documentElement;
 let seq=0,formation=0;
 for(const e of xml.querySelectorAll('[SEQUENCIA-PRODUCAO]'))seq=Math.max(seq,Number(attr(e,'SEQUENCIA-PRODUCAO'))||0);
 for(const e of xml.querySelectorAll('[SEQUENCIA-FORMACAO]'))formation=Math.max(formation,Number(attr(e,'SEQUENCIA-FORMACAO'))||0);
 const targets=all(xml,'ARTIGO-PUBLICADO');
 const undo=[];
 for(const r of chosen){
  if(r.doi){
   const a=targets[r.article],n=first(a,'DADOS-BASICOS-DO-ARTIGO');
   requireThat(articleKey(a)===r.q.binding.article&&!attr(n,'DOI'),'O registro do DOI diverge da fonte.');
   const original=n.getAttribute('DOI');n.setAttribute('DOI',r.doi);
   undo.push(()=>original===null?n.removeAttribute('DOI'):n.setAttribute('DOI',original));continue;
  }
  const v=r.values,m=maps[r.choice];let item=root;
  for(const tag of m.path){
   const parent=item;item=place(item,tag,tag===r.choice);
   if(tag===r.choice||!firstOriginal(ctx.doc,m.path,tag)){const inserted=item;undo.push(()=>inserted.remove())}
  }
  if(m.seq)item.setAttribute(m.seq,String(m.seq==='SEQUENCIA-FORMACAO'?++formation:++seq));
  const nodes=[item,...m.nodes.slice(1).map(t=>item.appendChild(xml.createElement(t)))];
  for(const [k,[index]] of Object.entries(m.fields)){
   let value=clean(v[k]);if(!value)continue;
   if(k==='DOI')value=normDOI(value);
   if(k==='ISSN'||k==='ISBN')value=value.replace(/[-\s]/g,'').toUpperCase();
   nodes[index].setAttribute(k,value)
  }
  if(m.people){
   const suffix={AUTORES:'DO-AUTOR','PARTICIPANTE-BANCA':'DO-PARTICIPANTE-DA-BANCA','PARTICIPANTE-DE-EVENTOS-CONGRESSOS':'DO-PARTICIPANTE-DE-EVENTOS-CONGRESSOS'}[m.people];
   for(const [i,name] of participants(r).entries()){
    const e=item.appendChild(xml.createElement(m.people));
    e.setAttribute('NOME-COMPLETO-'+suffix,name);e.setAttribute(m.people==='AUTORES'?'ORDEM-DE-AUTORIA':'ORDEM-PARTICIPANTE',String(i+1));
    if(canonical(name)===canonical(ctx.name)&&!ctx.demo){
     e.setAttribute('NRO-ID-CNPQ',ctx.id);
     const cite=attr(first(root,'DADOS-GERAIS'),'NOME-EM-CITACOES-BIBLIOGRAFICAS');
     if(cite&&!cite.includes(';'))e.setAttribute('NOME-PARA-CITACAO-'+suffix,cite)
    }
   }
  }
 }
 const serial=new XMLSerializer(),raw=serial.serializeToString(xml).replace(/^<\?xml\s[^?]*\?>\s*/,'');
 const latin=raw.replace(/[^\u0000-\u007f\u00a0-\u00ff]/gu,c=>'&#'+c.codePointAt(0)+';');
 const bytes=Uint8Array.from('<?xml version="1.0" encoding="ISO-8859-1"?>\n'+latin,c=>c.charCodeAt(0));
 const readBack=parseXml(decode(bytes),ctx.internalDemo);
 requireThat(readBack.documentElement.isEqualNode(root),'A codificação não preservou todos os campos. O arquivo não foi gravado.');
 for(const act of undo.reverse())act();
 requireThat(root.isEqualNode(ctx.doc.documentElement),'Houve mudança fora da seleção. O arquivo não foi gravado.');
 return bytes
}
function firstOriginal(doc,path,stop){
 let n=doc.documentElement;
 for(const tag of path){n=first(n,tag);if(!n||tag===stop)return n}
}
function report(ctx){
 const selected=evaluate(ctx);
 return ['Lattes Assist 2.0 • Conferência da cópia XML',ctx.demo?'DEMONSTRAÇÃO. Não envie ao CNPq.':'Arquivo particular. Não compartilhe o currículo.',
 'Itens selecionados para o XML: '+selected.length+' de '+ctx.rows.length+'.',
 'Releitura e comparação locais. A aceitação pelo CNPq depende do importador.','',
 ...ctx.rows.map((r,i)=>[(i+1)+'. '+r.title,
 r.selected?'Selecionado • '+(r.doi?'DOI de artigo':maps[r.choice].label):'Fora da cópia • '+(r.error||'Sem seleção.'),
 ...(r.selected?(r.doi?['DOI '+r.doi]:Object.entries(r.values).filter(([,v])=>clean(v)).map(([k,v])=>(k==='people'?pLabel(maps[r.choice]):label(k))+' • '+clean(v).replace(/\n/g,' / '))):[])].join('\n'))].join('\r\n\r\n')
}

function mount(host,bridge){
 const sh=host.attachShadow({mode:'open'});sh.innerHTML='<style>'+styles+'</style>'+template;
 const get=id=>sh.getElementById(id);
 const el=(parent,tag,text='',cls='')=>{const x=document.createElement(tag);x.textContent=text;if(cls)x.className=cls;parent.append(x);return x};
 let ctx=null,generation=0;
 const note=(id,msg='',bad=false)=>{const e=get(id);e.hidden=!msg;e.textContent=msg;e.classList.toggle('bad',bad)};
 function clear(){
  generation++;ctx=null;get('inputs').hidden=false;get('work').hidden=get('finish').hidden=true;
  for(const id of ['chosen','rows','holder','totals'])get(id).replaceChildren();
  note('message');note('feedback');get('check').disabled=false;get('confirm').checked=false;get('download').disabled=true
 }
 function reset(){get('xml').value='';clear()}
 function current(){return bridge.valid()}
 function write(filename,data,type){
  return bridge.write(filename,data,type);
 }
 function field(block,r,k,required){
  const m=maps[r.choice],who=k==='people',choices=who?[]:m.fields[k][1],v=r.values;
  const text=who?pLabel(m):label(k),lab=el(block,'label',text+(required?' *':''),who||k===m.title?'wide':'');
  const input=el(lab,who?'textarea':choices.length?'select':'input');
  if(choices.length){input.add(new Option('Escolha uma opção',''));for(const entry of choices)input.add(new Option(entry.replace(/_/g,' '),entry))}
  input.autocomplete='off';input.required=required;input.value=clean(v[k]);input.dataset.field=k;
  if(who)el(lab,'small','Um nome completo por linha. Se o nome coincidir com o do titular, o registro recebe seu identificador Lattes e, quando houver uma só forma de citação, esse nome bibliográfico.');
  if(k===m.title)input.readOnly=true;
  input.oninput=()=>{v[k]=input.value;r.selected=false;refresh()}
 }
 function controls(r,box){
  const v=r.values,m=maps[r.choice];box.replaceChildren();
  if(!m)return;
  const required=[m.title,m.year,...m.required];if(m.people)required.push('people');
  const primary=el(box,'div','','grid');
  for(const k of required)field(primary,r,k,true);
  const optional=Object.keys(m.fields).filter(k=>!required.includes(k)&&k!=='FORMATO-DATA-DE-PUBLICACAO');
  for(const k of optional.filter(k=>v[k]||k==='DOI'))field(primary,r,k,false);
  const extra=optional.filter(k=>!v[k]&&k!=='DOI');
  if(extra.length){const detail=el(box,'details','','more');el(detail,'summary','Mais campos do registro');const grid=el(detail,'div','','grid');for(const k of extra)field(grid,r,k,false)}
 }
 function card(r){
  const row=el(get('rows'),'details','','item'),head=el(row,'summary',(r.i+1)+'. '+(r.title||'Sem título')),status=el(head,'small','','status'),body=el(row,'div','','fields');
  if(r.doi)el(body,'p','Preencher somente o DOI em branco com '+r.doi+'. A identificação foi conferida com os dados do artigo no XML.');
  if(r.options.length){
   if(r.q.operation==='CRIAR_FORMACAO_COMPLEMENTAR')el(body,'p','Selecione apenas se o documento comprova um curso de curta duração. Outras modalidades exigem preenchimento individual.');
   if(r.options.length>1){
    if(r.q.operation==='CRIAR_OU_ATUALIZAR_ORIENTACAO'||r.q.operation==='CRIAR_OU_ATUALIZAR_PRODUCAO')el(body,'p','Este caminho inclui um registro novo. Se for uma atualização ou uma orientação em andamento, deixe o item fora da seleção.');
    const label=el(body,'label','Categoria comprovada *'),select=el(label,'select');
    select.add(new Option('Escolha a categoria',''));
    for(const t of r.options)select.add(new Option(maps[t].label,t));
    const box=el(body,'div');select.onchange=()=>{setType(r,select.value);controls(r,box);refresh()}
   }else controls(r,el(body,'div'))
  }
  const line=el(body,'div','','explain'),lab=el(body,'label','','tick'),tick=el(lab,'input');tick.type='checkbox';tick.autocomplete='off';el(lab,'span','Incluir na cópia');
  lab.hidden=!!r.reason;
  tick.onchange=()=>{r.selected=tick.checked;refresh()};
  r.ui={row,status,line,tick}
 }
 function refresh(){
  const selected=evaluate(ctx),n=selected.length;
  note('feedback');get('confirm').checked=false;get('download').disabled=true;
  for(const r of ctx.rows){
   const u=r.ui;
   u.row.classList.toggle('chosen',r.selected);
   u.status.textContent=(r.doi?'Correção de DOI':r.choice?maps[r.choice].label:r.reason?'Fora da cópia':'Categoria pendente')+' • '+(r.selected?'selecionado':r.error?(r.reason?'ver motivo':'conferir'):'disponível');
   u.line.textContent=r.error||'Confira os dados antes de marcar a inclusão.';u.line.classList.toggle('pending',!!r.error);
   u.tick.disabled=!!r.error;u.tick.checked=r.selected;
  }
  const stats=get('totals');stats.replaceChildren();
  for(const text of ['Na Fila · '+ctx.rows.length,'Selecionados · '+n,'Fora da cópia · '+(ctx.rows.length-n)])el(stats,'span',text);
  get('summary').textContent=n?'A cópia preservará o restante do currículo. Confira as operações selecionadas abaixo. O relatório também identifica os itens que ficarão de fora.':'Nenhuma alteração selecionada. Abra os itens acima para conferir os dados. Você pode baixar o relatório mesmo sem gerar o XML.';
  get('chosen').replaceChildren();
  for(const r of selected)el(get('chosen'),'li',r.doi?'Preencher DOI '+r.doi+' • '+r.title:'Incluir • '+maps[r.choice].label+' • '+r.title+' ('+r.values[maps[r.choice].year]+')');
  get('confirm').disabled=!n
 }
 async function start(automatic=false){
  clear();const g=generation;get('check').disabled=true;
  try{
   const pack=bridge.queue();
   const xml=automatic?await bridge.source():get('xml').files[0];
   if(g!==generation)return;
   if(!xml&&automatic){
    note('message','Selecione o mesmo arquivo XML usado nesta Fila. A seleção não altera o seu currículo.');
    return;
   }
   requireThat(xml,'Selecione o XML original do currículo.');
   requireThat(xml.size<64*1024*1024,'O arquivo excede o limite de 64 MiB desta edição.');
   const bytes=new Uint8Array(await xml.arrayBuffer());
   if(g!==generation)return;
   const result=await readSource(bytes,pack,bridge.isDemo);
   if(g!==generation)return;
   requireThat(current(),'A conta ou a Fila mudou. Reabra a exportação.');
   ctx=result;get('inputs').hidden=true;
   get('work').hidden=get('finish').hidden=false;
   get('holder').textContent=(ctx.demo?'Demonstração. Não envie este exemplo ao CNPq. ':'')+ctx.name+' • Origem do XML e da Fila conferida.';
   get('holder').classList.toggle('warn',ctx.demo);
   get('download').textContent=ctx.demo?'Baixar XML de demonstração':'Baixar arquivo XML';
   get('how').hidden=ctx.demo;
   ctx.rows.forEach(card);refresh();
   const first=ctx.rows.find(r=>!r.reason);if(first)first.ui.row.open=true;
   get('work').scrollIntoView({block:'start'})
  }catch(e){if(g===generation){clear();get('inputs').hidden=false;note('message',e.message,true)}}
  finally{if(g===generation)get('check').disabled=false}
 }
 
 get('check').onclick=()=>start(false);
 get('xml').onchange=clear;get('reset').onclick=reset;
 get('confirm').onchange=()=>{get('download').disabled=!get('confirm').checked||!ctx?.rows.some(r=>r.selected)};
 function save(kind){
  if(!ctx||!current()){clear();get('inputs').hidden=false;note('message','A conta ou a Fila mudou. Feche esta tela e reabra a exportação.',true);return}
  try{
   const prefix=ctx.demo?'DEMONSTRACAO-nao-enviar':'Lattes-Assist-copia-'+new Date().toISOString().slice(0,10);
   if(kind==='xml'){
    requireThat(get('confirm').checked,'Confira a seleção e guarde o original.');
    write(prefix+'.xml',compose(ctx),'application/xml');
    note('feedback',ctx.demo?'XML de exercício gerado. Não o envie ao CNPq.':'Cópia gerada e relida. Confira o destino do download. O arquivo ainda precisa passar pela conferência da Plataforma Lattes.')
   }else{write(prefix+'-relatorio.txt','\ufeff'+report(ctx),'text/plain;charset=utf-8');note('feedback','Relatório gerado. Confira a pasta de downloads.')}
  }catch(e){note('feedback',e.message,true)}
 }
 get('download').onclick=()=>save('xml');get('audit').onclick=()=>save('txt');
 if(bridge){
  get('local').hidden=true;
  get('close').hidden=get('inPlace').hidden=false;
  get('close').onclick=get('done').onclick=bridge.close;
  get('sources').style.gridTemplateColumns='1fr';
  get('check').textContent='Conferir XML e Fila';get('reset').hidden=true;queueMicrotask(()=>start(true));
 }
 return reset
}

// O JSON conserva toda a Fila. O XML trabalha apenas com inclusões selecionadas.
const btn=document.getElementById('prepareLattesCopy'),jsonBtn=document.getElementById('exportQueue');
const syncDisabled=()=>{btn.disabled=jsonBtn.disabled};
new MutationObserver(syncDisabled).observe(jsonBtn,{attributes:true,attributeFilter:['disabled']});syncDisabled();
const digestOf=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
async function restoreSource(cv,raw){
 const f=xmlExportFiles.get(cv);
 if(f)return f;
 if(!raw||!globalThis.crypto?.subtle||raw.length>=64*1024*1024)return null;
 const utf=new TextEncoder().encode(raw);
 if(await digestOf(utf)===cv.revision)return new Blob([utf]);
 const bom=new Blob([new Uint8Array([239,187,191]),utf]);
 if(await digestOf(await bom.arrayBuffer())===cv.revision)return bom;
 if(!/[^\x00-\xff]/.test(raw)){
  const latin=Uint8Array.from(raw,c=>c.charCodeAt(0));
  if(await digestOf(latin)===cv.revision)return new Blob([latin])
 }
 return null
}
btn.addEventListener('click',()=>{
 if(!canReadWorkspace()||!state.queue.length||document.getElementById('modalFilaXML'))return;
 if(!state.cv){alert('Importe o XML original no menu 1. Currículo Lattes (XML). Confira as operações vinculadas a ele. Para guardar a Fila atual, use Exportar arquivo JSON.');return}
 const account=cloudSession.user.id;
 const box=document.createElement('dialog');box.id='modalFilaXML';
 box.setAttribute('aria-label','Exportar arquivo XML para a Plataforma Lattes');
 const slot=box.appendChild(document.createElement('div'));document.body.append(box);
 const queue=()=>({schema:'lattes-assist.queue.v1.6',cv:state.cv,operations:state.queue});
 const stamp=JSON.stringify(queue()),ownerCV=state.cv;
 const isDemo=ownerCV.revision==='demo-1.9.0'&&ownerCV.lattesId==='0000000000000000';
 const valid=()=>box.open&&canReadWorkspace()&&cloudSession.user.id===account&&state.cv===ownerCV&&stamp===JSON.stringify(queue());
 const close=()=>{if(box.open)box.close()};
 const storageChanged=e=>{if(!e.key||e.key==='lattesAssist.queue'||e.key==='lattesAssist.cv')close()};
 window.addEventListener('storage',storageChanged);
 const source=async()=>isDemo?new Blob([demoXml]):restoreSource(ownerCV,state.runtime.rawXml);
 const reset=mount(slot,{queue:()=>JSON.parse(stamp),valid,write:(name,data,type)=>{requireThat(valid(),'A Fila mudou. Reabra a exportação.');download(name,data,type)},close,source,isDemo});
 const guard=setInterval(()=>{if(!canReadWorkspace()||cloudSession.user?.id!==account)close()},500);
 box.addEventListener('close',()=>{clearInterval(guard);window.removeEventListener('storage',storageChanged);reset();box.remove();if(canReadWorkspace())btn.focus()},{once:true});
 box.showModal()
});

})();
