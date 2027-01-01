/*
  PRODUTOS DA LOJA: este é o único arquivo que você precisa editar no dia a dia.

  id         identificador único, sem espaços nem acentos (não repita)
  nome       nome que aparece no card e no pedido
  categoria  uma destas: "canecas", "kits", "datas" ou "papelaria"
  descricao  frase curta
  preco      número com PONTO nos centavos, sem "R$" (ex.: 49.90)
  imagem     caminho da foto (ex.: "img/kit-pinda.jpg")

  ATENÇÃO: os preços abaixo são EXEMPLOS. Troque pelos valores reais.
*/
const PRODUTOS = [
  {
    id: "kit-pinda",
    nome: "Kit Pinda Caneca + Biscoito",
    categoria: "kits",
    descricao: "Caneca de porcelana com potinho de biscoito. Acompanha caixa e opção de personalizar com nome.",
    preco: 59.90,
    imagem: "img/kit-pinda.svg"
  },
  {
    id: "xicara-coracao",
    nome: "Xícara Coração com Pires",
    categoria: "canecas",
    descricao: "Xícara de porcelana com pires em formato de coração.",
    preco: 45.00,
    imagem: "img/xicara-coracao.svg"
  },
  {
    id: "caneca-bambu",
    nome: "Caneca Tampa Bambu e Colher",
    categoria: "canecas",
    descricao: "Caneca com tampa de bambu e colher. Opção de personalizar com nome.",
    preco: 49.90,
    imagem: "img/caneca-bambu.svg"
  },
  {
    id: "kit-floral",
    nome: "Kit Caneca + Chaveiro Floral",
    categoria: "kits",
    descricao: "Caneca e chaveiro com a mesma estampa floral. Acompanha caixa.",
    preco: 54.90,
    imagem: "img/kit-floral.svg"
  },
  {
    id: "box-romantico",
    nome: "Box Romântico Urso + Porta-Joias",
    categoria: "kits",
    descricao: "Caixa romântica com urso de pelúcia e porta-joias de rosa.",
    preco: 89.90,
    imagem: "img/box-romantico.svg"
  },
  {
    id: "convite-padrinhos",
    nome: "Convite de Batizado para Padrinhos",
    categoria: "datas",
    descricao: "Convite para padrinhos e madrinhas, com o nome da criança e a data.",
    preco: 35.00,
    imagem: "img/convite-padrinhos.svg"
  },
  {
    id: "caneca-avos",
    nome: "Caneca Dia dos Avós",
    categoria: "datas",
    descricao: "Caneca de porcelana com frase e nome dos avós.",
    preco: 39.90,
    imagem: "img/caneca-avos.svg"
  },
  {
    id: "quadro-foto",
    nome: "Quadro Personalizado com Foto",
    categoria: "papelaria",
    descricao: "Quadro com a sua foto e uma frase. A foto é enviada pelo WhatsApp.",
    preco: 49.90,
    imagem: "img/quadro-foto.svg"
  }
];
