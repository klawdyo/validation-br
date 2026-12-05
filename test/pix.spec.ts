import { Pix } from '../src/pix';
import { CEP } from '../src/cep';
import { CPF } from '../src/cpf';
import { PixKey } from '../src/pix-key';
import {
  EmptyValueException,
  FieldTooLongException,
  InvalidChecksumException,
  InvalidFieldException,
  InvalidFormatException,
  RequiredFieldException,
  TooLongException,
} from '../src/_exceptions/ValidationBRError';
import { payloads } from './fixtures/pix-payloads';

//
// Ferramentas independentes da lib: conferem os resultados sem usar o código testado
//

/** Decodifica um texto no formato "id (2) + tamanho (2) + valor" */
function fieldsOf(text: string): Record<string, string> {
  const fields: Record<string, string> = {};
  let position = 0;

  while (position < text.length) {
    const id = text.slice(position, position + 2);
    const size = text.slice(position + 2, position + 4);
    const value = text.slice(position + 4, position + 4 + Number(size));

    if (!/^\d{2}$/.test(id) || !/^\d{2}$/.test(size) || value.length !== Number(size)) {
      throw new Error(`Campo mal formado na posição ${position}: ${text}`);
    }

    fields[id] = value;
    position += 4 + value.length;
  }

  return fields;
}

/** CRC16/CCITT-FALSE de referência, bit a bit (a lib usa tabela) */
function crcOf(text: string): string {
  let crc = 0xffff;

  for (const byte of Buffer.from(text, 'utf8')) {
    for (let bit = 7; bit >= 0; bit--) {
      // XOR entre o bit mais alto do registrador e o próximo bit da mensagem
      const feedback = ((crc >> 15) ^ ((byte >> bit) & 1)) & 1;
      crc = (crc << 1) & 0xffff;
      if (feedback) crc ^= 0x1021;
    }
  }

  return crc.toString(16).toUpperCase().padStart(4, '0');
}

/** Monta um campo com o tamanho correto */
const field = (id: string, value: string): string => `${id}${String(value.length).padStart(2, '0')}${value}`;

/** Acrescenta o 6304 e um CRC correto, para o erro testado ser só o do restante */
const sign = (body: string): string => `${body}6304${crcOf(`${body}6304`)}`;

//
// Códigos de referência
//

/** Exemplo publicado no manual do BR Code, do Banco Central */
const OFFICIAL =
  '00020126580014br.gov.bcb.pix0136123e4567-e12b-12d1-a456-4266554400005204000053039865802BR5913Fulano de Tal6008BRASILIA62070503***63041D3D';

/** Corpo do exemplo oficial, sem o 6304 e o CRC */
const BODY = OFFICIAL.slice(0, -8);

/** Pix reais de empresas, gerados em bancos e apps e conferidos no app do banco */
const REAL = {
  'Cosern estático': '00020126580014br.gov.bcb.pix01368cbd0ef7-b1bb-4012-a1ab-c2e0d9e3f9e5520400005303986540599.255802BR5917NEOENERGIA COSERN6005NATAL62560518CODBAR20027841065350300017BR.GOV.BCB.BRCODE01051.0.063048024',
  'Cosern dinâmico (Itaú)': '00020101021226770014br.gov.bcb.pix2555api.itau/pix/qr/v2/9f1e8ca1-43ae-4915-bbad-f5088770489c5204000053039865802BR5917NEOENERGIA COSERN6005NATAL62070503***63047A20',
  Nubank: '00020126810014BR.GOV.BCB.PIX013656ca00e7-9171-45f5-a8df-d1e6b5e702860219Fatura Nu - dez202652040000530398654073145.035802BR5925NUBANK - PAGAR FATURA COM6009Sao Paulo61080540900062140510K8uY538Ky263049491',
  PicPay: '00020126580014br.gov.bcb.pix0136afc877b0-3262-471a-830d-3ec8dd6c4b955204000053039865802BR5918FaturaCartaoPicPay6008SaoPaulo6228052469f3325bbd4ad900981344846304B28F',
  'Stone dinâmico': '00020101021226820014br.gov.bcb.pix2560pix.stone.com.br/pix/v2/b411f5c8-e97f-4a18-af0e-fc66491748d7520400005303986540510.005802BR5925DIOGO DA SILVA SANTOS LTD6014RIO DE JANEIRO622905251e3afd7926983f8ffe086cdc16304FF60',
};

