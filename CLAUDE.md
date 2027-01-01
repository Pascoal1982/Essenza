# CLAUDE.md

Orientações para o Claude Code ao trabalhar neste repositório.

## Projeto

Catálogo digital da Essenza Presentes (Russas - CE). O cliente monta uma sacola e envia o pedido pelo WhatsApp. Site estático de página única em HTML, CSS e JavaScript puro: sem framework, dependências, build, linter ou suíte de testes.

Textos do site, comentários, identificadores e mensagens de commit são em português do Brasil.

## Comandos

- Ver o site: abrir `index.html` no navegador. Precisa continuar funcionando em `file://`, então não carregue dados com `fetch` nem use módulos ES.
- Publicar: push na `main`. O GitHub Pages publica a raiz em https://pascoal1982.github.io/Essenza/, ou seja, todo push vai direto para o site no ar.
- Baixar fotos do Instagram: `bash baixar-imagens.sh lista-imagens.txt img`. A lista não fica no repositório: uma linha por foto, `nome.jpg<TAB>link`, e os links expiram. O script não sobrescreve fotos que já existem.

## Arquitetura

- `js/produtos.js`: fonte da verdade do catálogo (`CATEGORIAS` e `PRODUTOS`). Os campos estão explicados no topo do arquivo. É carregado antes de `js/app.js`, que usa essas constantes globais.
- `js/app.js`: filtros, cards, sacola e mensagem do WhatsApp. O número fica em `WHATSAPP` e também no link do rodapé do `index.html`: mude nos dois.
- `css/style.css`: cores e fontes em variáveis no `:root`.
- `produtos.json`: levantamento original, já importado. O site não lê esse arquivo.

## Regras do catálogo

- `preco: null` significa "sob consulta": o item fica fora da soma e aparece como "A consultar" na sacola e no pedido. Nunca invente preços.
- `precoFixo: true` é opcional: mostra só o preço, sem "A partir de".
- `campo: false` esconde o campo de personalização da foto ampliada e mostra o texto de `personalizacao` no card.
- `opcoes` é opcional: cria um seletor no card e na foto ampliada, e a escolha vai para a sacola e para o pedido. As opções não mudam o preço.
- `categorias` é uma lista e usa os `id` de `CATEGORIAS`. "Todos" é criado no `app.js`, não entra na lista.
- O `id` do produto fica salvo na sacola do cliente (`localStorage`, chave `essenza-sacola`). Mudar um `id` remove o item das sacolas já montadas.
- O mesmo produto com opções ou personalizações diferentes vira linhas separadas na sacola.

## Cuidados ao editar

- Foto ampliada (`#ampliada`): é o único lugar com o campo de personalização; os cards não têm campo de texto, a pedido da loja. Ela cria uma entrada no histórico para o botão voltar do celular fechar a janela.
- Texto digitado pelo cliente entra na página só por `textContent`, nunca por `innerHTML`.
- Os cards são criados uma vez e escondidos no filtro, para não perder a opção escolhida. Não recrie a grade ao filtrar.
- Banner (`#banner`): cada `article` do `index.html` abre a categoria do seu `data-categoria`. Gira a cada 6 s e para quando o cliente toca, pausa ou prefere menos movimento. Com um só `article`, vira banner fixo.
- Layout: no celular, foto em cima do texto; a partir de 720px, foto à esquerda. A partir de 1000px o cabeçalho e as categorias vão para a lateral. O rodapé fica fora da `.pagina` para o menu fixo parar antes dele. O espaço para a barra da sacola é o `padding-bottom` do rodapé.
- A foto aparece inteira (`.foto-inteira`, `contain`) sobre uma cópia desfocada (`.foto-fundo`). Não volte a cortar a foto: o produto precisa aparecer por completo. Use arquivos com menos de 200 KB. Se a foto falhar, aparece `img/sem-foto.svg`.
- Maiúsculas e minúsculas nos caminhos fazem diferença no GitHub Pages, mas não no Windows.
- O layout é pensado primeiro para o celular: confira em 375 px e em tela grande. Mantenha os campos com fonte de pelo menos 16px, senão o iPhone dá zoom ao tocar.
