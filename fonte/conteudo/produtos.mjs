// As três latas. Números e nomes vêm de docs/FATOS.md; o que a fonte não confirma fica como
// "não informado", nunca estimado. As horas do dia são o roteiro deste site, não uma regra da marca.
import { FONTES } from "./site.mjs";

export const PRODUTOS = [
  {
    chave: "original",
    slug: "coca-cola-original",
    nome: "Coca-Cola Original",
    curto: "Original",
    artigo: "a",
    hora: "12:30",
    momento: "almoço",
    tema: "vermelho",
    cor: "#E61D2B",
    foto: {
      src: "/img/latas/coca-cola-original.png",
      largura: 447,
      altura: 447,
      fundo: "#FFFFFF",
      alt: "Lata de Coca-Cola Original de 350 ml: vermelha, com o logo e a fita em branco e a lupa de alto em açúcar adicionado.",
    },
    cartaz: "/img/lata/original.webp",
    tarjas: ["sabor original", "350 ml"],
    chamada:
      "A lata vermelha com a fita branca e o “sabor original” escrito de lado. No nosso dia, ela chega na hora do almoço, gelada, ao lado do prato.",
    resumo: "A clássica, com açúcar: 85 kcal e 21 g de açúcares a cada 200 ml.",
    titulo: "Coca-Cola Original em lata de 350 ml | Coca-Cola Brasil",
    descricao:
      "Coca-Cola Original em lata de 350 ml: ingredientes, tabela nutricional oficial (85 kcal e 21 g de açúcares por 200 ml), cafeína e a lupa da ANVISA.",
    abertura:
      "A Coca-Cola de sempre, que a página oficial chama de Sabor Original. Vermelha, com o logo e a fita em branco, é vendida em mais de 200 países.",
    destaques: [
      { valor: "200+", texto: "países onde é vendida, segundo a página oficial", fonte: FONTES.produtos },
      { valor: "1942", texto: "ano em que chegou às lojas do Brasil", fonte: FONTES.mm2015 },
      { valor: "35 mg", texto: "de cafeína por lata, segundo a página “Fato ou fake”", fonte: FONTES.fato },
    ],
    tabela: [
      { nome: "Valor energético", valor: "85", unidade: "kcal" },
      { nome: "Açúcares", valor: "21", unidade: "g" },
      { nome: "Sódio", valor: "10", unidade: "mg" },
    ],
    naLata:
      "Na lata de 350 ml: 37 g de açúcar e 35 mg de cafeína, segundo a página de perguntas da própria marca. A página não tem data, então vale conferir o rótulo da sua lata.",
    ingredientes:
      "Água gaseificada, açúcar, extrato de noz de cola, cafeína, corante caramelo IV, acidulante ácido fosfórico e aroma natural.",
    ingredientesFonte: FONTES.eboato,
    aviso:
      "Desde 9 de outubro de 2022, bebidas com 7,5 g ou mais de açúcares adicionados a cada 100 ml levam na frente a lupa “alto em açúcar adicionado” (RDC 429/2020 da ANVISA). Na lata da foto, ela fica no alto, à direita do logo.",
    fontes: [FONTES.produtos, FONTES.fato, FONTES.eboato, FONTES.anvisa],
  },
  {
    chave: "zero",
    slug: "coca-cola-zero-acucar",
    nome: "Coca-Cola Zero Açúcar",
    curto: "Zero Açúcar",
    artigo: "a",
    hora: "17:30",
    momento: "fim de tarde",
    tema: "poente",
    cor: "#B90E13",
    corMeio: "#7A0A0E",
    foto: {
      src: "/img/latas/coca-cola-zero-acucar.png",
      largura: 200,
      altura: 200,
      fundo: "#FFFFFF",
      alt: "Lata de Coca-Cola Zero Açúcar de 350 ml: vermelha, com o logo e o nome em letras pretas.",
    },
    cartaz: "/img/lata/zero.webp",
    tarjas: ["zero açúcar", "350 ml"],
    chamada:
      "O mesmo vermelho, agora com as letras em preto. Zero açúcar para o fim de tarde, quando o dia ainda não acabou.",
    resumo: "Zero açúcar e 0 kcal, com as letras pretas da receita de 2021.",
    titulo: "Coca-Cola Zero Açúcar em lata de 350 ml | Coca-Cola Brasil",
    descricao:
      "Coca-Cola Zero Açúcar em lata de 350 ml: 0 kcal e 0 g de açúcares, a história da Coca-Cola Zero no Brasil desde 2007 e a tabela nutricional oficial.",
    abertura:
      "Chegou ao Brasil como Coca-Cola Zero, em 2007, e virou Zero Açúcar em 2017. A receita e as letras pretas sobre o vermelho são de 2021.",
    destaques: [
      { valor: "2007", texto: "chegada da Coca-Cola Zero ao Brasil", fonte: FONTES.exame2014 },
      { valor: "2017", texto: "a Zero passa a se chamar Zero Açúcar, com sabor novo", fonte: FONTES.exame2017 },
      { valor: "nº 1", texto: "o Brasil é o maior mercado da linha Zero no mundo, segundo a presidente da Coca-Cola Brasil", fonte: FONTES.exame2026 },
    ],
    tabela: [
      { nome: "Valor energético", valor: "0", unidade: "kcal" },
      { nome: "Açúcares", valor: "0", unidade: "g" },
      { nome: "Sódio", valor: "28", unidade: "mg" },
    ],
    naLata:
      "Na lata de 350 ml: 49 mg de sódio, segundo as páginas de perguntas da marca. A página oficial de produtos não informa a cafeína desta versão.",
    ingredientes: null,
    ingredientesFonte: FONTES.produtos,
    aviso: null,
    fontes: [FONTES.produtos, FONTES.eboato, FONTES.promocao2026, FONTES.exame2014, FONTES.exame2017, FONTES.mm2021, FONTES.exame2026],
  },
  {
    chave: "noite",
    slug: "coca-cola-zero-cafeina-zero-acucar",
    nome: "Coca-Cola Zero Cafeína Zero Açúcar",
    curto: "Zero Cafeína",
    artigo: "a",
    hora: "22:00",
    momento: "noite",
    tema: "noite",
    cor: "#1D1A14",
    foto: {
      src: "/img/latas/coca-cola-zero-cafeina-zero-acucar.png",
      largura: 447,
      altura: 447,
      fundo: "#000000",
      alt: "Lata de Coca-Cola Zero Cafeína Zero Açúcar de 350 ml: preta, com o logo e a fita em dourado e os dizeres zero cafeína, zero açúcar, zero calorias.",
    },
    cartaz: "/img/lata/noite.webp",
    tarjas: ["zero cafeína", "350 ml"],
    chamada:
      "Preta e dourada, lançada em 2026 para as ocasiões da noite: o jantar, o filme, a conversa que se estende. Zero cafeína, zero açúcar e zero calorias, como avisa a própria lata.",
    resumo: "Zero cafeína, zero açúcar e zero calorias, na lata preta de 2026.",
    titulo: "Coca-Cola Zero Cafeína Zero Açúcar | Coca-Cola Brasil",
    descricao:
      "Coca-Cola Zero Cafeína Zero Açúcar, a lata preta e dourada lançada no Brasil em 2026 para as ocasiões noturnas: ingredientes, adoçantes e tabela oficial.",
    abertura:
      "A marca a apresentou em setembro de 2026, no Rio Gastronomia, como opção para as ocasiões noturnas: jantar, filmes e séries, encontros com amigos e família e a pausa no fim do dia.",
    destaques: [
      { valor: "0", texto: "de cafeína, açúcar e calorias, como diz o comunicado de lançamento", fonte: FONTES.zeroCafeina },
      { valor: "2026", texto: "lançamento em setembro, no Rio Gastronomia, com degustação", fonte: FONTES.zeroCafeina },
      { valor: "350 ml", texto: "latas de até 350 ml, em todas as regiões do Brasil", fonte: FONTES.zeroCafeina },
    ],
    tabela: [
      { nome: "Valor energético", valor: "0", unidade: "kcal" },
      { nome: "Açúcares totais", valor: "0", unidade: "g" },
      { nome: "Açúcares adicionados", valor: "0", unidade: "g" },
      { nome: "Sódio", valor: "24", unidade: "mg" },
    ],
    naLata:
      "Sem cafeína: o comunicado de lançamento a descreve como zero cafeína, zero açúcar e zero calorias. Os edulcorantes, a cada 100 ml, são ciclamato de sódio (27 mg), acesulfame de potássio (15 mg) e aspartame (12 mg).",
    ingredientes:
      "Água gaseificada, extrato de noz de cola, corante caramelo IV, aroma natural, edulcorantes ciclamato de sódio (27 mg), acesulfame de potássio (15 mg) e aspartame (12 mg) por 100 ml, acidulante ácido fosfórico, conservador benzoato de sódio e regulador de acidez citrato trissódico. Contém fenilalanina. Não contém glúten.",
    ingredientesFonte: FONTES.produtos,
    aviso: null,
    fontes: [FONTES.produtos, FONTES.zeroCafeina, FONTES.mm2026],
  },
];

/** Linhas da tabela de comparação (valores da tabela oficial, porção de 200 ml). */
export const COMPARACAO = [
  { nome: "Hora neste site", valores: ["12:30, almoço", "17:30, fim de tarde", "22:00, noite"] },
  { nome: "Valor energético", nota: "por 200 ml", valores: ["85 kcal", "0 kcal", "0 kcal"], numeros: true },
  { nome: "Açúcares", nota: "por 200 ml", valores: ["21 g", "0 g", "0 g"], numeros: true },
  { nome: "Sódio", nota: "por 200 ml", valores: ["10 mg", "28 mg", "24 mg"], numeros: true },
  { nome: "Cafeína", valores: ["35 mg por lata de 350 ml", "não informada na página oficial", "zero"] },
  { nome: "Adoçada com", valores: ["açúcar", "não informado na página oficial", "ciclamato, acesulfame de potássio e aspartame"] },
  { nome: "Lata", valores: ["vermelha, logo branco", "vermelha, letras pretas", "preta, logo dourado"] },
];