/** Peças de um Pix estático com dados fictícios, para montar os códigos de ordem */
const PIECE = {
  format: field('00', '01'),
  account: field('26', field('00', 'BR.GOV.BCB.PIX') + field('01', 'fulano@exemplo.com')),
  category: field('52', '0000'),
  currency: field('53', '986'),
  country: field('58', 'BR'),
  name: field('59', 'FULANO DE TAL'),
  city: field('60', 'BRASILIA'),
  txId: field('05', '***'),
  system: field('50', field('00', 'BR.GOV.BCB.BRCODE') + field('01', '1.0.0')),
};

/** Do início até a cidade, na ordem padrão */
const HEAD = PIECE.format + PIECE.account + PIECE.category + PIECE.currency + PIECE.country + PIECE.name + PIECE.city;

/** Campo 62 na ordem padrão */
const ADDITIONAL = field('62', PIECE.txId + PIECE.system);

/**
 * Mesma estrutura dos códigos do teste de ordem nos bancos (05/12/2026), com dados
 * fictícios. C, D e F foram aceitos pela maioria dos apps; E e G foram rejeitados.
 */
const ORDER = {
  // Ordem padrão, para comparar
  standard: sign(HEAD + ADDITIONAL),
  // Campos de 52 a 60 embaralhados
  C: sign(PIECE.format + PIECE.account + PIECE.name + PIECE.city + PIECE.country + PIECE.currency + PIECE.category + ADDITIONAL),
  // Chave (26) depois do nome e da cidade
  D: sign(PIECE.format + PIECE.category + PIECE.currency + PIECE.country + PIECE.name + PIECE.city + PIECE.account + ADDITIONAL),
  // Dentro do 62, o 50 antes do 05
  F: sign(HEAD + field('62', PIECE.system + PIECE.txId)),
  // Não começa em 000201
  E: sign(PIECE.account + PIECE.format + PIECE.category + PIECE.currency + PIECE.country + PIECE.name + PIECE.city + ADDITIONAL),
  // CRC antes do campo 62
  G: `${sign(HEAD)}${ADDITIONAL}`,
};

/** Todos os casos de referência de geração */
const cases = Object.values(payloads).flat();

/** Dados mínimos para gerar um código */
const base = { key: 'fulano@exemplo.com', name: 'Fulano', city: 'Brasilia', txId: 'ABC123' };

/** Gera e devolve só o texto do código */
const generate = (data: object): string => Pix.generate(data as Parameters<typeof Pix.generate>[0]).value;

