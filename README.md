# Essenza Presentes

Catálogo digital da **Essenza Presentes**, loja de presentes afetivos e personalizados em Russas - CE. O cliente escolhe os produtos, escreve a personalização, monta a sacola e envia o pedido pronto pelo WhatsApp.

Site estático em HTML, CSS e JavaScript puro, sem dependências nem etapa de build.

## Funcionalidades

- Clique na foto para ampliar na própria página, com zoom e botão de adicionar à sacola
- Produtos com foto, detalhes e link para o post no Instagram
- Banner rotativo com as campanhas em destaque; o botão "Conferir" já filtra a categoria
- Filtro por categoria: Volta às Aulas, Personalizados 3D, Saúde, Professores, Dindos, Amor, Para ela, Família, Fé, Hora do café, Páscoa
- Campo de personalização na foto ampliada, nos produtos que aceitam
- Barra fixa com quantidade de itens e valor estimado
- Sacola com ajuste de quantidade, mantida no navegador entre visitas
- Pedido enviado pelo WhatsApp com itens, personalizações e valor estimado; pagamento e entrega são combinados na conversa
- Layout responsivo, pensado primeiro para o celular

## Como ver o site

Abra o `index.html` no navegador. Não precisa instalar nada.

## Como editar os produtos

Edite a lista `PRODUTOS` em [`js/produtos.js`](js/produtos.js). Cada campo está explicado no topo do arquivo. Para colocar um preço, troque `null` pelo valor, com ponto nos centavos:

```js
preco: null,    // mostra "Preço sob consulta"
preco: 49.90,   // mostra "A partir de R$ 49,90"

preco: 49.90,
precoFixo: true, // mostra só "R$ 49,90"
```

Produtos sem preço ficam fora da soma e aparecem como "A consultar" na sacola e no pedido.

O `produtos.json` é o levantamento original de onde o catálogo foi importado. O site não lê esse arquivo: mudanças nele não aparecem na página.

- **Fotos:** coloque os arquivos em `img/`, de preferência em pé (3:4 ou 4:5) e com menos de 200 KB. Maiúsculas e minúsculas no nome do arquivo fazem diferença no GitHub Pages.
- **Baixar fotos do Instagram:** `bash baixar-imagens.sh lista-imagens.txt img`. A lista tem uma foto por linha, no formato `nome.jpg<TAB>link`, e os links expiram.
- **Logo:** substitua `img/logo.jpg` por outra imagem quadrada com o mesmo nome. A atual tem 400x400 pixels; use esse tamanho ou maior para ficar nítida no celular.
- **WhatsApp:** mude a constante `WHATSAPP` em `js/app.js` e o link do rodapé no `index.html`.

## Estrutura

```
index.html        página
css/style.css     cores, fontes e layout
js/produtos.js    lista de produtos (o arquivo que você edita)
js/app.js         filtros, sacola e mensagem do WhatsApp
img/              logo e fotos dos produtos
produtos.json     levantamento original dos produtos
baixar-imagens.sh baixa fotos do Instagram a partir de uma lista
```

## Publicar no GitHub Pages

1. No repositório, abra **Settings > Pages**.
2. Em **Source**, escolha **Deploy from a branch**.
3. Selecione a branch `main`, a pasta `/ (root)` e clique em **Save**.

O site fica em `https://pascoal1982.github.io/Essenza/` depois de alguns minutos.
