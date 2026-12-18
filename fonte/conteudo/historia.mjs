// Marcos da Coca-Cola no Brasil. Só o que está confirmado em docs/FATOS.md, com a fonte de cada um.
import { FONTES } from "./site.mjs";

export const MARCOS = [
  {
    ano: "1942",
    titulo: "A Coca-Cola chega ao Brasil",
    texto:
      "A agência que lançou a marca no país ganhou a conta em 1941, o ano que o site oficial registra como a chegada. O produto chegou às lojas em 1942, o mesmo ano da Argentina e da Bolívia.",
    fontes: [FONTES.mm2015, FONTES.exame2022, FONTES.historiaOficial],
  },
  {
    ano: "1999",
    titulo: "Nasce o Instituto Coca-Cola Brasil",
    texto:
      "Organização da sociedade civil de interesse público (OSCIP). O Coletivo Coca-Cola Jovem, seu maior programa de empregabilidade, atende jovens acima de 16 anos de todo o país.",
    fontes: [FONTES.exame2025instituto, FONTES.instituto],
  },
  {
    ano: "2007",
    titulo: "Chega a Coca-Cola Zero",
    texto: "A Coca-Cola Zero começa a ser vendida no Brasil.",
    fontes: [FONTES.exame2014],
  },
  {
    ano: "2009",
    titulo: "“Abra a Felicidade”",
    texto: "O mote que acompanhou a marca no Brasil por sete anos.",
    fontes: [FONTES.exame2016, FONTES.mm2016],
  },
  {
    ano: "2016",
    titulo: "“Sinta o Sabor” e uma marca só",
    texto:
      "Novo slogan e uma estratégia de marca única: todas as Coca-Colas na mesma campanha. Os filmes estrearam no Brasil em 20 de janeiro.",
    fontes: [FONTES.mm2016],
  },
  {
    ano: "2017",
    titulo: "A Zero vira Zero Açúcar",
    texto:
      "Em janeiro, a Coca-Cola Zero passa a se chamar Coca-Cola Zero Açúcar, com sabor novo vindo de um novo equilíbrio de aromas. Em outubro, com a Ambev e a ANCAT, nasce o Reciclar pelo Brasil, de apoio a cooperativas de catadores.",
    fontes: [FONTES.exame2017, FONTES.mm2017],
  },
  {
    ano: "2018",
    titulo: "A garrafa retornável universal",
    texto:
      "Um único formato de PET retornável para várias marcas, criado pela Coca-Cola Brasil e depois levado a Argentina, Chile, Colômbia, México, Guatemala e Panamá. No mesmo ano, a The Coca-Cola Company lança a visão Mundo Sem Resíduos.",
    fontes: [FONTES.tccc2022, FONTES.tccc2018],
  },
  {
    ano: "2021",
    titulo: "Letras pretas sobre o vermelho",
    texto:
      "A versão sem açúcar ganha receita nova e letras pretas sobre o vermelho, com a campanha “A melhor Coca-Cola de todas?”.",
    fontes: [FONTES.mm2021, FONTES.exame2021],
  },
  {
    ano: "2022",
    titulo: "80 anos no Brasil",
    texto:
      "A data é comemorada com uma campanha sobre desejos para o futuro. Em outubro, entra em vigor a nova rotulagem nutricional da ANVISA, com a lupa na frente das embalagens.",
    fontes: [FONTES.exame2022, FONTES.anvisa],
  },
  {
    ano: "2026",
    titulo: "Uma Coca-Cola para a noite",
    texto:
      "Em setembro, a Coca-Cola Zero Cafeína Zero Açúcar estreia no Rio Gastronomia, numa lata preta e dourada, como opção para as ocasiões noturnas.",
    fontes: [FONTES.zeroCafeina, FONTES.mm2026],
  },
];

/** Todo fim de ano (sem ano de início confirmado). */
export const NATAL = {
  titulo: "Caravanas de Natal",
  texto:
    "Os caminhões iluminados com Papai Noel percorrem cidades brasileiras há mais de 20 anos. Em 2026, a rota passa por mais de 200 cidades, de 27 de outubro a 23 de dezembro.",
  fontes: [FONTES.exame2024natal, FONTES.natal2026],
};

/** Sistema Coca-Cola Brasil em novembro de 2026 (comunicado oficial). */
export const NUMEROS = [
  { valor: "7", unidade: "", texto: "grupos fabricantes" },
  { valor: "37", unidade: "", texto: "fábricas" },
  { valor: "1", unidade: "milhão+", texto: "pontos de venda" },
  { valor: "574", unidade: "mil+", texto: "empregos diretos e indiretos" },
];

/** O número por extenso, como aparece nas faixas menores: "1 milhão+". */
export const numeroInteiro = (n) => (n.unidade ? `${n.valor} ${n.unidade}` : n.valor);
