import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import * as lib from '../src';
import { Base } from '../src/base';
import { Boleto } from '../src/boleto';
import { CAEPF } from '../src/caepf';
import { CarPlate } from '../src/carplate';
import { CEP } from '../src/cep';
import { Certidao } from '../src/certidao';
import { CIB } from '../src/cib';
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

type Validator = {
  isValid: (value: string) => boolean;
  fake: () => { value: string; mask: () => string };
  new (value: string): unknown;
};

const CLASSES: Record<string, Validator> = {
  Boleto: Boleto as unknown as Validator,
  CAEPF: CAEPF as unknown as Validator,
  CarPlate: CarPlate as unknown as Validator,
  CEP: CEP as unknown as Validator,
  Certidao: Certidao as unknown as Validator,
  CIB: CIB as unknown as Validator,
  CNH: CNH as unknown as Validator,
  CNPJ: CNPJ as unknown as Validator,
  CPF: CPF as unknown as Validator,
  Email: Email as unknown as Validator,
  JudicialProcess: JudicialProcess as unknown as Validator,
  NUP17: NUP17 as unknown as Validator,
  Phone: Phone as unknown as Validator,
  PIS: PIS as unknown as Validator,
  PixKey: PixKey as unknown as Validator,
  PostalTrackCode: PostalTrackCode as unknown as Validator,
  Renavam: Renavam as unknown as Validator,
  TituloEleitor: TituloEleitor as unknown as Validator,
  UF: UF as unknown as Validator,
  UUID: UUID as unknown as Validator,
};

/** Valor aleatório válido de cada classe (a UF usa getRandom()). */
function random(cls: Validator) {
  return (cls as unknown) === UF ? UF.getRandom() : cls.fake();
}

/**
 * Lê os exemplos `Classe.isValid('...') // -> true` dos comentários do código,
 * para que a documentação nunca diga uma coisa e o código faça outra.
 */
function examplesFromSource() {
  const dir = join(__dirname, '../src');
  const pattern = /\* (\w+)\.isValid\('([^']*)'(?:, \{ uf: UF\.(\w+) \})?\) \/\/ -> (true|false)/g;
  const examples: [string, string, string | undefined, boolean][] = [];

  for (const file of readdirSync(dir).filter((f) => f.endsWith('.ts'))) {
    const source = readFileSync(join(dir, file), 'utf8');
    for (const [, cls, value, uf, expected] of source.matchAll(pattern)) {
      examples.push([cls, value, uf, expected === 'true']);
    }
  }

  return examples;
}

