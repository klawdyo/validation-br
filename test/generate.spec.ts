import { Base } from '../src/base';
import { Boleto } from '../src/boleto';
import { CAEPF } from '../src/caepf';
import { CarPlate } from '../src/carplate';
import { CEP } from '../src/cep';
import { Certidao, CertidaoTipoLivro } from '../src/certidao';
import { CIB } from '../src/cib';
import { CNH } from '../src/cnh';
import { CNPJ } from '../src/cnpj';
import { CPF } from '../src/cpf';
import { Email } from '../src/email';
import { JudicialProcess } from '../src/judicial-process';
import { NUP17 } from '../src/nup17';
import { Phone } from '../src/phone';
import { PIS } from '../src/pis-pasep';
import { PixKey, PixKeys } from '../src/pix-key';
import { PostalTrackCode } from '../src/postal-track-code';
import { Renavam } from '../src/renavam';
import { TituloEleitor } from '../src/tituloEleitor';
import { UF } from '../src/uf';
import { UUID } from '../src/uuid';

type Generator = {
  generate: () => { value: string; mask: () => string };
  fake?: () => { value: string };
  isValid: (value: string) => boolean;
};

const CLASSES: [string, Generator][] = (
  [
    ['Boleto', Boleto],
    ['CAEPF', CAEPF],
    ['CarPlate', CarPlate],
    ['CEP', CEP],
    ['Certidao', Certidao],
    ['CIB', CIB],
    ['CNH', CNH],
    ['CNPJ', CNPJ],
    ['CPF', CPF],
    ['Email', Email],
    ['JudicialProcess', JudicialProcess],
    ['NUP17', NUP17],
    ['Phone', Phone],
    ['PIS', PIS],
    ['PixKey', PixKey],
    ['PostalTrackCode', PostalTrackCode],
    ['Renavam', Renavam],
    ['TituloEleitor', TituloEleitor],
    ['UF', UF],
    ['UUID', UUID],
  ] as [string, unknown][]
).map(([name, cls]) => [name, cls as Generator]);

describe('generate()', () => {
  test.each(CLASSES)('%s.generate() devolve uma instância válida', (_, cls) => {
    for (let i = 0; i < 20; i++) {
      const instance = cls.generate();

      expect(instance).toBeInstanceOf(cls as unknown as typeof Base);
      expect(cls.isValid(instance.value)).toBe(true);
      expect(cls.isValid(instance.mask())).toBe(true);
    }
  });

  test.each(CLASSES.filter(([name]) => name !== 'UF'))(
    '%s.fake() (depreciado) continua devolvendo uma instância válida',
    (_, cls) => {
      const instance = cls.fake!();

      expect(instance).toBeInstanceOf(cls as unknown as typeof Base);
      expect(cls.isValid(instance.value)).toBe(true);
    }
  );

  describe('o fake() depreciado repassa as opções para o generate()', () => {
    test('CNPJ alfanumérico', () => {
      expect(CNPJ.fake({ alphanumeric: true }).value).toMatch(/^[0-9A-Z]{12}\d{2}$/);
      expect(CNPJ.generate({ alphanumeric: true }).value).toMatch(/^[0-9A-Z]{12}\d{2}$/);
    });

    test('CEP de uma UF', () => {
      expect(CEP.getUFByCEP(CEP.fake({ uf: UF.RN }).value).short).toBe('RN');
      expect(CEP.getUFByCEP(CEP.generate({ uf: UF.RN }).value).short).toBe('RN');
    });

    test('Telefone com DDD', () => {
      expect(Phone.fake({ ddd: '84' }).ddd).toBe('84');
      expect(Phone.generate({ ddd: '84', isMobile: true }).isMobile).toBe(true);
    });

    test('Processo judicial com ano', () => {
      expect(JudicialProcess.fake({ year: '2020' }).year).toBe('2020');
      expect(JudicialProcess.generate({ year: '2021' }).year).toBe('2021');
    });

    test('Certidão com tipo do livro', () => {
      expect(Certidao.fake({ tipoLivro: CertidaoTipoLivro.Obito }).value[14]).toBe('4');
      expect(Certidao.generate({ tipoLivro: CertidaoTipoLivro.Casamento }).value[14]).toBe('2');
    });

    test('Boleto com banco e valor', () => {
      expect(Boleto.fake({ bank: '341' }).bank).toBe('341');
      expect(Boleto.generate({ amount: 12.34 }).amount).toBe(12.34);
    });

    test('Chave Pix de um tipo', () => {
      expect(PixKey.fake({ type: PixKeys.email }).type).toBe(PixKeys.email);
      expect(PixKey.generate({ type: PixKeys.evp }).type).toBe(PixKeys.evp);
    });
  });

  test('UF.generate() é o mesmo que getRandom()', () => {
    expect(UF.isValid(UF.generate().value)).toBe(true);
  });

  test('Base.generate() precisa ser implementado na classe filha', () => {
    expect(() => Base.generate()).toThrow('Should implement on child');
  });
});
