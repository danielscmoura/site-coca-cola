# Direção visual — Coca-Cola Brasil (conceito)

Conceito de site independente. Sem vínculo com a The Coca-Cola Company.

## Brief

- **Assunto:** Coca-Cola Brasil e as três Coca-Colas em lata de 350 ml: Sabor Original, Zero
  Açúcar e Zero Cafeína Zero Açúcar.
- **Público:** quem bebe Coca-Cola no Brasil e quer saber a diferença entre as três; quem avalia
  o conceito (portfólio, apresentação).
- **Trabalho principal da página:** mostrar qual Coca-Cola combina com cada hora do dia e levar
  a cada produto.
- **Ideia em uma frase:** o site atravessa um dia — almoço no vermelho da Original, fim de tarde
  na Zero Açúcar, noite no preto e dourado da Zero Cafeína Zero Açúcar (a marca lançou essa lata
  para as ocasiões noturnas).

## Referências (skill taste) e o que cada uma empresta

| Referência | Movimento | Como vira Coca-Cola |
|---|---|---|
| OLIPOP | Sabor = cor; uma tinta segura tudo | Cada lata tem a sua pele (vermelho, vermelho com preto, preto com dourado) |
| Collider | Lata girando no scroll; mundo + estrutura | A lata 3D fica presa enquanto o dia passa; abaixo, comparação clara |
| Koffiracha | Produto como herói, letra gigante como imagem | Título condensado enorme ao lado da lata |
| Liquid Death | Preto + um metálico | O capítulo da noite: preto quente + dourado da lata |

## Paleta (tirada das fotos e do logo oficial)

| Token | Hex | Papel | Contraste |
|---|---|---|---|
| `--vermelho` | #E61D2B | Superfície do meio-dia, títulos em fundo branco | branco sobre ele 4,6:1 |
| `--vermelho-fundo` | #B90E13 | Fim de tarde, botões e texto pequeno vermelho | branco sobre ele 6,7:1 |
| `--vermelho-poente` | #7A0A0E | Passagem do fim de tarde para a noite | branco 11,2:1 |
| `--noite` | #1D1A14 | Fundo da noite, rodapé, tinta sobre branco | sobre branco 17,4:1 |
| `--noite-2` | #2A251C | Cartões e camadas da noite | — |
| `--dourado` | #CDB26D | Destaque da noite, tarjas | sobre noite 8,4:1 |
| `--gelo` | #F3F4F6 | Seções claras alternadas (as fotos têm fundo branco) | tinta 15,8:1 |
| `--tinta-suave` | #5E574C | Texto secundário no claro | sobre branco 7,1:1 |
| `--noite-suave` | #A89F8F | Texto secundário na noite | sobre noite 6,6:1 |

