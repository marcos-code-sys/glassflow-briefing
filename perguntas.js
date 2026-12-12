/**
 * perguntas.js
 * ---------------------------------------------------------------------------
 * Conteúdo do questionário, separado da lógica (app.js).
 * Para mudar um texto, adicionar ou remover uma pergunta, edite só este arquivo.
 *
 * Estrutura de cada bloco:
 *   titulo : nome do bloco (aparece no cabeçalho azul)
 *   nota   : texto da faixa amarela "Hoje no app" (null = bloco sem faixa)
 *   itens  : lista de perguntas, cada uma com { numero, texto }
 *
 * Os números devem ser únicos e sequenciais: viram o id do campo (p1, p2...)
 * e o prefixo do rótulo no e-mail (P01, P02...).
 *
 * "Object.freeze" impede alterações acidentais nos dados em tempo de execução.
 * ---------------------------------------------------------------------------
 */
const BLOCOS = Object.freeze([
  {
    titulo: "1. Folga de corte do vidro",
    nota: "Hoje no app: folha fixa +20 mm na largura e +20 mm na altura; folha móvel de correr +40 mm na largura e 0 na altura; demais folhas sem folga. Depois da folga, a medida é arredondada para cima em múltiplos de 50 mm.",
    itens: [
      { numero: 1, texto: "Esses valores de folga estão certos? Quais são os corretos para folha fixa e folha móvel?" },
      { numero: 2, texto: "A folga muda se o vidro for lapidado, ou tiver furação ou recorte de engenharia? Quanto muda em cada caso?" },
      { numero: 3, texto: "A folga muda conforme a espessura do vidro (8 mm × 10 mm, por exemplo)?" },
      { numero: 4, texto: "O arredondamento em múltiplos de 50 mm vale para todo vidro ou só para cobrança? A medida enviada à têmpera é a exata?" },
    ],
  },
  {
    titulo: "2. Divisão das folhas no vão",
    nota: "Hoje no app: bandeira fixa = 25% da altura do vão; peitoril fixo = 30% da altura; janela de 3 folhas com móvel central = 25% / 50% / 25% da largura.",
    itens: [
      { numero: 5, texto: "Essas proporções são as usadas na prática? Quais são as corretas?" },
      { numero: 6, texto: "Bandeira e peitoril costumam ter altura fixa em mm (ex.: sempre 400 mm) em vez de percentual?" },
      { numero: 7, texto: "Em janelas de correr, quanto uma folha sobrepõe a outra (transpasse)?" },
    ],
  },
  {
    titulo: "3. Perfis de alumínio",
    nota: "Hoje no app: trilho superior, trilho inferior, capa e click = 1 × a largura do vão; perfil U só nas folhas fixas; perfil U de 8 mm passa a 10 mm quando o vidro tem 10 mm ou mais.",
    itens: [
      { numero: 8, texto: "Trilhos, capa e click são calculados assim (1 × a largura)? Há perda ou sobra a somar?" },
      { numero: 9, texto: "Em que tipologias o perfil U é usado, e em quais lados da folha (topo, base, laterais)?" },
      { numero: 10, texto: "A troca do U de 8 mm pelo de 10 mm conforme a espessura está certa?" },
      { numero: 11, texto: "O alumínio é vendido em barras de 6 m? O orçamento cobra a barra inteira ou só os metros usados?" },
    ],
  },
  {
    titulo: "4. Ferragens por tipologia",
    nota: null,
    itens: [
      { numero: 12, texto: "Quantas roldanas leva cada folha móvel de correr?" },
      { numero: 13, texto: "Quando usar o bate-fecha Ref. 1571 e quando o Ref. 1570 (vidro × alvenaria)?" },
      { numero: 14, texto: "Escovinha, silicone, parafuso e bucha: como estimar a quantidade (por metro, por vão, por unidade)?" },
      { numero: 15, texto: "Quais tipologias levam fechadura ou puxador, e de que tipo?" },
    ],
  },
  {
    titulo: "5. Tipos de vidro por linha",
    nota: "Hoje no app: a Linha Engenharia aceita Temperado e Laminado Temperado. Laminado comum e vidro float (comum) só aparecem na Linha Esquadria.",
    itens: [
      { numero: 16, texto: "A Linha Engenharia pode usar Laminado Temperado? (A especificação original dizia \"somente temperado\".)" },
      { numero: 17, texto: "A Linha Esquadria deve oferecer vidro comum / float como opção?" },
      { numero: 18, texto: "Além da regra da porta (sem 6 mm; padrão 8 e 10 mm), há espessura mínima para box, guarda-corpo, sacada ou vitrine?" },
    ],
  },
  {
    titulo: "6. Preços e mão de obra",
    nota: "Hoje no app: todos os preços são valores fictícios de partida, e os kits de alumínio estão com preço zero.",
    itens: [
      { numero: 19, texto: "Qual o preço médio do m² de vidro por tipo e espessura (temperado 8 mm, 10 mm, laminado etc.)? Pode ser tabela de fornecedor." },
      { numero: 20, texto: "Como a mão de obra é cobrada: por m², por peça, por vão ou valor fixo?" },
      { numero: 21, texto: "Qual percentual de lucro sobre o custo é comum no mercado? (O exemplo da especificação é 60%.)" },
      { numero: 22, texto: "Qual valor por m² se usa no orçamento \"por metro quadrado\"? Muda por tipo de projeto?" },
      { numero: 23, texto: "Quais tamanhos de kit de alumínio existem por tipologia, e quanto custa cada um?" },
    ],
  },
  {
    titulo: "7. Catálogo de tipologias",
    nota: "Hoje no app: além das 21 tipologias da especificação, há 56 tipologias criadas por suposição (portas, box, espelhos, guarda-corpo, sacadas, muro, vitrine, articulados e 11 da Linha Esquadria). Os códigos e a divisão das folhas delas não foram validados.",
    itens: [
      { numero: 24, texto: "Pode revisar as 56 tipologias complementares e marcar quais existem, quais faltam e quais devem sair?" },
      { numero: 25, texto: "Existe um padrão de códigos no setor (como JTC-2F) para portas, box e demais tipos?" },
      { numero: 26, texto: "No guarda-corpo, o corrimão é cobrado como item à parte, por metro?" },
    ],
  },
  {
    titulo: "8. Altura da fechadura (P1)",
    nota: null,
    itens: [
      { numero: 27, texto: "Existe altura padrão de fechadura a sugerir automaticamente, ou é sempre medida na obra?" },
      { numero: 28, texto: "Os ajustes finos por folha (ex.: F1 → altura −60 mm) seguem regra fixa ou são caso a caso?" },
    ],
  },
]);

/** Bloco extra, fora da numeração: campo livre para o especialista. */
const OBSERVACOES = Object.freeze({
  titulo: "Observações gerais do especialista",
  nota: "Espaço livre para anotar o que ele achar importante e que não foi perguntado.",
});