describe('Pix', () => {
  describe('constructor', () => {
    test('aceita o exemplo oficial do Banco Central', () => {
      expect(new Pix(OFFICIAL).value).toBe(OFFICIAL);
    });

    test.each(Object.entries(REAL))('aceita o Pix real: %s', (_title, code) => {
      expect(new Pix(code).value).toBe(code);
    });

    test.each(cases)('aceita o código de referência: $title', ({ expected }) => {
      expect(new Pix(expected).value).toBe(expected);
    });

    test('aceita o CRC em minúsculas e mantém o valor como veio', () => {
      const code = `${BODY}63041d3d`;

      expect(new Pix(code).value).toBe(code);
    });

    test('aceita um código sem o campo 62 (o manual permite; alguns bancos não)', () => {
      expect(new Pix(sign(HEAD)).parse()).not.toHaveProperty('additional');
    });

    test.each(['C', 'D', 'F'] as const)('aceita os campos do meio fora de ordem (%s)', (name) => {
      expect(new Pix(ORDER[name]).value).toBe(ORDER[name]);
    });

    test('aceita um Pix dinâmico, com URL no lugar da chave', () => {
      const code = sign('00020126360014br.gov.bcb.pix2514exemplo.com/qr5204000053039865802BR5904Jose6004Assu');

      expect(new Pix(code).parse().account).toEqual({ gui: 'br.gov.bcb.pix', url: 'exemplo.com/qr' });
    });

    test.each([
      ['texto vazio', ''],
      ['texto qualquer', 'isso não é um pix'],
      ['espaço no início', ` ${OFFICIAL}`],
      ['espaço no fim', `${OFFICIAL} `],
      ['quebra de linha no fim', `${OFFICIAL}\n`],
      ['quebra de linha no meio', OFFICIAL.replace('Fulano', 'Ful\nano')],
      ['não começa em 000201 (E)', ORDER.E],
      ['CRC antes do fim (G)', ORDER.G],
      ['sem o campo do CRC', BODY],
      ['código incompleto', OFFICIAL.slice(0, -10)],
      ['sobra de texto no final', `${OFFICIAL}x`],
      ['CRC com caractere não hexadecimal', `${BODY}63041D3G`],
      ['formato diferente de 01', sign(`000202${BODY.slice(6)}`)],
    ])('lança erro de formato: %s', (_title, code) => {
      expect(() => new Pix(code)).toThrow(InvalidFormatException);
    });

    test.each([undefined, null, 12345678])('lança erro de formato para valor que não é texto (%s)', (input) => {
      expect(() => new Pix(input as unknown as string)).toThrow(InvalidFormatException);
    });

    test.each([
      ['CRC errado', `${BODY}63040000`],
      ['valor alterado depois do CRC', OFFICIAL.replace('Fulano', 'FULANO')],
    ])('lança erro de CRC: %s', (_title, code) => {
      expect(() => new Pix(code)).toThrow(InvalidChecksumException);
    });

    test.each([
      ['sem a moeda (53)', sign(BODY.replace('5303986', '')), RequiredFieldException, 'Moeda (53)'],
      ['sem o nome (59)', sign(BODY.replace('5913Fulano de Tal', '')), RequiredFieldException, 'Nome do recebedor (59)'],
      ['sem a cidade (60)', sign(BODY.replace('6008BRASILIA', '')), RequiredFieldException, 'Cidade do recebedor (60)'],
      ['nome vazio (5900)', sign(BODY.replace('5913Fulano de Tal', '5900')), RequiredFieldException, 'Nome do recebedor (59)'],
      ['moeda diferente do real', sign(BODY.replace('5303986', '5303840')), InvalidFieldException, 'precisa ser "986"'],
      ['país diferente do Brasil', sign(BODY.replace('5802BR', '5802US')), InvalidFieldException, 'precisa ser "BR"'],
      ['outro arranjo de pagamento', sign(BODY.replace('br.gov.bcb.pix', 'br.gov.bcb.abc')), InvalidFieldException, 'precisa ser "BR.GOV.BCB.PIX"'],
      ['conta sem chave e sem URL', sign(BODY.replace('26580014br.gov.bcb.pix0136123e4567-e12b-12d1-a456-426655440000', '26180014br.gov.bcb.pix')), InvalidFieldException, 'Chave Pix (26-01) ou URL do Pix dinâmico (26-25)'],
      ['tamanho de campo errado', sign(BODY.replace('5913', '5912')), InvalidFieldException, 'não começa com id e tamanho'],
      ['tamanho maior que o restante', sign(`${BODY}5999x`), InvalidFieldException, 'Campo 59: declara 99 caracteres, mas tem 1'],
      ['campo adicional mal formado', sign(BODY.replace('62070503***', '62070509***')), InvalidFieldException, 'Campo 05: declara 9 caracteres'],
      ['campo repetido', sign(`${BODY}5802BR`), InvalidFieldException, 'Campo 58: aparece mais de uma vez'],
    ])('lança erro explicando: %s', (_title, code, Exception, message) => {
      expect(() => new Pix(code)).toThrow(Exception);
      expect(() => new Pix(code)).toThrow(message);
    });

    test('os erros de campo continuam sendo erros de formato ou de valor vazio', () => {
      expect(new InvalidFieldException('Campo', 'motivo')).toBeInstanceOf(InvalidFormatException);
      expect(new RequiredFieldException('Campo')).toBeInstanceOf(EmptyValueException);
      expect(new FieldTooLongException('Campo', 1)).toBeInstanceOf(TooLongException);
    });
  });

  describe('tamanho dos campos com filhos', () => {
    const txId = field('05', 'ABC');
    const system = field('50', field('00', 'BR.GOV.BCB.BRCODE'));
    const size = txId.length + system.length;
    const prefix = BODY.replace('62070503***', '');

    test('aceita quando o pai tem exatamente o tamanho dos filhos', () => {
      expect(Pix.isValid(sign(`${prefix}62${size}${txId}${system}`))).toBe(true);
    });

    test.each([-5, -1, 1, 5])('rejeita quando o tamanho do pai difere em %i', (difference) => {
      expect(Pix.isValid(sign(`${prefix}62${size + difference}${txId}${system}`))).toBe(false);
    });

    test.each([
      ['filho do campo 62', field('62', '0504ABC')],
      ['neto, dentro do campo 62 > 50', field('62', txId + field('50', '0099BR.GOV.BCB.BRCODE'))],
      ['neto com tamanho menor', field('62', txId + field('50', '0002BR.GOV.BCB.BRCODE'))],
    ])('rejeita o tamanho errado em um %s, mesmo com o pai correto', (_title, additional) => {
      expect(Pix.isValid(sign(`${prefix}${additional}`))).toBe(false);
    });

    test('ignora campos desconhecidos bem formados', () => {
      const parsed = Pix.parse(sign(`${BODY}${field('80', 'qualquer coisa')}`));

      expect(parsed.city).toBe('BRASILIA');
      expect(parsed).not.toHaveProperty('80');
    });
  });

  describe('mask', () => {
    test('devolve o próprio código', () => {
      expect(new Pix(OFFICIAL).mask()).toBe(OFFICIAL);
    });
  });

  describe('redact', () => {
    test('mantém o início e o CRC e oculta o miolo', () => {
      expect(new Pix(OFFICIAL).redact()).toBe('000201265800...***...63041D3D');
    });
  });

  describe('parse', () => {
    test('devolve cada campo do código', () => {
      expect(Pix.parse(REAL.Nubank)).toEqual({
        format: '01',
        account: {
          gui: 'BR.GOV.BCB.PIX',
          key: '56ca00e7-9171-45f5-a8df-d1e6b5e70286',
          description: 'Fatura Nu - dez2026',
        },
        category: '0000',
        currency: '986',
        amount: '3145.03',
        country: 'BR',
        name: 'NUBANK - PAGAR FATURA COM',
        city: 'Sao Paulo',
        zipcode: '05409000',
        additional: { txId: 'K8uY538Ky2' },
        crc: '9491',
      });
    });

    test('a instância e o método estático devolvem o mesmo resultado', () => {
      expect(new Pix(OFFICIAL).parse()).toEqual(Pix.parse(OFFICIAL));
    });

    test('devolve uma cópia: alterar o resultado não altera a instância', () => {
      const pix = new Pix(OFFICIAL);
      pix.parse().account.key = 'outra';

      expect(pix.parse().account.key).toBe('123e4567-e12b-12d1-a456-426655440000');
    });

    test('a ordem dos campos do meio não muda o resultado', () => {
      const { crc: _a, ...standard } = Pix.parse(ORDER.standard);

      for (const name of ['C', 'D', 'F'] as const) {
        const { crc: _b, ...parsed } = Pix.parse(ORDER[name]);
        expect(parsed).toEqual(standard);
      }
    });

    test.each(cases)('lê o que foi gerado: $title', ({ input, expected }) => {
      expect(Pix.parse(expected)).toEqual(Pix.generate(input as never).parse());
    });

    test('lança o erro do código inválido', () => {
      expect(() => Pix.parse(`${BODY}63040000`)).toThrow(InvalidChecksumException);
    });
  });

  describe('isValid', () => {
    test.each([OFFICIAL, ...Object.values(REAL), ORDER.C, ORDER.D, ORDER.F])('aceita %s', (code) => {
      expect(Pix.isValid(code)).toBe(true);
    });

    test.each(['', ` ${OFFICIAL}`, ORDER.E, ORDER.G, `${BODY}63040000`, undefined, null])(
      'rejeita sem lançar erro: %s',
      (code) => {
        expect(Pix.isValid(code as string)).toBe(false);
      }
    );
  });

  describe('checksum', () => {
    test('calcula o CRC do código terminado em 6304', () => {
      expect(Pix.checksum(`${BODY}6304`)).toBe('1D3D');
    });

    test.each(cases)('confere com a referência independente: $title', ({ expected }) => {
      const body = expected.slice(0, -4);

      expect(Pix.checksum(body)).toBe(crcOf(body));
    });

    test('lança erro de valor vazio', () => {
      expect(() => Pix.checksum('')).toThrow(EmptyValueException);
    });

    test.each([
      ['sem o 6304', BODY],
      ['com o CRC incluído', OFFICIAL],
      ['sem o início 000201', `${BODY.slice(6)}6304`],
      ['quebra de linha', `${BODY}\n6304`],
    ])('lança erro de formato: %s', (_title, value) => {
      expect(() => Pix.checksum(value)).toThrow(InvalidFormatException);
    });
  });

  describe('generate', () => {
    test.each(cases)('gera o código de referência: $title', ({ input, expected }) => {
      expect(generate(input)).toBe(expected);
    });

    test.each(cases)('gera um BR Code bem formado: $title', ({ input }) => {
      const code = generate(input);
      const fields = fieldsOf(code);

      expect(code.startsWith('000201')).toBe(true);
      expect(fields['52']).toBe('0000');
      expect(fields['53']).toBe('986');
      expect(fields['58']).toBe('BR');
      expect(fieldsOf(fields['26']!)['00']).toBe('BR.GOV.BCB.PIX');
      // Os 4 últimos caracteres são o CRC de todo o restante
      expect(fields['63']).toBe(crcOf(code.slice(0, -4)));
    });

    test('devolve uma instância de Pix', () => {
      expect(Pix.generate(base)).toBeInstanceOf(Pix);
    });

    test('grava nome, cidade e descrição sem acentos', () => {
      const fields = fieldsOf(generate({ ...base, name: 'João da Conceição', city: 'São José do Rio Preto', description: 'Doação à instituição' }));

      expect(fields['59']).toBe('Joao da Conceicao');
      expect(fields['60']).toBe('Sao Jose do Rio');
      expect(fieldsOf(fields['26']!)['02']).toBe('Doacao a instituicao');
    });

    test('remove o que não é ASCII visível (emoji, º, €, quebra de linha)', () => {
      const fields = fieldsOf(generate({ ...base, name: 'José 😀', city: 'Nº 1\nCentro', description: '€ 10' }));

      expect(fields['59']).toBe('Jose');
      expect(fields['60']).toBe('N 1Centro');
      expect(fieldsOf(fields['26']!)['02']).toBe('10');
    });

    test('remove acentos de texto em Unicode decomposto (NFD)', () => {
      const accented = { ...base, name: 'João Conceição', city: 'São José' };
      const decomposed = { ...base, name: accented.name.normalize('NFD'), city: accented.city.normalize('NFD') };

      expect(generate(decomposed)).toBe(generate(accented));
    });

    test.each([
      ['ÀÁÂÃÄÅÆÇÈÉÊËÌÍÎ', 'AAAAAAACEEEEIII'],
      ['ÏÐÑÒÓÔÕÖØÙÚÛÜÝŔ', 'IDNOOOOOOUUUUYR'],
      ['Þßàáâãäåæçèéêëì', 'sBaaaaaaaceeeei'],
      ['íîïðñòóôõöøùúûü', 'iiionoooooouuuu'],
      ['ýþÿŕ', 'ybyr'],
    ])('converte %s em %s', (accented, plain) => {
      expect(fieldsOf(generate({ ...base, city: accented }))['60']).toBe(plain);
    });

    test('limita o nome a 25 e a cidade a 15 caracteres', () => {
      const fields = fieldsOf(generate({ ...base, name: 'N'.repeat(40), city: 'C'.repeat(40) }));

      expect(fields['59']).toBe('N'.repeat(25));
      expect(fields['60']).toBe('C'.repeat(15));
    });

    test('omite os campos opcionais não informados', () => {
      const fields = fieldsOf(generate(base));

      expect(fields).not.toHaveProperty('01');
      expect(fields).not.toHaveProperty('54');
      expect(fields).not.toHaveProperty('61');
      expect(fieldsOf(fields['26']!)).not.toHaveProperty('02');
    });

    test('marca o código de uso único com 12', () => {
      expect(fieldsOf(generate({ ...base, isUnique: true }))['01']).toBe('12');
    });

    test('grava o txId e o sistema de pagamento no campo 62', () => {
      const extra = fieldsOf(fieldsOf(generate(base))['62']!);

      expect(extra['05']).toBe('ABC123');
      expect(fieldsOf(extra['50']!)).toEqual({ '00': 'BR.GOV.BCB.BRCODE', '01': '1.0.0' });
    });

    test.each([undefined, null, '', '***'])('usa *** quando o txId é %s', (txId) => {
      expect(fieldsOf(fieldsOf(generate({ ...base, txId }))['62']!)['05']).toBe('***');
    });

    test.each([
      ['texto', 'fulano@exemplo.com', 'fulano@exemplo.com'],
      ['PixKey', new PixKey('Fulano@Exemplo.com'), 'fulano@exemplo.com'],
      ['instância de CPF', new CPF('123.456.789-09'), '12345678909'],
      ['telefone sem +55', '84999999999', '+5584999999999'],
    ])('aceita a chave como %s', (_title, key, expected) => {
      expect(fieldsOf(fieldsOf(generate({ ...base, key }))['26']!)['01']).toBe(expected);
    });

    test.each([
      ['texto formatado', '59.650-000'],
      ['texto só com números', '59650000'],
      ['instância de CEP', new CEP('59650-000')],
    ])('aceita o CEP como %s', (_title, zipcode) => {
      expect(fieldsOf(generate({ ...base, zipcode }))['61']).toBe('59650000');
    });

    test.each([0, '0', '0.00', '', '   ', null, undefined])('omite o valor %s', (amount) => {
      expect(fieldsOf(generate({ ...base, amount }))).not.toHaveProperty('54');
    });

    test('aceita o maior valor que cabe em 13 caracteres', () => {
      expect(fieldsOf(generate({ ...base, amount: 9999999999.99 }))['54']).toBe('9999999999.99');
    });

    test('aceita a maior chave possível (77 caracteres) sem descrição', () => {
      const key = `${'a'.repeat(60)}@${'b'.repeat(12)}.com`;

      expect(key).toHaveLength(77);
      expect(fieldsOf(fieldsOf(generate({ ...base, key }))['26']!)['01']).toBe(key);
    });

    test.each([
      ['sem chave', { key: undefined }, RequiredFieldException, 'Chave Pix (26-01)'],
      ['chave vazia', { key: '' }, RequiredFieldException, 'Chave Pix (26-01)'],
      ['chave nula', { key: null }, RequiredFieldException, 'Chave Pix (26-01)'],
      ['chave não reconhecida', { key: 'abc' }, InvalidFieldException, 'Chave Pix (26-01)'],
      ['CPF inválido', { key: '111.111.111-11' }, InvalidFieldException, 'Chave Pix (26-01)'],
      ['e-mail com acento', { key: 'joão@exemplo.com' }, InvalidFieldException, 'Chave Pix (26-01)'],
      ['chave com 78 caracteres', { key: `${'a'.repeat(60)}@${'b'.repeat(13)}.com` }, FieldTooLongException, 'Chave Pix (26-01) não pode ter mais de 77 caracteres'],
      ['nome vazio', { name: '' }, RequiredFieldException, 'Nome do recebedor (59)'],
      ['nome só com espaços', { name: '    ' }, RequiredFieldException, 'Nome do recebedor (59)'],
      ['nome só com emoji', { name: '😀' }, RequiredFieldException, 'Nome do recebedor (59)'],
      ['sem nome', { name: undefined }, RequiredFieldException, 'Nome do recebedor (59)'],
      ['cidade vazia', { city: '' }, RequiredFieldException, 'Cidade do recebedor (60)'],
      ['sem cidade', { city: undefined }, RequiredFieldException, 'Cidade do recebedor (60)'],
      ['txId com 26 caracteres', { txId: 'A'.repeat(26) }, FieldTooLongException, 'Identificador da transação (62-05) não pode ter mais de 25'],
      ['txId com hífen', { txId: 'ABC-123' }, InvalidFieldException, 'só aceita letras e números'],
      ['txId com barra', { txId: 'ABC/123' }, InvalidFieldException, 'só aceita letras e números'],
      ['txId com espaço', { txId: 'ABC 123' }, InvalidFieldException, 'só aceita letras e números'],
      ['txId com acento', { txId: 'AÇÃO1' }, InvalidFieldException, 'só aceita letras e números'],
      ['valor com vírgula', { amount: '12,69' }, InvalidFieldException, 'Valor (54)'],
      ['valor em texto', { amount: 'abc' }, InvalidFieldException, 'Valor (54)'],
      ['valor negativo', { amount: -1 }, InvalidFieldException, 'Valor (54)'],
      ['valor infinito', { amount: Infinity }, InvalidFieldException, 'Valor (54)'],
      ['valor com mais de 13 caracteres', { amount: 1e13 }, FieldTooLongException, 'Valor (54) não pode ter mais de 13 caracteres'],
      ['CEP sem dígitos', { zipcode: 'abc' }, InvalidFieldException, 'CEP (61)'],
      ['CEP incompleto', { zipcode: '5965' }, InvalidFieldException, 'CEP (61)'],
      ['CEP como número', { zipcode: 59650000 }, InvalidFieldException, 'CEP (61): informe o CEP como texto'],
      ['CEP como número que perdeu o zero à esquerda', { zipcode: 5409000 }, InvalidFieldException, 'CEP (61): informe o CEP como texto'],
      [
        'chave e descrição que não cabem no campo 26',
        { key: `${'a'.repeat(60)}@dominio.com.br`, description: 'd'.repeat(25) },
        FieldTooLongException,
        'Conta do recebedor (26) não pode ter mais de 99 caracteres',
      ],
    ])('lança erro: %s', (_title, override, Exception, message) => {
      expect(() => generate({ ...base, ...override })).toThrow(Exception);
      expect(() => generate({ ...base, ...override })).toThrow(message);
    });
  });
});