Regras: preto sobre o vermelho da lata Zero Açúcar (#C31B1D) só em letra grande (3,5:1), como
o "ZERO AÇÚCAR" da lata. Texto pequeno sobre o vermelho vivo, sempre branco e com 16 px ou mais.
Texto vermelho pequeno no gelo usa `--vermelho-fundo` (6,1:1); o vermelho vivo ali dá 4,2:1.

## Composição

```
Home (primeira tela / página inteira)
  Estratégia   D (cor da marca como superfície) virando C (palco escuro) na noite
  Vermelho     #E61D2B meio-dia                         70% / 22%
  Poente       #B90E13 → #7A0A0E fim de tarde            0% / 14%
  Noite        #1D1A14 + #2A251C                          0% / 30%
  Claro        branco e gelo, cartões das fotos           0% / 20%
  Imagem       lata 3D e fotos                           25% / 14%
  Sinal        pílula branca com rótulo vermelho no vermelho (6,7:1);
               pílula vermelho-fundo com rótulo branco no claro (6,7:1);
               pílula dourada com rótulo noite na noite (8,4:1)
  Ritmo        vermelho, poente, noite, claro (as três), vermelho (história), noite (rodapé)
```

A página termina no tom mais fundo (rodapé noite), como as referências claras fazem.

## Tipografia

Archivo (Google Fonts, variável: largura 62–125, peso 100–900). Uma família, papéis fixos, como
as letras da própria lata: condensada e grossa ("ZERO AÇÚCAR"), larga e espaçada ("SABOR
ORIGINAL").

| Papel | Peso / largura | Tamanho (celular → desktop) | Entrelinha / espaço |
|---|---|---|---|
| Título da abertura | 800 / 68 | 56 → 144 px | 0,88 / −0,015em |
| Título de capítulo | 800 / 72 | 44 → 96 px | 0,92 / −0,01em |
| Subtítulo | 700 / 85 | 24 → 36 px | 1,1 |
| Texto | 400 / 100 | 17 → 18 px | 1,55 |
| Rótulo (hora, tamanho da lata) | 600 / 125, caixa-alta | 13 px | +0,16em |
| Relógio | 300 / 62, algarismos tabulares | 20 px | — |

A TCCC Unity (fonte da marca) não tem licença pública para web; a Archivo é a substituta.

## Elementos

- **Botões:** pílulas de 48 px, rótulo 700 em caixa normal, a cor vira com a superfície.
- **Tarjas:** a faixa dourada com texto preto da lata Zero Cafeína vira o selo do site
  ("350 ml", "zero açúcar"). No vermelho: faixa branca com texto vermelho-fundo. Cantos retos.
- **Navegação:** fixa no topo, com o fundo da seção que passa embaixo dela, logo em
  `currentColor` (branco no dia, dourado à noite, vermelho no claro), links Produtos e História;
  na home, um relógio que anda de 12:00 a 22:00 com o scroll. No celular os dois links cabem ao
  lado do logo e do relógio, então não há botão Menu (decidido na construção).
- **Cartões das fotos:** raio 20 px, fundo igual ao da foto (branco para a Original e a Zero
  Açúcar, preto para a Zero Cafeína), sem sombra; foto sem recorte.
- **Tabela de comparação:** linhas finas de 1 px, números grandes, sem zebra.
- **Rótulos acima de títulos:** só a hora do capítulo e o tamanho da lata — cada um diz algo
  diferente.

## O momento forte

A lata 3D presa na tela gira com o scroll e "enche" com o próximo sabor: o rótulo novo sobe de
baixo para cima com uma borda de espuma, enquanto o fundo passa de vermelho para poente e noite.

- **Toque:** funciona com o scroll nativo; nos produtos, arrastar gira a lata.
- **Movimento reduzido:** a lata fica parada num ângulo bom e o rótulo troca na hora.
- **Sem WebGL ou JS:** aparecem as fotos das latas; todo o texto é HTML.

**A abertura** (só na home, na primeira visita da sessão) prepara esse momento sem competir com
ele, num tom aconchegante: o logo se escreve devagar sobre o vermelho, com uma luz quente de
abajur no meio, e desliza até o lugar dele no topo enquanto o vermelho some. Em 2,85 s a lata já
está chegando. Pula com qualquer toque, tecla ou rolagem; com movimento reduzido não aparece.
(A primeira versão era a tampa da lata se abrindo, com "pssst" e bolhas; o Daniel preferiu o logo.)

## Prova que esse público confia

Herança (desde quando está no Brasil), números do Sistema Coca-Cola Brasil e uma comparação
honesta de açúcar, calorias e cafeína — só com fatos conferidos (docs/FATOS.md).

## Mapa do site

```
/                                         Home: um dia inteiro (lata 3D)
/produtos/                                As três + comparação
/produtos/coca-cola-original/             Produto
/produtos/coca-cola-zero-acucar/          Produto
/produtos/coca-cola-zero-cafeina-zero-acucar/  Produto
/historia/                                A Coca-Cola no Brasil
/404.html
```

## Esboço da home

```
DESKTOP 1440                                   CELULAR 375
┌──────────────────────────────────────────┐   ┌───────────────────┐
│ logo        12:00     Produtos  História │   │ logo 12:00 Produtos História │
├─────────────────────────┬────────────────┤   ├───────────────────┤
│ Uma Coca-Cola           │                │   │   lata 3D presa   │
│ para cada hora          │   lata 3D      │   │   (48% da altura) │
│ do dia.                 │   presa        │   ├───────────────────┤
│ [Ver as três] [História]│   (sticky)     │   │ Uma Coca-Cola     │
├─────────────────────────┤                │   │ para cada hora... │
│ 12:00 — almoço          │                │   │ [Ver as três]     │
│ Coca-Cola Original      │                │   ├───────────────────┤
├─────────────────────────┤  fundo muda:   │   │ 12:00 — almoço    │
│ 17:30 — fim de tarde    │  vermelho →    │   │ ...               │
│ Coca-Cola Zero Açúcar   │  poente →      │   └───────────────────┘
├─────────────────────────┤  noite         │
│ 22:00 — noite           │                │
│ Zero Cafeína Zero Açúcar│                │
├─────────────────────────┴────────────────┤
│ As três (cartões com as fotos)            │
├──────────────────────────────────────────┤
│ História (faixa vermelha)                 │
├──────────────────────────────────────────┤
│ rodapé noite + aviso de conceito          │
└──────────────────────────────────────────┘
```

## Crítica do plano

- Vermelho + letra grande sozinho seria o site de qualquer refrigerante. O que é só deste:
  o relógio que anda, a lata que enche com o próximo sabor, as tarjas da lata como selo e a
  noite dourada que vem do posicionamento real da Zero Cafeína.
- Cortado: animação de entrada em cada seção (cara de modelo pronto) e destaque de uma palavra
  em outra cor nos títulos.
