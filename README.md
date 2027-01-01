# Essenza Presentes

Catálogo digital da **Essenza Presentes**, loja de presentes afetivos e personalizados em Russas - CE. O cliente escolhe os produtos, escreve a personalização, monta a sacola e envia o pedido pronto pelo WhatsApp.

Site estático em HTML, CSS e JavaScript puro, sem dependências nem etapa de build.

## Funcionalidades

- Filtro por categoria: Canecas & Xícaras, Kits Presenteáveis, Datas & Ocasiões, Papelaria & Personalizados
- Campo de personalização (nome, frase ou cor) em cada produto
- Barra fixa com quantidade de itens e valor estimado
- Sacola com ajuste de quantidade e escolha entre Pix e Cartão, mantida no navegador entre visitas
- Pedido enviado pelo WhatsApp com itens, personalizações, pagamento e valor estimado
- Layout responsivo, pensado primeiro para o celular

## Como ver o site

Abra o `index.html` no navegador. Não precisa instalar nada.

## Como editar os produtos

Edite a lista `PRODUTOS` em [`js/produtos.js`](js/produtos.js):

```js
{
  id: "xicara-coracao",            // único, sem espaços nem acentos
  nome: "Xícara Coração com Pires",
  categoria: "canecas",            // canecas, kits, datas ou papelaria
  descricao: "Xícara de porcelana com pires em formato de coração.",
  preco: 45.00,                    // ponto nos centavos, sem "R$"
  imagem: "img/xicara-coracao.jpg"
}
```

> Os preços e as ilustrações atuais são exemplos. Troque pelos valores e fotos reais antes de divulgar o site.

- **Fotos:** coloque os arquivos em `img/`, de preferência na proporção 4:3 e com menos de 200 KB. Maiúsculas e minúsculas no nome do arquivo fazem diferença no GitHub Pages.
- **Logo:** coloque a imagem em `img/` e troque o caminho `img/logo.svg` no `index.html`.
- **WhatsApp:** mude a constante `WHATSAPP` em `js/app.js` e o link do rodapé no `index.html`.

## Estrutura

```
index.html        página
css/style.css     cores, fontes e layout
js/produtos.js    lista de produtos (o arquivo que você edita)
js/app.js         filtros, sacola e mensagem do WhatsApp
img/              logo e imagens dos produtos
```

## Publicar no GitHub Pages

1. No repositório, abra **Settings > Pages**.
2. Em **Source**, escolha **Deploy from a branch**.
3. Selecione a branch `main`, a pasta `/ (root)` e clique em **Save**.

O site fica em `https://pascoal1982.github.io/Essenza/` depois de alguns minutos.