describe('isValid()', () => {
  describe('exemplos dos comentários', () => {
    const examples = examplesFromSource();

    test('encontra os exemplos', () => {
      expect(examples.length).toBeGreaterThan(40);
    });

    test.each(examples)('%s.isValid(%j) com uf %s deve ser %s', (cls, value, uf, expected) => {
      const result = uf
        ? CEP.isValid(value, { uf: UF[uf as keyof typeof UF] as UF })
        : CLASSES[cls].isValid(value);

      expect(result).toBe(expected);
    });
  });

  describe('concorda com o construtor', () => {
    const validators = Object.entries(CLASSES).filter(([name]) => name !== 'PixKey');

    test.each(validators)('%s: valores gerados são válidos, com e sem máscara', (_, cls) => {
      for (let i = 0; i < 20; i++) {
        const instance = random(cls);

        expect(cls.isValid(instance.value)).toBe(true);
        expect(cls.isValid(instance.mask())).toBe(true);
      }
    });

    test.each(validators)('%s: isValid() é false exatamente quando o construtor lança erro', (_, cls) => {
      const samples = [random(cls).value, random(cls).mask()];
      const mutations = samples.flatMap((value) => [
        value,
        ` ${value}`,
        `${value}x`,
        value.slice(0, -1),
        value.slice(0, -1) + (value.endsWith('0') ? '1' : '0'),
        value.replace(/\d/, (d) => String((Number(d) + 1) % 10)),
      ]);

      for (const value of mutations) {
        let constructed = true;
        try {
          new cls(value);
        } catch {
          constructed = false;
        }

        expect(cls.isValid(value)).toBe(constructed);
      }
    });

    test.each([null, undefined, 12345678909, {}, []])(
      'nenhuma classe lança erro com o tipo %p',
      (input) => {
        for (const cls of Object.values(CLASSES)) {
          expect(cls.isValid(input as unknown as string)).toBe(false);
        }
      }
    );
  });

  describe('casos que lançam erro próprio no construtor', () => {
    test('título com código de UF acima de 28 é false, sem lançar erro', () => {
      // 8 dígitos + UF 29 + DVs quaisquer
      expect(() => new TituloEleitor('123456782900')).toThrow('UF inválida');
      expect(TituloEleitor.isValid('123456782900')).toBe(false);
    });

    test('processo judicial com órgão 0 é false, sem lançar erro', () => {
      expect(() => new JudicialProcess('00110060720160200100')).toThrow('Órgão Judiciário');
      expect(JudicialProcess.isValid('00110060720160200100')).toBe(false);
    });

    test('CEP fora de todas as faixas, com a opção uf, é false, sem lançar erro', () => {
      expect(() => new CEP('00000-000', { uf: UF.SP })).toThrow('CEP não encontrado');
      expect(CEP.isValid('00000-000', { uf: UF.SP })).toBe(false);
    });

    test('UF com formato certo mas inexistente é false', () => {
      expect(() => new UF('XX')).toThrow('UF não localizada');
      expect(UF.isValid('XX')).toBe(false);
    });

    test('telefone com DDD inexistente é false', () => {
      expect(() => new Phone('(20) 99987-3456')).toThrow('DDD não encontrado');
      expect(Phone.isValid('(20) 99987-3456')).toBe(false);
    });

    test('sequência repetida é false', () => {
      expect(CPF.isValid('111.111.111-11')).toBe(false);
      expect(CNPJ.isValid('00.000.000/0000-00')).toBe(false);
    });
  });

  describe('chave Pix', () => {
    test.each([
      ['123.456.789-09'],
      ['11.222.333/0001-81'],
      ['+55 (11) 9 8765-4321'],
      ['fulano@exemplo.com'],
      ['3066362f-020c-4b46-9c1b-4ee3cf8a1bcc'],
    ])('%s é uma chave válida', (key) => {
      expect(PixKey.isValid(key)).toBe(true);
      expect(new PixKey(key)).toBeInstanceOf(PixKey);
    });

    test.each([' fulano@exemplo.com', 'abc', '', '123.456.789-00'])('%j não é chave válida', (key) => {
      expect(PixKey.isValid(key)).toBe(false);
    });
  });

  describe('atalhos do index', () => {
    test.each([
      ['isBoleto', Boleto],
      ['isCAEPF', CAEPF],
      ['isCarPlate', CarPlate],
      ['isCEP', CEP],
      ['isCertidao', Certidao],
      ['isCNH', CNH],
      ['isCNPJ', CNPJ],
      ['isCPF', CPF],
      ['isJudicialProcess', JudicialProcess],
      ['isNUP17', NUP17],
      ['isPhone', Phone],
      ['isPIS', PIS],
      ['isPostalTrackCode', PostalTrackCode],
      ['isRenavam', Renavam],
      ['isTituloEleitor', TituloEleitor],
      ['isUF', UF],
      ['isUUID', UUID],
    ] as const)('%s concorda com a classe', (fnName, cls) => {
      const fn = lib[fnName] as (value: string) => boolean;
      const value = random(cls as unknown as Validator).value;

      expect(fn(value)).toBe(true);
      expect(fn(` ${value}`)).toBe(false);
      expect(fn('')).toBe(false);
    });

    test('isPixKey e isEmail', () => {
      expect(lib.isPixKey('fulano@exemplo.com')).toBe(true);
      expect(lib.isPixKey(' fulano@exemplo.com')).toBe(false);
      expect(lib.isEmail('fulano@exemplo.com')).toBe(true);
      expect(lib.isEmail(' fulano@exemplo.com')).toBe(false);
    });
  });

  describe('validate() público (depreciado)', () => {
    test('Certidao.validate() continua funcionando', () => {
      const certidao = new Certidao('104539 01 55 2013 1 00012 021 0000123 21');
      expect(certidao.validate()).toBe(true);
    });

    test('CarPlate.validate() continua funcionando', () => {
      expect(new CarPlate('ABC-1234').validate()).toBe(true);
    });
  });

  test('Base.isValid() precisa ser implementado na classe filha', () => {
    expect(() => Base.isValid('x')).toThrow('Should implement on child');
  });
});
