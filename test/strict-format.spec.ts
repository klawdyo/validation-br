import { InvalidFormatException } from '../src/_exceptions/ValidationBRError';
import { Boleto } from '../src/boleto';
import { CAEPF } from '../src/caepf';
import { CarPlate } from '../src/carplate';
import { CEP } from '../src/cep';
import { Certidao } from '../src/certidao';
import { CNH } from '../src/cnh';
import { CNPJ } from '../src/cnpj';
import { CPF } from '../src/cpf';
import { Email } from '../src/email';
import { JudicialProcess } from '../src/judicial-process';
import { NUP17 } from '../src/nup17';
import { Phone } from '../src/phone';
import { PIS } from '../src/pis-pasep';
import { PixKey } from '../src/pix-key';
import { PostalTrackCode } from '../src/postal-track-code';
import { Renavam } from '../src/renavam';
import { TituloEleitor } from '../src/tituloEleitor';
import { UF } from '../src/uf';
import { UUID } from '../src/uuid';

/**
 * Formato estrito (padrão do CIB): o formato é conferido no valor exatamente como chegou,
 * antes de qualquer limpeza. Espaço antes ou depois do número, separador fora do lugar ou
 * caractere estranho tornam o valor inválido. O `value` da instância sai sempre limpo.
 */
type Doc = {
  name: string;
  create: (value: string) => { value: string };
  isValid: (value: string) => boolean;
  valid: [input: string, value: string][];
  invalid: string[];
};

