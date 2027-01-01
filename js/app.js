"use strict";

const WHATSAPP = "5588999366032";

const CATEGORIAS = [
  { id: "todos", nome: "Todos" },
  { id: "canecas", nome: "Canecas & Xícaras" },
  { id: "kits", nome: "Kits Presenteáveis" },
  { id: "datas", nome: "Datas & Ocasiões" },
  { id: "papelaria", nome: "Papelaria & Personalizados" }
];

const CHAVE_SACOLA = "essenza-sacola";
const el = (id) => document.getElementById(id);
const formatoReal = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
// O Intl usa um espaço especial depois de "R$"; o espaço comum é mais seguro na mensagem.
const real = (valor) => formatoReal.format(valor).replace(/\u00a0/g, " ");

const produtoPorId = new Map(PRODUTOS.map((p) => [p.id, p]));
let sacola = carregarSacola();

/* ---------- Sacola: dados ---------- */

function carregarSacola() {
  try {
    const salva = JSON.parse(localStorage.getItem(CHAVE_SACOLA)) || [];
    // Descarta produtos que saíram do catálogo desde a última visita.
    return salva.filter((i) => produtoPorId.has(i.id) && i.quantidade > 0);
  } catch {
    return [];
  }
}

function salvarSacola() {
  try {
    localStorage.setItem(CHAVE_SACOLA, JSON.stringify(sacola));
  } catch {
    // Sem armazenamento (ex.: aba anônima), a sacola vale só para esta visita.
  }
}

function adicionar(id, personalizacao) {
  const igual = sacola.find((i) => i.id === id && i.personalizacao === personalizacao);
  if (igual) igual.quantidade += 1;
  else sacola.push({ id, personalizacao, quantidade: 1 });
  atualizarSacola();
}

function mudarQuantidade(item, diferenca) {
  item.quantidade += diferenca;
  if (item.quantidade <= 0) sacola = sacola.filter((i) => i !== item);
  atualizarSacola();
}

const subtotal = (item) => produtoPorId.get(item.id).preco * item.quantidade;
const valorTotal = () => sacola.reduce((soma, item) => soma + subtotal(item), 0);

function montarMensagem() {
  const pagamento = document.querySelector('input[name="pagamento"]:checked').value;
  const linhas = ["Olá, Essenza Presentes! Gostaria de fazer este pedido:", ""];

  sacola.forEach((item, n) => {
    linhas.push(`*${n + 1}. ${produtoPorId.get(item.id).nome}*`);
    linhas.push(`Quantidade: ${item.quantidade}`);
    if (item.personalizacao) linhas.push(`Personalização: ${item.personalizacao}`);
    linhas.push(`Subtotal: ${real(subtotal(item))}`, "");
  });

  linhas.push(`*Forma de pagamento:* ${pagamento}`);
  linhas.push(`*Valor estimado:* ${real(valorTotal())}`);
  return linhas.join("\n");
}

/* ---------- Montagem da página ---------- */

function criar(tag, classe, texto) {
  const no = document.createElement(tag);
  if (classe) no.className = classe;
  if (texto !== undefined) no.textContent = texto;
  return no;
}

function criarCard(produto) {
  const card = criar("article", "card");

  const foto = criar("img", "card-foto");
  foto.alt = produto.nome;
  foto.loading = "lazy";
  foto.width = 400;
  foto.height = 300;
  foto.addEventListener("error", () => { foto.src = "img/sem-foto.svg"; }, { once: true });
  foto.src = produto.imagem;

  const form = criar("form", "card-corpo");
  const preco = criar("p", "card-preco", "A partir de ");
  preco.append(criar("strong", "", real(produto.preco)));

  const rotulo = criar("label", "campo", "Personalização (opcional)");
  const campo = criar("input");
  campo.type = "text";
  campo.maxLength = 120;
  campo.placeholder = "Nome, frase ou cor";
  campo.autocomplete = "off";
  rotulo.append(campo);

  const botao = criar("button", "botao botao-largo", "Adicionar à sacola");
  botao.type = "submit";

  let espera;
  form.addEventListener("submit", (evento) => {
    evento.preventDefault();
    adicionar(produto.id, campo.value.trim());
    campo.value = "";
    botao.textContent = "Adicionado";
    el("anuncio").textContent = `${produto.nome} adicionado à sacola.`;
    clearTimeout(espera);
    espera = setTimeout(() => {
      botao.textContent = "Adicionar à sacola";
      el("anuncio").textContent = "";
    }, 1600);
  });

  form.append(
    criar("h3", "", produto.nome),
    criar("p", "card-descricao", produto.descricao),
    preco,
    rotulo,
    botao
  );
  card.append(foto, form);
  return card;
}

