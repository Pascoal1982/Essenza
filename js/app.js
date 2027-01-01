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

function adicionar(id, opcao, personalizacao) {
  const igual = sacola.find((i) => i.id === id && (i.opcao || "") === opcao && i.personalizacao === personalizacao);
  if (igual) igual.quantidade += 1;
  else sacola.push({ id, opcao, personalizacao, quantidade: 1 });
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
  const linhas = ["Olá, Essenza Presentes! Gostaria de fazer este pedido:", ""];

  sacola.forEach((item, n) => {
    linhas.push(`*${n + 1}. ${produtoPorId.get(item.id).nome}*`);
    linhas.push(`Quantidade: ${item.quantidade}`);
    if (item.opcao) linhas.push(`Opção: ${item.opcao}`);
    if (item.personalizacao) linhas.push(`Personalização: ${item.personalizacao}`);
    linhas.push(`Subtotal: ${textoSubtotal(item)}`, "");
  });

  linhas.push(`*Valor estimado:* ${textoTotal()}`, "");
  linhas.push("Quero combinar a personalização, o pagamento e a entrega ou envio.");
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

function textoPreco(produto) {
  if (produto.preco === null) return [criar("strong", "", "Preço sob consulta")];
  const valor = criar("strong", "", real(produto.preco));
  return produto.precoFixo ? [valor] : ["A partir de ", valor];
}

function preencherOpcoes(seletor, produto) {
  seletor.replaceChildren(...(produto.opcoes || []).map((opcao) => criar("option", "", opcao)));
}

function criarCard(produto) {
  const card = criar("article", "card");

  // A foto aparece inteira; uma cópia desfocada preenche o espaço que sobra em volta.
  const moldura = criar("button", "card-foto");
  moldura.type = "button";
  moldura.setAttribute("aria-label", `Ampliar foto: ${produto.nome}`);
  moldura.addEventListener("click", () => abrirAmpliada(produto, seletor, incluir));
  ["foto-fundo", "foto-inteira"].forEach((classe) => {
    const foto = criar("img", classe);
    foto.alt = classe === "foto-inteira" ? produto.nome : "";
    foto.loading = "lazy";
    foto.addEventListener("error", () => {
      foto.src = "img/sem-foto.svg";
      moldura.disabled = true; // sem foto, não há o que ampliar
    }, { once: true });
    foto.src = produto.imagem;
    moldura.append(foto);
  });
  moldura.append(criar("span", "card-ampliar", "Ampliar"));

  const form = criar("form", "card-corpo");
  const preco = criar("p", "card-preco");
  preco.append(...textoPreco(produto));

  const rotuloOpcao = criar("label", "campo", "Escolha uma opção");
  const seletor = criar("select");
  preencherOpcoes(seletor, produto);
  rotuloOpcao.append(seletor);
  rotuloOpcao.hidden = !produto.opcoes;

  const botao = criar("button", "botao botao-largo", "Adicionar à sacola");
  botao.type = "submit";

  let espera;
  const incluir = (personalizacao) => {
    adicionar(produto.id, seletor.value, personalizacao);
    botao.textContent = "Adicionado";
    el("anuncio").textContent = `${produto.nome} adicionado à sacola.`;
    clearTimeout(espera);
    espera = setTimeout(() => {
      botao.textContent = "Adicionar à sacola";
      el("anuncio").textContent = "";
    }, 1600);
  };
  form.addEventListener("submit", (evento) => {
    evento.preventDefault();
    incluir("");
  });

  form.append(
    criar("h3", "", produto.nome),
    criar("p", "card-descricao", produto.resumo),
    criarDetalhes(produto),
    preco,
    rotuloOpcao,
    botao
  );
  if (!produto.campo) botao.before(criar("p", "card-pronto", produto.personalizacao));
  card.append(moldura, form);
  return card;
}

// Os cards são criados uma vez e só escondidos no filtro, para não perder a opção escolhida pelo cliente.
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

  const foto = criar("img", "item-foto");
  foto.alt = ""; // o nome do produto já vem escrito ao lado
  foto.decoding = "sync"; // a lista é refeita a cada mudança; evita a foto piscar
  foto.addEventListener("error", () => { foto.src = "img/sem-foto.svg"; }, { once: true });
  foto.src = produto.imagem;

  const dados = criar("div", "item-dados");
  dados.append(criar("p", "item-nome", produto.nome));
  if (item.opcao) dados.append(criar("p", "item-personalizacao", `Opção: ${item.opcao}`));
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

  linha.append(foto, dados, quantidade, criar("p", "item-valor", textoSubtotal(item)));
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

/* ---------- Foto ampliada ---------- */

// Do card cuja foto está aberta: o seletor de opção e a função que adiciona à sacola.
let seletorAmpliado = null;
let incluirAmpliado = null;

function abrirAmpliada(produto, seletor, incluir) {
  seletorAmpliado = seletor;
  incluirAmpliado = incluir;
  el("ampliada-img").src = produto.imagem;
  el("ampliada-img").alt = produto.nome;
  el("ampliada-nome").textContent = produto.nome;
  el("ampliada-preco").replaceChildren(...textoPreco(produto));
  el("ampliada-dica").textContent = produto.personalizacao;
  preencherOpcoes(el("ampliada-opcao"), produto);
  el("ampliada-opcoes").hidden = !produto.opcoes;
  el("ampliada-opcao").value = seletor.value;
  el("ampliada-campo").hidden = !produto.campo;
  el("ampliada-texto").value = "";
  aproximar(false);
  el("ampliada").showModal();
  // Entrada extra no histórico: o botão voltar do celular fecha a foto em vez de sair do site.
  // Ela é reaproveitada entre as fotos. Não chame history.back() ao fechar: se o cliente abrir e
  // fechar rápido, o navegador pode sair do site.
  if (!history.state || !history.state.ampliada) history.pushState({ ampliada: true }, "");
}

function aproximar(ligado, x = 0.5, y = 0.5) {
  const area = el("ampliada-foto");
  area.classList.toggle("aproximada", ligado);
  el("ampliada-zoom").setAttribute("aria-pressed", String(ligado));
  // Centraliza o ponto tocado.
  area.scrollLeft = x * area.scrollWidth - area.clientWidth / 2;
  area.scrollTop = y * area.scrollHeight - area.clientHeight / 2;
}

el("ampliada-zoom").addEventListener("click", (evento) => {
  const caixa = el("ampliada-zoom").getBoundingClientRect();
  const ligar = !el("ampliada-foto").classList.contains("aproximada");
  // Pelo teclado o clique não tem posição (detail 0): aproxima no centro.
  if (evento.detail === 0) aproximar(ligar);
  else aproximar(ligar, (evento.clientX - caixa.left) / caixa.width, (evento.clientY - caixa.top) / caixa.height);
});
el("ampliada-opcao").addEventListener("change", () => {
  seletorAmpliado.value = el("ampliada-opcao").value;
});
el("ampliada-adicionar").addEventListener("click", () => {
  incluirAmpliado(el("ampliada-texto").value.trim());
  el("ampliada").close();
});
el("fechar-ampliada").addEventListener("click", () => el("ampliada").close());
el("ampliada").addEventListener("click", (evento) => {
  if (evento.target === el("ampliada")) el("ampliada").close();
});
window.addEventListener("popstate", () => {
  if (el("ampliada").open) el("ampliada").close();
});

/* ---------- Banner de destaques ---------- */

function iniciarBanner() {
  const faixa = el("banner-faixa");
  const destaques = [...faixa.children];

  destaques.forEach((destaque) => {
    destaque.querySelector("button").addEventListener("click", () => {
      const categoria = CATEGORIAS.find((c) => c.id === destaque.dataset.categoria);
      filtrar(categoria);
      el("filtros").querySelector(`[data-categoria="${categoria.id}"]`).scrollIntoView({ block: "nearest", inline: "center" });
      document.querySelector("main").scrollIntoView();
      el("titulo-categoria").focus({ preventScroll: true });
    });
  });
  if (destaques.length < 2) return;

  const semMovimento = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const atual = () => Math.round(faixa.scrollLeft / faixa.clientWidth);
  // Rola só a faixa: scrollIntoView moveria a página junto.
  const mostrar = (n) => faixa.scrollTo({ left: n * faixa.clientWidth, behavior: semMovimento ? "auto" : "smooth" });

  const pausa = criar("button", "banner-pausa");
  pausa.type = "button";
  let parado;
  const parar = (valor) => {
    parado = valor;
    pausa.classList.toggle("parado", parado);
    pausa.setAttribute("aria-label", parado ? "Girar os destaques" : "Pausar os destaques");
  };
  pausa.addEventListener("click", () => parar(!parado));
  parar(semMovimento);

  const pontos = destaques.map((destaque, n) => {
    const ponto = criar("button");
    ponto.type = "button";
    ponto.setAttribute("aria-label", `Mostrar ${CATEGORIAS.find((c) => c.id === destaque.dataset.categoria).nome}`);
    ponto.addEventListener("click", () => {
      parar(true);
      mostrar(n);
    });
    return ponto;
  });
  const marcar = () => pontos.forEach((ponto, n) => ponto.setAttribute("aria-current", String(n === atual())));
  faixa.addEventListener("scroll", marcar, { passive: true });
  marcar();
  el("banner-controles").append(...pontos, pausa);
  el("banner-controles").hidden = false;

  // Quem arrasta ou toca no banner assume o controle: ele para de girar sozinho.
  faixa.addEventListener("pointerdown", () => parar(true));
  setInterval(() => {
    const emUso = faixa.matches(":hover, :focus-within") || document.hidden || document.querySelector("dialog[open]");
    if (!parado && !emUso) mostrar((atual() + 1) % destaques.length);
  }, 6000);
}

/* ---------- Início ---------- */

criarFiltros();
iniciarBanner();
el("grade").append(...cards.map(({ no }) => no));
filtrar(FILTROS[0]);
atualizarSacola();

el("abrir-sacola").addEventListener("click", () => el("sacola").showModal());
el("fechar-sacola").addEventListener("click", () => el("sacola").close());
el("sacola").addEventListener("click", (evento) => {
  // Clique no fundo escurecido, fora da caixa.
  if (evento.target === el("sacola")) el("sacola").close();
});