const DOCS: Doc[] = [
  {
    name: 'CPF',
    create: (v) => new CPF(v),
    isValid: (v) => CPF.isValid(v),
    valid: [
      ['133.782.710-00', '13378271000'],
      ['13378271000', '13378271000'],
    ],
    invalid: ['133 782 710 00', '133/782/710-00', '133-782-710.00', '133.782.710--00', '1337827100', '133.782.710-000'],
  },
  {
    name: 'CNPJ',
    create: (v) => new CNPJ(v),
    isValid: (v) => CNPJ.isValid(v),
    valid: [
      ['11.222.333/0001-81', '11222333000181'],
      ['11222333000181', '11222333000181'],
      ['12.abc.345/01de-35', '12ABC34501DE35'],
    ],
    invalid: ['11 222 333 0001 81', '11.222.333.0001-81', '11-222-333/0001-81', '11.222.333/0001-8'],
  },
  {
    name: 'CNH',
    create: (v) => new CNH(v),
    isValid: (v) => CNH.isValid(v),
    valid: [
      ['14490435923', '14490435923'],
      ['144904359-23', '14490435923'],
      ['144.904.359-23', '14490435923'],
    ],
    invalid: ['144 904 359 23', '144/904/359-23', '1449043592-3', '771/03745603'],
  },
  {
    name: 'CAEPF',
    create: (v) => new CAEPF(v),
    isValid: (v) => CAEPF.isValid(v),
    valid: [
      ['411.422.600/001-01', '41142260000101'],
      ['41142260000101', '41142260000101'],
    ],
    invalid: ['411 422 600 001 01', '411.422.600.001-01', '411.422.600/00101-'],
  },
  {
    name: 'PIS/PASEP',
    create: (v) => new PIS(v),
    isValid: (v) => PIS.isValid(v),
    valid: [
      ['237.95126.95-5', '23795126955'],
      ['23795126955', '23795126955'],
    ],
    invalid: ['237 95126 95 5', '237/95126/95-5', '2379.5126.95-5'],
  },
  {
    name: 'Renavam',
    create: (v) => new Renavam(v),
    isValid: (v) => Renavam.isValid(v),
    valid: [
      ['1952519770-3', '19525197703'],
      ['19525197703', '19525197703'],
    ],
    invalid: ['1952.519770-3', '1952519770 3', '195251977-03'],
  },
  {
    name: 'NUP17',
    create: (v) => new NUP17(v),
    isValid: (v) => NUP17.isValid(v),
    valid: [
      ['23037.001380/2021-11', '23037001380202111'],
      ['23037001380202111', '23037001380202111'],
    ],
    invalid: ['23037 001380 2021 11', '23037.001380.2021-11', '2303.7001380/2021-11'],
  },
  {
    name: 'Título de eleitor',
    create: (v) => new TituloEleitor(v),
    isValid: (v) => TituloEleitor.isValid(v),
    valid: [
      ['8365 7137 1619', '836571371619'],
      ['1023.8501.0671', '102385010671'],
      ['102385010671', '102385010671'],
    ],
    invalid: ['1023-8501-0671', '1023/8501/0671', '1023.8501 0671', '1023  8501 0671'],
  },
  {
    name: 'Certidão',
    create: (v) => new Certidao(v),
    isValid: (v) => Certidao.isValid(v),
    valid: [
      ['104539 01 55 2013 1 00012 021 0000123 21', '10453901552013100012021000012321'],
      ['104539.01.55.2013.1.00012.021.0000123-21', '10453901552013100012021000012321'],
      ['10453901552013100012021000012321', '10453901552013100012021000012321'],
    ],
    invalid: [
      '104539/01/55/2013/1/00012/021/0000123/21',
      '104539  01 55 2013 1 00012 021 0000123 21',
      '1045390 1 55 2013 1 00012 021 0000123 21',
    ],
  },
  {
    name: 'Processo judicial',
    create: (v) => new JudicialProcess(v),
    isValid: (v) => JudicialProcess.isValid(v),
    valid: [
      ['6105283-83.2009.8.13.0024', '61052838320098130024'],
      ['61052838320098130024', '61052838320098130024'],
    ],
    invalid: ['6105283 83 2009 8 13 0024', '6105283/83.2009.8.13.0024', '6105283-83-2009-8-13-0024'],
  },
  {
    name: 'Placa',
    create: (v) => new CarPlate(v),
    isValid: (v) => CarPlate.isValid(v),
    valid: [
      ['ABC-1234', 'ABC1234'],
      ['abc1d23', 'ABC1D23'],
    ],
    invalid: ['ABC 1234', 'ABC.1234', 'AB-C1234', 'ABC1-234'],
  },
  {
    name: 'CEP',
    create: (v) => new CEP(v),
    isValid: (v) => CEP.isValid(v),
    valid: [
      ['59650-000', '59650000'],
      ['59.650-000', '59650000'],
      ['59650000', '59650000'],
    ],
    invalid: ['59650 000', '59.650000', '59650/000'],
  },
  {
    name: 'Código de rastreio',
    create: (v) => new PostalTrackCode(v),
    isValid: (v) => PostalTrackCode.isValid(v),
    valid: [
      ['PN718252423BR', 'PN718252423BR'],
      ['pn718252423br', 'PN718252423BR'],
    ],
    invalid: ['PN 718252423 BR', 'PN-718252423-BR', 'PN71825242-3BR'],
  },
  {
    name: 'Boleto',
    create: (v) => new Boleto(v),
    isValid: (v) => Boleto.isValid(v),
    valid: [
      [
        '23793.38128 60007.827136 95000.063305 9 75520000370000',
        '23793381286000782713695000063305975520000370000',
      ],
      [
        '23793381286000782713695000063305975520000370000',
        '23793381286000782713695000063305975520000370000',
      ],
      ['00193373700000001000500940144816060680935031', '00193373700000001000500940144816060680935031'],
    ],
    invalid: [
      'x23793381286000782713695000063305975520000370000',
      '23793-38128 60007-827136 95000-063305 9 75520000370000',
      '23793.38128  60007.827136 95000.063305 9 75520000370000',
      '0019.3373700000001000500940144816060680935031',
    ],
  },
  {
    name: 'Telefone',
    create: (v) => new Phone(v),
    isValid: (v) => Phone.isValid(v),
    valid: [
      ['+55 (84) 9 9987-3456', '+5584999873456'],
      ['(84) 99987-3456', '+5584999873456'],
      ['84 9 9987-3456', '+5584999873456'],
      ['84999873456', '+5584999873456'],
    ],
    invalid: ['84.99987.3456', '84 99987-3456 ramal', '84/99987-3456', '+55+84999873456'],
  },
  {
    name: 'UUID',
    create: (v) => new UUID(v),
    isValid: (v) => UUID.isValid(v),
    valid: [
      ['00000000-0000-4000-8000-000000000000', '00000000000040008000000000000000'],
      ['3066362F-020C-4B46-9C1B-4EE3CF8A1BCC', '3066362f020c4b469c1b4ee3cf8a1bcc'],
    ],
    invalid: ['{00000000-0000-4000-8000-000000000000}', '00000000 0000 4000 8000 000000000000'],
  },
  {
    name: 'UF',
    create: (v) => new UF(v),
    isValid: (v) => UF.isValid(v),
    valid: [
      ['rn', 'RN'],
      ['SP', 'SP'],
    ],
    invalid: ['R N', 'R-N', 'RNN'],
  },
  {
    name: 'E-mail',
    create: (v) => new Email(v),
    isValid: (v) => Email.isValid(v),
    valid: [['Fulano@Exemplo.COM', 'fulano@exemplo.com']],
    invalid: ['fulano @exemplo.com', 'fulano@exemplo .com'],
  },
  {
    name: 'Chave Pix',
    create: (v) => new PixKey(v),
    isValid: (v) => PixKey.isValid(v),
    valid: [
      ['123.456.789-09', '12345678909'],
      ['fulano@exemplo.com', 'fulano@exemplo.com'],
    ],
    invalid: ['123 456 789 09', 'fulano @exemplo.com'],
  },
];

describe.each(DOCS)('Formato estrito: $name', ({ create, isValid, valid, invalid }) => {
  test.each(valid)('aceita %j e guarda o valor limpo %j', (input, value) => {
    expect(create(input).value).toBe(value);
    expect(isValid(input)).toBe(true);
  });

  test.each(invalid)('rejeita %j com InvalidFormatException', (input) => {
    expect(() => create(input)).toThrow(InvalidFormatException);
    expect(isValid(input)).toBe(false);
  });

  const [sample] = valid[0];

  test.each([
    ['espaço antes', ` ${sample}`],
    ['espaço depois', `${sample} `],
    ['quebra de linha depois', `${sample}\n`],
    ['tabulação antes', `\t${sample}`],
    ['vazio', ''],
    ['só espaços', '   '],
  ])('rejeita %s com InvalidFormatException', (_, input) => {
    expect(() => create(input)).toThrow(InvalidFormatException);
    expect(isValid(input)).toBe(false);
  });

  test.each([null, undefined, 12345678909, {}])(
    'rejeita o tipo %p com InvalidFormatException',
    (input) => {
      expect(() => create(input as unknown as string)).toThrow(InvalidFormatException);
      expect(isValid(input as unknown as string)).toBe(false);
    }
  );
});
