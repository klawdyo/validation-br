/**
 * Resultados de referência ("golden"), copiados da pixjs (../pixjs/tests/fixtures/payloads.ts).
 *
 * Cada `expected` foi produzido pelo código original da pixjs (v0.9.0) e não deve
 * ser alterado, exceto nos casos marcados com "LIB:", que mudaram por decisão da
 * lib (ver .tasks/pix-generate.md):
 *
 * - a chave passa pela PixKey: e-mail e chave aleatória saem em minúsculas, e a
 *   chave aleatória precisa ser um UUID v4 (o formato do DICT);
 * - nome, cidade e descrição só levam ASCII: símbolos como º são removidos;
 * - o CEP passa pela classe CEP: um CEP inválido gera erro em vez de ser omitido,
 *   e o CEP como número é rejeitado (o número apaga o zero à esquerda).
 *
 * Os dados pessoais da pixjs (chaves, nomes e telefone) foram trocados por dados
 * fictícios. Os códigos esperados foram refeitos sem usar a lib: os campos foram
 * lidos, os valores trocados, os tamanhos refeitos e o CRC recalculado.
 */

/** Um caso de referência: entrada e código copia e cola esperado */
export interface PayloadCase {
  /** Descrição do cenário */
  title: string;
  /** Dados informados à biblioteca */
  input: Record<string, string | number | boolean | null>;
  /** Linha digitável gerada pelo código original */
  expected: string;
}

