"use strict";

const WHATSAPP = "5588999366032";

const FILTROS = [{ id: "todos", nome: "Todos" }, ...CATEGORIAS];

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

// Produtos com preco null são "sob consulta" e ficam fora da soma.
const temPreco = (item) => produtoPorId.get(item.id).preco !== null;

function textoSubtotal(item) {
  return temPreco(item) ? real(produtoPorId.get(item.id).preco * item.quantidade) : "A consultar";
}

function textoTotal() {
  const comPreco = sacola.filter(temPreco);
  if (sacola.length > 0 && comPreco.length === 0) return "A consultar";
  const soma = comPreco.reduce((s, item) => s + produtoPorId.get(item.id).preco * item.quantidade, 0);
  return real(soma) + (comPreco.length < sacola.length ? " + itens a consultar" : "");
}

function montarMensagem() {
  const pagamento = document.querySelector('input[name="pagamento"]:checked').value;
  const linhas = ["Olá, Essenza Presentes! Gostaria de fazer este pedido:", ""];

  sacola.forEach((item, n) => {
    linhas.push(`*${n + 1}. ${produtoPorId.get(item.id).nome}*`);
    linhas.push(`Quantidade: ${item.quantidade}`);
    if (item.personalizacao) linhas.push(`Personalização: ${item.personalizacao}`);
    linhas.push(`Subtotal: ${textoSubtotal(item)}`, "");
  });

  linhas.push(`*Forma de pagamento:* ${pagamento}`);
  linhas.push(`*Valor estimado:* ${textoTotal()}`);
  return linhas.join("\n");
}

/* ---------- Montagem da página ---------- */

function criar(tag, classe, texto) {
  const no = document.createElement(tag);
  if (classe) no.className = classe;
  if (texto !== undefined) no.textContent = texto;
  return no;
}

function criarDetalhes(produto) {
  const detalhes = criar("details", "detalhes");
  detalhes.append(
    criar("summary", "", "Ver detalhes"),
    criar("p", "", produto.descricao),
    criar("p", "", `Na foto: ${produto.itens}.`),
    criar("p", "", `Combina com: ${produto.ocasioes.join(", ")}.`)
  );
  if (produto.instagram) {
    const link = criar("a", "", "Ver no Instagram");
    link.href = produto.instagram;
    link.target = "_blank";
    link.rel = "noopener";
    link.setAttribute("aria-label", `Ver ${produto.nome} no Instagram`);
    detalhes.append(link);
  }
  return detalhes;
}

function criarCard(produto) {
  const card = criar("article", "card");

  // A foto aparece inteira; uma cópia desfocada preenche o espaço que sobra em volta.
  // Clicar nela abre a imagem em outra aba.
  const moldura = criar("a", "card-foto");
  moldura.href = produto.imagem;
  moldura.target = "_blank";
  moldura.rel = "noopener";
  moldura.setAttribute("aria-label", `Ampliar foto: ${produto.nome} (abre em nova aba)`);
  ["foto-fundo", "foto-inteira"].forEach((classe) => {
    const foto = criar("img", classe);
    foto.alt = classe === "foto-inteira" ? produto.nome : "";
    foto.loading = "lazy";
    foto.addEventListener("error", () => {
      foto.src = "img/sem-foto.svg";
      moldura.removeAttribute("href"); // sem foto, não há o que ampliar
    }, { once: true });
    foto.src = produto.imagem;
    moldura.append(foto);
  });
  moldura.append(criar("span", "card-ampliar", "Ampliar"));

  const form = criar("form", "card-corpo");
  const preco = criar("p", "card-preco");
  if (produto.preco === null) preco.append(criar("strong", "", "Preço sob consulta"));
  else preco.append("A partir de ", criar("strong", "", real(produto.preco)));

  const rotulo = criar("label", "campo", "Personalização (opcional)");
  rotulo.append(criar("span", "campo-dica", produto.personalizacao));
  const campo = criar("input");
  campo.type = "text";
  campo.maxLength = 120;
  campo.placeholder = "Escreva aqui";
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
    criar("p", "card-descricao", produto.resumo),
    criarDetalhes(produto),
    preco,
    produto.campo ? rotulo : criar("p", "card-pronto", produto.personalizacao),
    botao
  );
  card.append(moldura, form);
  return card;
}

// Os cards são criados uma vez e só escondidos no filtro, para não apagar o que o cliente digitou.
const cards = PRODUTOS.map((produto) => ({ produto, no: criarCard(produto) }));

function filtrar(categoria) {
  cards.forEach(({ produto, no }) => {
    no.hidden = categoria.id !== "todos" && !produto.categorias.includes(categoria.id);
  });
  el("titulo-categoria").textContent = categoria.nome;
  el("filtros").querySelectorAll("button").forEach((b) => {
    b.setAttribute("aria-pressed", String(b.dataset.categoria === categoria.id));
  });
}

function criarFiltros() {
  FILTROS.forEach((categoria) => {
    const botao = criar("button", "filtro", categoria.nome);
    botao.type = "button";
    botao.dataset.categoria = categoria.id;
    botao.addEventListener("click", () => {
      filtrar(categoria);
      botao.scrollIntoView({ block: "nearest", inline: "center" });
      // Quem já rolou a página volta ao início da lista, senão cai no meio da nova categoria.
      const lista = document.querySelector("main");
      if (lista.getBoundingClientRect().top < 0) lista.scrollIntoView();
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

  linha.append(dados, quantidade, criar("p", "item-valor", textoSubtotal(item)));
  return linha;
}

function atualizarSacola() {
  salvarSacola();
  const itens = sacola.reduce((soma, item) => soma + item.quantidade, 0);
  const total = textoTotal();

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
filtrar(FILTROS[0]);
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