// Os cards são criados uma vez e só escondidos no filtro, para não apagar o que o cliente digitou.
const cards = PRODUTOS.map((produto) => ({ produto, no: criarCard(produto) }));

function filtrar(categoria) {
  cards.forEach(({ produto, no }) => {
    no.hidden = categoria.id !== "todos" && produto.categoria !== categoria.id;
  });
  el("titulo-categoria").textContent = categoria.nome;
  el("filtros").querySelectorAll("button").forEach((b) => {
    b.setAttribute("aria-pressed", String(b.dataset.categoria === categoria.id));
  });
}

function criarFiltros() {
  CATEGORIAS.forEach((categoria) => {
    const botao = criar("button", "filtro", categoria.nome);
    botao.type = "button";
    botao.dataset.categoria = categoria.id;
    botao.addEventListener("click", () => {
      filtrar(categoria);
      botao.scrollIntoView({ block: "nearest", inline: "center" });
    });
    el("filtros").append(botao);
  });
}

function criarItemSacola(item) {
  const produto = produtoPorId.get(item.id);
  const linha = criar("li", "item");

  const dados = criar("div", "item-dados");
  dados.append(criar("p", "item-nome", produto.nome));
  if (item.personalizacao) {
    dados.append(criar("p", "item-personalizacao", `Personalização: ${item.personalizacao}`));
  }

  const quantidade = criar("div", "quantidade");
  const menos = criar("button", "", "−");
  const mais = criar("button", "", "+");
  menos.type = mais.type = "button";
  menos.setAttribute("aria-label", `Diminuir ${produto.nome}`);
  mais.setAttribute("aria-label", `Aumentar ${produto.nome}`);

  // A lista é refeita a cada mudança; devolve o foco ao mesmo botão para quem usa teclado.
  const mudar = (diferenca, posicaoBotao) => {
    const indice = sacola.indexOf(item);
    mudarQuantidade(item, diferenca);
    const mesmaLinha = sacola.includes(item) ? el("sacola-itens").children[indice] : null;
    (mesmaLinha ? mesmaLinha.querySelectorAll("button")[posicaoBotao] : el("fechar-sacola")).focus();
  };
  menos.addEventListener("click", () => mudar(-1, 0));
  mais.addEventListener("click", () => mudar(1, 1));
  quantidade.append(menos, criar("span", "", item.quantidade), mais);

  linha.append(dados, quantidade, criar("p", "item-valor", real(subtotal(item))));
  return linha;
}

function atualizarSacola() {
  salvarSacola();
  const itens = sacola.reduce((soma, item) => soma + item.quantidade, 0);
  const total = real(valorTotal());

  el("barra-itens").textContent =
    itens === 0 ? "Sacola vazia" : itens === 1 ? "1 item, valor estimado" : `${itens} itens, valor estimado`;
  el("barra-total").textContent = total;
  el("sacola-total").textContent = total;
  el("sacola-vazia").hidden = itens > 0;
  el("sacola-fim").hidden = itens === 0;
  el("sacola-itens").replaceChildren(...sacola.map(criarItemSacola));
  atualizarLink();
}

function atualizarLink() {
  el("finalizar").href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(montarMensagem())}`;
}

/* ---------- Início ---------- */

criarFiltros();
el("grade").append(...cards.map(({ no }) => no));
filtrar(CATEGORIAS[0]);
atualizarSacola();

el("abrir-sacola").addEventListener("click", () => el("sacola").showModal());
el("fechar-sacola").addEventListener("click", () => el("sacola").close());
el("sacola").addEventListener("click", (evento) => {
  // Clique no fundo escurecido, fora da caixa.
  if (evento.target === el("sacola")) el("sacola").close();
});
document.querySelectorAll('input[name="pagamento"]').forEach((opcao) => {
  opcao.addEventListener("change", atualizarLink);
});