/** Casos agrupados por assunto */
export const payloads: Record<string, PayloadCase[]> = {
  // Exemplos do repositório
  "Exemplos do repositório": [
    {
      title: "examples/pix.js com chave cpf",
      input: {"key":"123.456.789-09","name":"Fulano Beltrano da Silva Souza","city":"Assú/RN","amount":12.69,"zipcode":"59650000","txId":"1X2Azzzzzzzz3","isUnique":false,"description":"Manutenção Mensal"},
      expected: "00020126540014BR.GOV.BCB.PIX0111123456789090217Manutencao Mensal520400005303986540512.695802BR5924Fulano Beltrano da Silva6007Assu/RN610859650000625105131X2Azzzzzzzz350300017BR.GOV.BCB.BRCODE01051.0.06304F951",
    },
    {
      title: "examples/pix.js com chave cnpj",
      input: {"key":"11.222.333/0001-81","name":"Fulano Beltrano da Silva Souza","city":"Assú/RN","amount":12.69,"zipcode":"59650000","txId":"1X2Azzzzzzzz3","isUnique":false,"description":"Manutenção Mensal"},
      expected: "00020126570014BR.GOV.BCB.PIX0114112223330001810217Manutencao Mensal520400005303986540512.695802BR5924Fulano Beltrano da Silva6007Assu/RN610859650000625105131X2Azzzzzzzz350300017BR.GOV.BCB.BRCODE01051.0.06304CC53",
    },
    {
      title: "examples/pix.js com chave random",
      input: {"key":"3066362f-020c-4b46-9c1b-4ee3cf8a1bcc","name":"Fulano Beltrano da Silva Souza","city":"Assú/RN","amount":12.69,"zipcode":"59650000","txId":"1X2Azzzzzzzz3","isUnique":false,"description":"Manutenção Mensal"},
      expected: "00020126790014BR.GOV.BCB.PIX01363066362f-020c-4b46-9c1b-4ee3cf8a1bcc0217Manutencao Mensal520400005303986540512.695802BR5924Fulano Beltrano da Silva6007Assu/RN610859650000625105131X2Azzzzzzzz350300017BR.GOV.BCB.BRCODE01051.0.06304D11B",
    },
    {
      title: "examples/pix.js com chave email",
      input: {"key":"fulano@exemplo.com","name":"Fulano Beltrano da Silva Souza","city":"Assú/RN","amount":12.69,"zipcode":"59650000","txId":"1X2Azzzzzzzz3","isUnique":false,"description":"Manutenção Mensal"},
      expected: "00020126610014BR.GOV.BCB.PIX0118fulano@exemplo.com0217Manutencao Mensal520400005303986540512.695802BR5924Fulano Beltrano da Silva6007Assu/RN610859650000625105131X2Azzzzzzzz350300017BR.GOV.BCB.BRCODE01051.0.06304FDDB",
    },
    {
      title: "examples/pix.js com chave phone",
      input: {"key":"+55 (11) 9 8765-4321","name":"Fulano Beltrano da Silva Souza","city":"Assú/RN","amount":12.69,"zipcode":"59650000","txId":"1X2Azzzzzzzz3","isUnique":false,"description":"Manutenção Mensal"},
      expected: "00020126570014BR.GOV.BCB.PIX0114+55119876543210217Manutencao Mensal520400005303986540512.695802BR5924Fulano Beltrano da Silva6007Assu/RN610859650000625105131X2Azzzzzzzz350300017BR.GOV.BCB.BRCODE01051.0.063045130",
    },
    {
      title: "examples/qrcode.js (linha digitável)",
      input: {"key":"3066362f-020c-4b46-9c1b-4ee3cf8a1bcc","amount":349.99,"txId":"12345","name":"Fulano Beltrano da Silva Souza","city":"Assu/RN","zipcode":"59650000","description":"Parcela 1/24 - Sistema + Site","isUnique":true},
      expected: "00020101021226860014BR.GOV.BCB.PIX01363066362f-020c-4b46-9c1b-4ee3cf8a1bcc0224Parcela 1/24 - Sistema +5204000053039865406349.995802BR5924Fulano Beltrano da Silva6007Assu/RN610859650000624305051234550300017BR.GOV.BCB.BRCODE01051.0.063043D23",
    },
    {
      title: "readme: estático simples",
      input: {"key":"3066362f-020c-4b46-9c1b-4ee3cf8a1bcc","name":"Fulano Beltrano da Silva Souza","city":"Assu/RN","txId":"ASD123"},
      expected: "00020126580014BR.GOV.BCB.PIX01363066362f-020c-4b46-9c1b-4ee3cf8a1bcc5204000053039865802BR5924Fulano Beltrano da Silva6007Assu/RN62440506ASD12350300017BR.GOV.BCB.BRCODE01051.0.06304C801",
    },
    {
      title: "readme: valor fixo",
      input: {"key":"3066362f-020c-4b46-9c1b-4ee3cf8a1bcc","name":"Fulano Beltrano da Silva Souza","city":"Assu/RN","txId":"ASD123","amount":50.99},
      expected: "00020126580014BR.GOV.BCB.PIX01363066362f-020c-4b46-9c1b-4ee3cf8a1bcc520400005303986540550.995802BR5924Fulano Beltrano da Silva6007Assu/RN62440506ASD12350300017BR.GOV.BCB.BRCODE01051.0.063048B15",
    },
    {
      title: "readme: valor e descrição",
      input: {"key":"3066362f-020c-4b46-9c1b-4ee3cf8a1bcc","name":"Fulano Beltrano da Silva Souza","city":"Assu/RN","txId":"12345","amount":349.99,"zipcode":"59650000","description":"Parcela 1/24 - Sistema + Site"},
      expected: "00020126860014BR.GOV.BCB.PIX01363066362f-020c-4b46-9c1b-4ee3cf8a1bcc0224Parcela 1/24 - Sistema +5204000053039865406349.995802BR5924Fulano Beltrano da Silva6007Assu/RN610859650000624305051234550300017BR.GOV.BCB.BRCODE01051.0.063044706",
    },
  ],
  // Tipos e formatos de chave
  "Tipos e formatos de chave": [
    {
      title: "CPF formatado",
      input: {"key":"123.456.789-09","name":"Fulano de Tal","city":"Assu","txId":"ABC123"},
      expected: "00020126330014BR.GOV.BCB.PIX0111123456789095204000053039865802BR5913Fulano de Tal6004Assu62440506ABC12350300017BR.GOV.BCB.BRCODE01051.0.063046000",
    },
    {
      title: "CPF só com números",
      input: {"key":"12345678909","name":"Fulano de Tal","city":"Assu","txId":"ABC123"},
      expected: "00020126330014BR.GOV.BCB.PIX0111123456789095204000053039865802BR5913Fulano de Tal6004Assu62440506ABC12350300017BR.GOV.BCB.BRCODE01051.0.063046000",
    },
    {
      title: "CPF parcialmente formatado",
      input: {"key":"123456789-09","name":"Fulano de Tal","city":"Assu","txId":"ABC123"},
      expected: "00020126330014BR.GOV.BCB.PIX0111123456789095204000053039865802BR5913Fulano de Tal6004Assu62440506ABC12350300017BR.GOV.BCB.BRCODE01051.0.063046000",
    },
    {
      title: "CNPJ formatado",
      input: {"key":"11.222.333/0001-81","name":"Fulano de Tal","city":"Assu","txId":"ABC123"},
      expected: "00020126360014BR.GOV.BCB.PIX0114112223330001815204000053039865802BR5913Fulano de Tal6004Assu62440506ABC12350300017BR.GOV.BCB.BRCODE01051.0.063043ED2",
    },
    {
      title: "CNPJ só com números",
      input: {"key":"11222333000181","name":"Fulano de Tal","city":"Assu","txId":"ABC123"},
      expected: "00020126360014BR.GOV.BCB.PIX0114112223330001815204000053039865802BR5913Fulano de Tal6004Assu62440506ABC12350300017BR.GOV.BCB.BRCODE01051.0.063043ED2",
    },
    {
      title: "CNPJ parcialmente formatado",
      input: {"key":"112223330001-81","name":"Fulano de Tal","city":"Assu","txId":"ABC123"},
      expected: "00020126360014BR.GOV.BCB.PIX0114112223330001815204000053039865802BR5913Fulano de Tal6004Assu62440506ABC12350300017BR.GOV.BCB.BRCODE01051.0.063043ED2",
    },
    {
      title: "e-mail com subdomínio e +",
      input: {"key":"maria.silva+pix@loja.com.br","name":"Fulano de Tal","city":"Assu","txId":"ABC123"},
      expected: "00020126490014BR.GOV.BCB.PIX0127maria.silva+pix@loja.com.br5204000053039865802BR5913Fulano de Tal6004Assu62440506ABC12350300017BR.GOV.BCB.BRCODE01051.0.063047BCB",
    },
    {
      // LIB: a PixKey converte o e-mail para minúsculas
      title: "e-mail em maiúsculas",
      input: {"key":"FINANCEIRO@EMPRESA.COM","name":"Fulano de Tal","city":"Assu","txId":"ABC123"},
      expected: "00020126440014BR.GOV.BCB.PIX0122financeiro@empresa.com5204000053039865802BR5913Fulano de Tal6004Assu62440506ABC12350300017BR.GOV.BCB.BRCODE01051.0.06304A1D3",
    },
    {
      title: "telefone limpo",
      input: {"key":"+5511987654321","name":"Fulano de Tal","city":"Assu","txId":"ABC123"},
      expected: "00020126360014BR.GOV.BCB.PIX0114+55119876543215204000053039865802BR5913Fulano de Tal6004Assu62440506ABC12350300017BR.GOV.BCB.BRCODE01051.0.06304589E",
    },
    {
      title: "telefone formatado",
      input: {"key":"+55 (11) 98765-4321","name":"Fulano de Tal","city":"Assu","txId":"ABC123"},
      expected: "00020126360014BR.GOV.BCB.PIX0114+55119876543215204000053039865802BR5913Fulano de Tal6004Assu62440506ABC12350300017BR.GOV.BCB.BRCODE01051.0.06304589E",
    },
    {
      // LIB: o UUID original (123e4567-e89b-12d3-...) é v1; a chave aleatória do DICT é v4
      title: "chave aleatória",
      input: {"key":"3066362f-020c-4b46-9c1b-4ee3cf8a1bcc","name":"Fulano de Tal","city":"Assu","txId":"ABC123"},
      expected: "00020126580014BR.GOV.BCB.PIX01363066362f-020c-4b46-9c1b-4ee3cf8a1bcc5204000053039865802BR5913Fulano de Tal6004Assu62440506ABC12350300017BR.GOV.BCB.BRCODE01051.0.06304EF98",
    },
    {
      // LIB: UUID v4 e convertido para minúsculas pela PixKey (antes era mantido como veio)
      title: "chave aleatória em maiúsculas (convertida para minúsculas)",
      input: {"key":"3066362F-020C-4B46-9C1B-4EE3CF8A1BCC","name":"Fulano de Tal","city":"Assu","txId":"ABC123"},
      expected: "00020126580014BR.GOV.BCB.PIX01363066362f-020c-4b46-9c1b-4ee3cf8a1bcc5204000053039865802BR5913Fulano de Tal6004Assu62440506ABC12350300017BR.GOV.BCB.BRCODE01051.0.06304EF98",
    },
  ],
  // Nomes com acentos e caracteres especiais
  "Nomes com acentos e caracteres especiais": [
    {
      title: "til e cedilha",
      input: {"key":"fulano@exemplo.com","name":"João da Conceição","city":"Assu","txId":"ABC123"},
      expected: "00020126400014BR.GOV.BCB.PIX0118fulano@exemplo.com5204000053039865802BR5917Joao da Conceicao6004Assu62440506ABC12350300017BR.GOV.BCB.BRCODE01051.0.0630476C1",
    },
    {
      title: "vários acentos agudos",
      input: {"key":"fulano@exemplo.com","name":"José Antônio Araújo","city":"Assu","txId":"ABC123"},
      expected: "00020126400014BR.GOV.BCB.PIX0118fulano@exemplo.com5204000053039865802BR5919Jose Antonio Araujo6004Assu62440506ABC12350300017BR.GOV.BCB.BRCODE01051.0.06304E0D9",
    },
    {
      title: "circunflexo e crase",
      input: {"key":"fulano@exemplo.com","name":"Antônia Ângela Às Vêzes","city":"Assu","txId":"ABC123"},
      expected: "00020126400014BR.GOV.BCB.PIX0118fulano@exemplo.com5204000053039865802BR5923Antonia Angela As Vezes6004Assu62440506ABC12350300017BR.GOV.BCB.BRCODE01051.0.06304E459",
    },
    {
      title: "tudo em maiúsculas",
      input: {"key":"fulano@exemplo.com","name":"MARIA DAS GRAÇAS ÂNGELO","city":"Assu","txId":"ABC123"},
      expected: "00020126400014BR.GOV.BCB.PIX0118fulano@exemplo.com5204000053039865802BR5923MARIA DAS GRACAS ANGELO6004Assu62440506ABC12350300017BR.GOV.BCB.BRCODE01051.0.06304725A",
    },
    {
      title: "trema, ampersand e ponto",
      input: {"key":"fulano@exemplo.com","name":"Müller Açaí & Cia. Ltda.","city":"Assu","txId":"ABC123"},
      expected: "00020126400014BR.GOV.BCB.PIX0118fulano@exemplo.com5204000053039865802BR5924Muller Acai & Cia. Ltda.6004Assu62440506ABC12350300017BR.GOV.BCB.BRCODE01051.0.0630460D6",
    },
    {
      title: "ñ e apóstrofo",
      input: {"key":"fulano@exemplo.com","name":"Íñigo D'Ávila Peña","city":"Assu","txId":"ABC123"},
      expected: "00020126400014BR.GOV.BCB.PIX0118fulano@exemplo.com5204000053039865802BR5918Inigo D'Avila Pena6004Assu62440506ABC12350300017BR.GOV.BCB.BRCODE01051.0.06304C834",
    },
    {
      title: "razão social acima de 25 caracteres",
      input: {"key":"fulano@exemplo.com","name":"Padaria Pão de Açúcar Comércio de Alimentos ME","city":"Assu","txId":"ABC123"},
      expected: "00020126400014BR.GOV.BCB.PIX0118fulano@exemplo.com5204000053039865802BR5925Padaria Pao de Acucar Com6004Assu62440506ABC12350300017BR.GOV.BCB.BRCODE01051.0.06304E24D",
    },
    {
      title: "25º caractere é espaço (aparado)",
      input: {"key":"fulano@exemplo.com","name":"Francisco das Chagas Lima Neto","city":"Assu","txId":"ABC123"},
      expected: "00020126400014BR.GOV.BCB.PIX0118fulano@exemplo.com5204000053039865802BR5925Francisco das Chagas Lima6004Assu62440506ABC12350300017BR.GOV.BCB.BRCODE01051.0.06304DADD",
    },
    {
      title: "espaços nas bordas",
      input: {"key":"fulano@exemplo.com","name":"  Cícero Romão  ","city":"Assu","txId":"ABC123"},
      expected: "00020126400014BR.GOV.BCB.PIX0118fulano@exemplo.com5204000053039865802BR5912Cicero Romao6004Assu62440506ABC12350300017BR.GOV.BCB.BRCODE01051.0.063042F15",
    },
    {
      title: "exatamente 25 caracteres",
      input: {"key":"fulano@exemplo.com","name":"Sebastião Gonçalves Sousa","city":"Assu","txId":"ABC123"},
      expected: "00020126400014BR.GOV.BCB.PIX0118fulano@exemplo.com5204000053039865802BR5925Sebastiao Goncalves Sousa6004Assu62440506ABC12350300017BR.GOV.BCB.BRCODE01051.0.063041969",
    },
    {
      title: "um único caractere",
      input: {"key":"fulano@exemplo.com","name":"É","city":"Assu","txId":"ABC123"},
      expected: "00020126400014BR.GOV.BCB.PIX0118fulano@exemplo.com5204000053039865802BR5901E6004Assu62440506ABC12350300017BR.GOV.BCB.BRCODE01051.0.063043CB0",
    },
    {
      // LIB: só ASCII; o º é removido
      title: "símbolo fora da tabela de acentos (º, removido)",
      input: {"key":"fulano@exemplo.com","name":"Cartório 1º Ofício","city":"Assu","txId":"ABC123"},
      expected: "00020126400014BR.GOV.BCB.PIX0118fulano@exemplo.com5204000053039865802BR5917Cartorio 1 Oficio6004Assu62440506ABC12350300017BR.GOV.BCB.BRCODE01051.0.06304DDE5",
    },
  ],
  // Cidades
  "Cidades": [
    {
      title: "São Paulo",
      input: {"key":"fulano@exemplo.com","name":"Fulano de Tal","city":"São Paulo","txId":"ABC123"},
      expected: "00020126400014BR.GOV.BCB.PIX0118fulano@exemplo.com5204000053039865802BR5913Fulano de Tal6009Sao Paulo62440506ABC12350300017BR.GOV.BCB.BRCODE01051.0.063049329",
    },
    {
      title: "Mossoró",
      input: {"key":"fulano@exemplo.com","name":"Fulano de Tal","city":"Mossoró","txId":"ABC123"},
      expected: "00020126400014BR.GOV.BCB.PIX0118fulano@exemplo.com5204000053039865802BR5913Fulano de Tal6007Mossoro62440506ABC12350300017BR.GOV.BCB.BRCODE01051.0.063049794",
    },
    {
      title: "Brasília",
      input: {"key":"fulano@exemplo.com","name":"Fulano de Tal","city":"Brasília","txId":"ABC123"},
      expected: "00020126400014BR.GOV.BCB.PIX0118fulano@exemplo.com5204000053039865802BR5913Fulano de Tal6008Brasilia62440506ABC12350300017BR.GOV.BCB.BRCODE01051.0.06304F99B",
    },
    {
      title: "Assú/RN",
      input: {"key":"fulano@exemplo.com","name":"Fulano de Tal","city":"Assú/RN","txId":"ABC123"},
      expected: "00020126400014BR.GOV.BCB.PIX0118fulano@exemplo.com5204000053039865802BR5913Fulano de Tal6007Assu/RN62440506ABC12350300017BR.GOV.BCB.BRCODE01051.0.06304AF98",
    },
    {
      title: "Ceará-Mirim",
      input: {"key":"fulano@exemplo.com","name":"Fulano de Tal","city":"Ceará-Mirim","txId":"ABC123"},
      expected: "00020126400014BR.GOV.BCB.PIX0118fulano@exemplo.com5204000053039865802BR5913Fulano de Tal6011Ceara-Mirim62440506ABC12350300017BR.GOV.BCB.BRCODE01051.0.063042DD9",
    },
    {
      title: "Ji-Paraná",
      input: {"key":"fulano@exemplo.com","name":"Fulano de Tal","city":"Ji-Paraná","txId":"ABC123"},
      expected: "00020126400014BR.GOV.BCB.PIX0118fulano@exemplo.com5204000053039865802BR5913Fulano de Tal6009Ji-Parana62440506ABC12350300017BR.GOV.BCB.BRCODE01051.0.06304133D",
    },
    {
      title: "Foz do Iguaçu",
      input: {"key":"fulano@exemplo.com","name":"Fulano de Tal","city":"Foz do Iguaçu","txId":"ABC123"},
      expected: "00020126400014BR.GOV.BCB.PIX0118fulano@exemplo.com5204000053039865802BR5913Fulano de Tal6013Foz do Iguacu62440506ABC12350300017BR.GOV.BCB.BRCODE01051.0.0630479E6",
    },
    {
      title: "São José do Rio Preto",
      input: {"key":"fulano@exemplo.com","name":"Fulano de Tal","city":"São José do Rio Preto","txId":"ABC123"},
      expected: "00020126400014BR.GOV.BCB.PIX0118fulano@exemplo.com5204000053039865802BR5913Fulano de Tal6015Sao Jose do Rio62440506ABC12350300017BR.GOV.BCB.BRCODE01051.0.06304E7F6",
    },
    {
      title: "Santa Cruz do Capibaribe",
      input: {"key":"fulano@exemplo.com","name":"Fulano de Tal","city":"Santa Cruz do Capibaribe","txId":"ABC123"},
      expected: "00020126400014BR.GOV.BCB.PIX0118fulano@exemplo.com5204000053039865802BR5913Fulano de Tal6015Santa Cruz do C62440506ABC12350300017BR.GOV.BCB.BRCODE01051.0.063046477",
    },
    {
      title: "Rio de Janeiro",
      input: {"key":"fulano@exemplo.com","name":"Fulano de Tal","city":"Rio de Janeiro","txId":"ABC123"},
      expected: "00020126400014BR.GOV.BCB.PIX0118fulano@exemplo.com5204000053039865802BR5913Fulano de Tal6014Rio de Janeiro62440506ABC12350300017BR.GOV.BCB.BRCODE01051.0.063040527",
    },
    {
      title: "Olho d'Água",
      input: {"key":"fulano@exemplo.com","name":"Fulano de Tal","city":"Olho d'Água","txId":"ABC123"},
      expected: "00020126400014BR.GOV.BCB.PIX0118fulano@exemplo.com5204000053039865802BR5913Fulano de Tal6011Olho d'Agua62440506ABC12350300017BR.GOV.BCB.BRCODE01051.0.063049DDF",
    },
    {
      title: "ÁGUA BRANCA",
      input: {"key":"fulano@exemplo.com","name":"Fulano de Tal","city":"ÁGUA BRANCA","txId":"ABC123"},
      expected: "00020126400014BR.GOV.BCB.PIX0118fulano@exemplo.com5204000053039865802BR5913Fulano de Tal6011AGUA BRANCA62440506ABC12350300017BR.GOV.BCB.BRCODE01051.0.06304E643",
    },
    {
      title: "Paraíso do Tocantins",
      input: {"key":"fulano@exemplo.com","name":"Fulano de Tal","city":"Paraíso do Tocantins","txId":"ABC123"},
      expected: "00020126400014BR.GOV.BCB.PIX0118fulano@exemplo.com5204000053039865802BR5913Fulano de Tal6015Paraiso do Toca62440506ABC12350300017BR.GOV.BCB.BRCODE01051.0.0630403AF",
    },
  ],
  // Descrições
  "Descrições": [
    {
      title: "com acentos",
      input: {"key":"fulano@exemplo.com","name":"Fulano de Tal","city":"Assu","txId":"ABC123","description":"Manutenção Mensal"},
      expected: "00020126610014BR.GOV.BCB.PIX0118fulano@exemplo.com0217Manutencao Mensal5204000053039865802BR5913Fulano de Tal6004Assu62440506ABC12350300017BR.GOV.BCB.BRCODE01051.0.063047EEC",
    },
    {
      title: "crase e cedilha",
      input: {"key":"fulano@exemplo.com","name":"Fulano de Tal","city":"Assu","txId":"ABC123","description":"Doação à instituição"},
      expected: "00020126640014BR.GOV.BCB.PIX0118fulano@exemplo.com0220Doacao a instituicao5204000053039865802BR5913Fulano de Tal6004Assu62440506ABC12350300017BR.GOV.BCB.BRCODE01051.0.06304248E",
    },
    {
      title: "acima de 25 caracteres",
      input: {"key":"fulano@exemplo.com","name":"Fulano de Tal","city":"Assu","txId":"ABC123","description":"Mensalidade referente ao mês de março de 2026"},
      expected: "00020126680014BR.GOV.BCB.PIX0118fulano@exemplo.com0224Mensalidade referente ao5204000053039865802BR5913Fulano de Tal6004Assu62440506ABC12350300017BR.GOV.BCB.BRCODE01051.0.063042301",
    },
    {
      title: "25º caractere é espaço (aparado)",
      input: {"key":"fulano@exemplo.com","name":"Fulano de Tal","city":"Assu","txId":"ABC123","description":"Serviço de instalação do equipamento"},
      expected: "00020126680014BR.GOV.BCB.PIX0118fulano@exemplo.com0224Servico de instalacao do5204000053039865802BR5913Fulano de Tal6004Assu62440506ABC12350300017BR.GOV.BCB.BRCODE01051.0.06304D8E9",
    },
    {
      title: "só espaços (omitida)",
      input: {"key":"fulano@exemplo.com","name":"Fulano de Tal","city":"Assu","txId":"ABC123","description":"     "},
      expected: "00020126400014BR.GOV.BCB.PIX0118fulano@exemplo.com5204000053039865802BR5913Fulano de Tal6004Assu62440506ABC12350300017BR.GOV.BCB.BRCODE01051.0.0630413E7",
    },
    {
      title: "vazia (omitida)",
      input: {"key":"fulano@exemplo.com","name":"Fulano de Tal","city":"Assu","txId":"ABC123","description":""},
      expected: "00020126400014BR.GOV.BCB.PIX0118fulano@exemplo.com5204000053039865802BR5913Fulano de Tal6004Assu62440506ABC12350300017BR.GOV.BCB.BRCODE01051.0.0630413E7",
    },
    {
      // LIB: só ASCII; o º é removido
      title: "com ordinal nº (º removido)",
      input: {"key":"fulano@exemplo.com","name":"Fulano de Tal","city":"Assu","txId":"ABC123","description":"Inscrição nº 42"},
      expected: "00020126580014BR.GOV.BCB.PIX0118fulano@exemplo.com0214Inscricao n 425204000053039865802BR5913Fulano de Tal6004Assu62440506ABC12350300017BR.GOV.BCB.BRCODE01051.0.063042B26",
    },
    {
      title: "símbolos",
      input: {"key":"fulano@exemplo.com","name":"Fulano de Tal","city":"Assu","txId":"ABC123","description":"Pedido #123 (50% off) R$"},
      expected: "00020126680014BR.GOV.BCB.PIX0118fulano@exemplo.com0224Pedido #123 (50% off) R$5204000053039865802BR5913Fulano de Tal6004Assu62440506ABC12350300017BR.GOV.BCB.BRCODE01051.0.06304A56F",
    },
  ],
  // Valores
  "Valores": [
    {
      title: "número 0.01",
      input: {"key":"fulano@exemplo.com","name":"Fulano de Tal","city":"Assu","txId":"ABC123","amount":0.01},
      expected: "00020126400014BR.GOV.BCB.PIX0118fulano@exemplo.com52040000530398654040.015802BR5913Fulano de Tal6004Assu62440506ABC12350300017BR.GOV.BCB.BRCODE01051.0.06304F66F",
    },
    {
      title: "número 0.1",
      input: {"key":"fulano@exemplo.com","name":"Fulano de Tal","city":"Assu","txId":"ABC123","amount":0.1},
      expected: "00020126400014BR.GOV.BCB.PIX0118fulano@exemplo.com52040000530398654040.105802BR5913Fulano de Tal6004Assu62440506ABC12350300017BR.GOV.BCB.BRCODE01051.0.063041A80",
    },
    {
      title: "número 1",
      input: {"key":"fulano@exemplo.com","name":"Fulano de Tal","city":"Assu","txId":"ABC123","amount":1},
      expected: "00020126400014BR.GOV.BCB.PIX0118fulano@exemplo.com52040000530398654041.005802BR5913Fulano de Tal6004Assu62440506ABC12350300017BR.GOV.BCB.BRCODE01051.0.06304903C",
    },
    {
      title: "número 9.9",
      input: {"key":"fulano@exemplo.com","name":"Fulano de Tal","city":"Assu","txId":"ABC123","amount":9.9},
      expected: "00020126400014BR.GOV.BCB.PIX0118fulano@exemplo.com52040000530398654049.905802BR5913Fulano de Tal6004Assu62440506ABC12350300017BR.GOV.BCB.BRCODE01051.0.063048857",
    },
    {
      title: "número 12.69",
      input: {"key":"fulano@exemplo.com","name":"Fulano de Tal","city":"Assu","txId":"ABC123","amount":12.69},
      expected: "00020126400014BR.GOV.BCB.PIX0118fulano@exemplo.com520400005303986540512.695802BR5913Fulano de Tal6004Assu62440506ABC12350300017BR.GOV.BCB.BRCODE01051.0.06304F81A",
    },
    {
      title: "número 50.99",
      input: {"key":"fulano@exemplo.com","name":"Fulano de Tal","city":"Assu","txId":"ABC123","amount":50.99},
      expected: "00020126400014BR.GOV.BCB.PIX0118fulano@exemplo.com520400005303986540550.995802BR5913Fulano de Tal6004Assu62440506ABC12350300017BR.GOV.BCB.BRCODE01051.0.06304F595",
    },
    {
      title: "número 100",
      input: {"key":"fulano@exemplo.com","name":"Fulano de Tal","city":"Assu","txId":"ABC123","amount":100},
      expected: "00020126400014BR.GOV.BCB.PIX0118fulano@exemplo.com5204000053039865406100.005802BR5913Fulano de Tal6004Assu62440506ABC12350300017BR.GOV.BCB.BRCODE01051.0.06304A1F9",
    },
    {
      title: "número 999.999",
      input: {"key":"fulano@exemplo.com","name":"Fulano de Tal","city":"Assu","txId":"ABC123","amount":999.999},
      expected: "00020126400014BR.GOV.BCB.PIX0118fulano@exemplo.com52040000530398654071000.005802BR5913Fulano de Tal6004Assu62440506ABC12350300017BR.GOV.BCB.BRCODE01051.0.063048A07",
    },
    {
      title: "número 10.994",
      input: {"key":"fulano@exemplo.com","name":"Fulano de Tal","city":"Assu","txId":"ABC123","amount":10.994},
      expected: "00020126400014BR.GOV.BCB.PIX0118fulano@exemplo.com520400005303986540510.995802BR5913Fulano de Tal6004Assu62440506ABC12350300017BR.GOV.BCB.BRCODE01051.0.06304AC08",
    },
    {
      title: "número 1.005",
      input: {"key":"fulano@exemplo.com","name":"Fulano de Tal","city":"Assu","txId":"ABC123","amount":1.005},
      expected: "00020126400014BR.GOV.BCB.PIX0118fulano@exemplo.com52040000530398654041.005802BR5913Fulano de Tal6004Assu62440506ABC12350300017BR.GOV.BCB.BRCODE01051.0.06304903C",
    },
    {
      title: "número 1234.5",
      input: {"key":"fulano@exemplo.com","name":"Fulano de Tal","city":"Assu","txId":"ABC123","amount":1234.5},
      expected: "00020126400014BR.GOV.BCB.PIX0118fulano@exemplo.com52040000530398654071234.505802BR5913Fulano de Tal6004Assu62440506ABC12350300017BR.GOV.BCB.BRCODE01051.0.063045065",
    },
    {
      title: "número 1234567.89",
      input: {"key":"fulano@exemplo.com","name":"Fulano de Tal","city":"Assu","txId":"ABC123","amount":1234567.89},
      expected: "00020126400014BR.GOV.BCB.PIX0118fulano@exemplo.com52040000530398654101234567.895802BR5913Fulano de Tal6004Assu62440506ABC12350300017BR.GOV.BCB.BRCODE01051.0.06304361D",
    },
    {
      title: "número 9999999999.99",
      input: {"key":"fulano@exemplo.com","name":"Fulano de Tal","city":"Assu","txId":"ABC123","amount":9999999999.99},
      expected: "00020126400014BR.GOV.BCB.PIX0118fulano@exemplo.com52040000530398654139999999999.995802BR5913Fulano de Tal6004Assu62440506ABC12350300017BR.GOV.BCB.BRCODE01051.0.06304F523",
    },
    {
      title: "texto \"50.5\"",
      input: {"key":"fulano@exemplo.com","name":"Fulano de Tal","city":"Assu","txId":"ABC123","amount":"50.5"},
      expected: "00020126400014BR.GOV.BCB.PIX0118fulano@exemplo.com520400005303986540550.505802BR5913Fulano de Tal6004Assu62440506ABC12350300017BR.GOV.BCB.BRCODE01051.0.0630437D6",
    },
    {
      title: "texto \"100\"",
      input: {"key":"fulano@exemplo.com","name":"Fulano de Tal","city":"Assu","txId":"ABC123","amount":"100"},
      expected: "00020126400014BR.GOV.BCB.PIX0118fulano@exemplo.com5204000053039865406100.005802BR5913Fulano de Tal6004Assu62440506ABC12350300017BR.GOV.BCB.BRCODE01051.0.06304A1F9",
    },
    {
      title: "zero (omitido)",
      input: {"key":"fulano@exemplo.com","name":"Fulano de Tal","city":"Assu","txId":"ABC123","amount":0},
      expected: "00020126400014BR.GOV.BCB.PIX0118fulano@exemplo.com5204000053039865802BR5913Fulano de Tal6004Assu62440506ABC12350300017BR.GOV.BCB.BRCODE01051.0.0630413E7",
    },
    {
      title: "texto vazio (omitido)",
      input: {"key":"fulano@exemplo.com","name":"Fulano de Tal","city":"Assu","txId":"ABC123","amount":""},
      expected: "00020126400014BR.GOV.BCB.PIX0118fulano@exemplo.com5204000053039865802BR5913Fulano de Tal6004Assu62440506ABC12350300017BR.GOV.BCB.BRCODE01051.0.0630413E7",
    },
    {
      title: "null (omitido)",
      input: {"key":"fulano@exemplo.com","name":"Fulano de Tal","city":"Assu","txId":"ABC123","amount":null},
      expected: "00020126400014BR.GOV.BCB.PIX0118fulano@exemplo.com5204000053039865802BR5913Fulano de Tal6004Assu62440506ABC12350300017BR.GOV.BCB.BRCODE01051.0.0630413E7",
    },
  ],
  // CEP, txId e uso único
  "CEP, txId e uso único": [
    {
      title: "CEP só com números",
      input: {"key":"fulano@exemplo.com","name":"Fulano de Tal","city":"Assu","txId":"ABC123","zipcode":"59650000"},
      expected: "00020126400014BR.GOV.BCB.PIX0118fulano@exemplo.com5204000053039865802BR5913Fulano de Tal6004Assu61085965000062440506ABC12350300017BR.GOV.BCB.BRCODE01051.0.063045D44",
    },
    {
      title: "CEP com hífen",
      input: {"key":"fulano@exemplo.com","name":"Fulano de Tal","city":"Assu","txId":"ABC123","zipcode":"59650-000"},
      expected: "00020126400014BR.GOV.BCB.PIX0118fulano@exemplo.com5204000053039865802BR5913Fulano de Tal6004Assu61085965000062440506ABC12350300017BR.GOV.BCB.BRCODE01051.0.063045D44",
    },
    {
      title: "CEP com ponto e hífen",
      input: {"key":"fulano@exemplo.com","name":"Fulano de Tal","city":"Assu","txId":"ABC123","zipcode":"59.650-000"},
      expected: "00020126400014BR.GOV.BCB.PIX0118fulano@exemplo.com5204000053039865802BR5913Fulano de Tal6004Assu61085965000062440506ABC12350300017BR.GOV.BCB.BRCODE01051.0.063045D44",
    },
    {
      title: "CEP vazio (omitido)",
      input: {"key":"fulano@exemplo.com","name":"Fulano de Tal","city":"Assu","txId":"ABC123","zipcode":""},
      expected: "00020126400014BR.GOV.BCB.PIX0118fulano@exemplo.com5204000053039865802BR5913Fulano de Tal6004Assu62440506ABC12350300017BR.GOV.BCB.BRCODE01051.0.0630413E7",
    },
    // LIB: o caso "CEP sem dígitos (omitido)" saiu daqui; agora gera erro (ver test/pix.spec.ts)
    {
      title: "txId numérico",
      input: {"key":"fulano@exemplo.com","name":"Fulano de Tal","city":"Assu","txId":987654},
      expected: "00020126400014BR.GOV.BCB.PIX0118fulano@exemplo.com5204000053039865802BR5913Fulano de Tal6004Assu6244050698765450300017BR.GOV.BCB.BRCODE01051.0.06304419D",
    },
    {
      title: "txId de 1 caractere",
      input: {"key":"fulano@exemplo.com","name":"Fulano de Tal","city":"Assu","txId":"A"},
      expected: "00020126400014BR.GOV.BCB.PIX0118fulano@exemplo.com5204000053039865802BR5913Fulano de Tal6004Assu62390501A50300017BR.GOV.BCB.BRCODE01051.0.063047905",
    },
    {
      title: "txId com 25 caracteres",
      input: {"key":"fulano@exemplo.com","name":"Fulano de Tal","city":"Assu","txId":"ABCDEFGHIJ1234567890abcde"},
      expected: "00020126400014BR.GOV.BCB.PIX0118fulano@exemplo.com5204000053039865802BR5913Fulano de Tal6004Assu62630525ABCDEFGHIJ1234567890abcde50300017BR.GOV.BCB.BRCODE01051.0.0630452FD",
    },
    {
      title: "uso único",
      input: {"key":"fulano@exemplo.com","name":"Fulano de Tal","city":"Assu","txId":"ABC123","isUnique":true},
      expected: "00020101021226400014BR.GOV.BCB.PIX0118fulano@exemplo.com5204000053039865802BR5913Fulano de Tal6004Assu62440506ABC12350300017BR.GOV.BCB.BRCODE01051.0.06304A5C7",
    },
    {
      title: "uso não único explícito",
      input: {"key":"fulano@exemplo.com","name":"Fulano de Tal","city":"Assu","txId":"ABC123","isUnique":false},
      expected: "00020126400014BR.GOV.BCB.PIX0118fulano@exemplo.com5204000053039865802BR5913Fulano de Tal6004Assu62440506ABC12350300017BR.GOV.BCB.BRCODE01051.0.0630413E7",
    },
  ],
  // Combinações completas
  "Combinações completas": [
    {
      title: "CPF + todos os campos acentuados",
      input: {"key":"987.654.321-00","name":"Luís Antônio Gonçalves","city":"São Luís","txId":"PED0001","amount":150,"zipcode":"65000-000","description":"Consultoria técnica","isUnique":true},
      expected: "00020101021226560014BR.GOV.BCB.PIX0111987654321000219Consultoria tecnica5204000053039865406150.005802BR5922Luis Antonio Goncalves6008Sao Luis61086500000062450507PED000150300017BR.GOV.BCB.BRCODE01051.0.06304D3C4",
    },
    {
      title: "CNPJ + razão social longa",
      input: {"key":"11.222.333/0001-81","name":"Associação Comunitária São Sebastião","city":"São Gonçalo do Amarante","txId":"DOACAO2026","amount":25.5,"description":"Contribuição voluntária"},
      expected: "00020126630014BR.GOV.BCB.PIX0114112223330001810223Contribuicao voluntaria520400005303986540525.505802BR5925Associacao Comunitaria Sa6014Sao Goncalo do62480510DOACAO202650300017BR.GOV.BCB.BRCODE01051.0.0630467A3",
    },
    {
      title: "telefone + sem valor",
      input: {"key":"+55 (84) 99999-0000","name":"Zé do Côco","city":"Caicó","txId":"COCO1","description":"Água de côco"},
      expected: "00020126520014BR.GOV.BCB.PIX0114+55849999900000212Agua de coco5204000053039865802BR5910Ze do Coco6005Caico62430505COCO150300017BR.GOV.BCB.BRCODE01051.0.063044B76",
    },
    {
      title: "e-mail + valor alto",
      input: {"key":"contato@construcoes.com.br","name":"Construções Irmãos Araújo","city":"Goiânia","txId":"OBRA77","amount":"85000.00","zipcode":"74000000","description":"Entrada da obra"},
      expected: "00020126670014BR.GOV.BCB.PIX0126contato@construcoes.com.br0215Entrada da obra520400005303986540885000.005802BR5925Construcoes Irmaos Araujo6007Goiania61087400000062440506OBRA7750300017BR.GOV.BCB.BRCODE01051.0.063040964",
    },
  ],
};
