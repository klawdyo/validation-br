import { CIB } from '../src/cib';
import { Crockford } from '../src/_helpers/crockford';
import {
  InvalidChecksumException,
  InvalidFormatException,
} from '../src/_exceptions/ValidationBRError';

describe('CIB', () => {
  describe('constructor', () => {
    test.each([
      // Base com letras (módulo 31)
      { input: 'A3N8Z4F-Y', value: 'A3N8Z4FY' }, // Exemplo do manual da DOI
      { input: 'A3N8Z4FY', value: 'A3N8Z4FY' }, //  Sem hífen
      { input: 'a3n8z4f-y', value: 'A3N8Z4FY' }, // Minúsculas
      { input: 'a3n8z4fy', value: 'A3N8Z4FY' }, //  Minúsculas sem hífen
      { input: 'J7DNF01-S', value: 'J7DNF01S' }, // Exemplo do manual da DOI
      { input: '41DNR433', value: '41DNR433' }, //  DV numérico em base com letras
      // Base só com números (módulo 11)
      { input: '9999999-4', value: '99999994' }, // Último NIRF numérico
      { input: '0000001-9', value: '00000019' }, // Primeiro NIRF numérico
      { input: '00000019', value: '00000019' },
      { input: '0000000-0', value: '00000000' }, // Resto 0
      { input: '0000006-0', value: '00000060' }, // Resto 1
    ])('deve aceitar $input', ({ input, value }) => {
      const cib = new CIB(input);

      expect(cib).toBeDefined();
      expect(cib.value).toBe(value);
    });

    test.each([
      'A3N8Z4F-X', //  DV inválido
      'A3N8Z4F-Z', //  DV Z nunca é calculado
      '9999999-Q', //  Base numérica com DV do módulo 31 (calculado errado)
      '9999999-5', //  DV inválido
      '0000001-8', //  Base numérica com DV do módulo 31 (calculado errado)
    ])('deve lançar erro de dígito verificador para %s', (input) => {
      expect(() => new CIB(input)).toThrow(InvalidChecksumException);
    });

    test.each([
      // Tamanho
      'A3N8Z4', //     a menos
      'A3N8Z4F', //    sem DV
      'A3N8Z4FYA', //  a mais
      'A3N8Z4F-YY', // DV a mais
      '', //           vazio
      // Letras que não existem no CIB
      'A3U8Z4F-Y', //  U
      'A3I8Z4F-Y', //  I
      'A3L8Z4F-Y', //  L
      'A3O8Z4F-Y', //  O
      'a3o8z4f-y', //  o minúsculo
      'OOO1234-3', //  O no lugar do zero
      // Sujeira
      ' A3N8Z4F-Y', //  espaço no início
      'A3N8Z4F-Y ', //  espaço no fim
      'A3N8Z4F-Y\n', // quebra de linha
      'A3N8Z4F Y', //   espaço no lugar do hífen
      'A3N8-Z4FY', //   hífen no lugar errado
      'A3N8Z4F--Y', //  hífen duplo
      'A3N8Z4F-', //    hífen sem DV
      'A3.8Z4F-Y', //   ponto
      'A3N8Z4F/Y', //   barra
    ])('deve lançar erro de formato para "%s"', (input) => {
      expect(() => new CIB(input)).toThrow(InvalidFormatException);
    });

    test.each([undefined, null, 12345678])(
      'deve lançar erro de formato para valor que não é texto (%s)',
      (input) => {
        expect(() => new CIB(input as unknown as string)).toThrow(
          InvalidFormatException
        );
      }
    );
  });

  describe('mask', () => {
    test.each([
      { input: 'A3N8Z4FY', expected: 'A3N8Z4F-Y' },
      { input: 'a3n8z4f-y', expected: 'A3N8Z4F-Y' },
      { input: '99999994', expected: '9999999-4' },
    ])('deve aplicar a máscara em $input', ({ input, expected }) => {
      expect(new CIB(input).mask()).toBe(expected);
    });
  });

  describe('redact', () => {
    test('deve ocultar os 3 caracteres centrais da base e o DV', () => {
      expect(new CIB('A3N8Z4F-Y').redact()).toBe('A3***4F-*');
    });

    test('deve ocultar o valor numérico', () => {
      expect(new CIB('9999999-4').redact()).toBe('99***99-*');
    });
  });

  describe('isValid', () => {
    test.each(['A3N8Z4F-Y', 'a3n8z4fy', 'J7DNF01-S', '9999999-4', '99999994'])(
      'deve devolver true para %s',
      (input) => {
        expect(CIB.isValid(input)).toBe(true);
      }
    );

    test.each([
      'A3N8Z4F-X', //  DV inválido
      '9999999-Q', //  DV do módulo errado
      'OOO1234-3', //  letra que não existe
      ' A3N8Z4F-Y', // sujeira
      'A3N8Z4F', //    sem DV
      '', //           vazio
    ])('deve devolver false para "%s"', (input) => {
      expect(CIB.isValid(input)).toBe(false);
    });

    test.each([undefined, null, 12345678])(
      'deve devolver false, sem lançar erro, para valor que não é texto (%s)',
      (input) => {
        expect(CIB.isValid(input as unknown as string)).toBe(false);
      }
    );
  });

  describe('checksum', () => {
    test.each([
      // Módulo 31 (base com letras)
      { base: 'A3N8Z4F', expected: 'Y' }, // Manual da DOI, soma 619
      { base: 'J7DNF01', expected: 'S' }, // Manual da DOI, soma 428
      { base: '41DNR43', expected: '3' },
      { base: 'a3n8z4f', expected: 'Y' }, // Minúsculas
      // Módulo 11 (base só com números)
      { base: '9999999', expected: '4' }, // Soma 315, resto 7
      { base: '0000001', expected: '9' }, // Soma 2, resto 2
      { base: '1234567', expected: '9' }, // Soma 112, resto 2
      { base: '0000000', expected: '0' }, // Resto 0
      { base: '0000006', expected: '0' }, // Resto 1
    ])('deve calcular o DV de $base', ({ base, expected }) => {
      const dv = CIB.checksum(base);

      expect(dv).toBe(expected);
      expect(typeof dv).toBe('string');
    });

    test('o DV de uma base só com números é sempre um dígito', () => {
      for (let i = 0; i < 200; i++) {
        const base = String(Math.floor(Math.random() * 10 ** 7)).padStart(7, '0');

        expect(CIB.checksum(base)).toMatch(/^\d$/);
      }
    });

    test('o DV de uma base com letras nunca é Z', () => {
      const alphabet = Crockford.getAlphabet({ returnArray: true });

      alphabet.forEach((character) => {
        expect(CIB.checksum(`A3N8Z4${character}`)).not.toBe('Z');
      });
    });

    test.each([
      '', //          vazio
      'A3N8Z4', //    a menos
      'A3N8Z4FY', //  a mais
      'A3N8Z4I', //   I
      'A3N8Z4L', //   L
      'A3N8Z4O', //   O
      'A3N8Z4U', //   U
      'A3N8-4F', //   hífen
      ' 3N8Z4F', //   espaço
    ])('deve lançar erro para "%s"', (base) => {
      expect(() => CIB.checksum(base)).toThrow();
    });

    test('deve lançar erro de formato para letras que não existem', () => {
      expect(() => CIB.checksum('OOO1234')).toThrow(InvalidFormatException);
    });
  });

  describe('alfabeto', () => {
    const alphabet = Crockford.getAlphabet({ returnArray: true });

    test.each(alphabet)(
      'o formato aceita o caractere %s, igual ao alfabeto de Crockford',
      (character) => {
        expect(() => CIB.checksum(`000000${character}`)).not.toThrow();
      }
    );

    test.each(['I', 'L', 'O', 'U', 'i', 'l', 'o', 'u'])(
      'o formato rejeita o caractere %s',
      (character) => {
        expect(() => CIB.checksum(`000000${character}`)).toThrow(
          InvalidFormatException
        );
      }
    );
  });

  describe('generate', () => {
    test.each([...Array(50)])('deve gerar um CIB válido só com números', () => {
      const cib = CIB.generate();

      expect(cib.value).toMatch(/^\d{8}$/);
      expect(CIB.isValid(cib.value)).toBe(true);
      expect(() => new CIB(cib.mask())).not.toThrow();
    });

    test.each([...Array(50)])('deve gerar um CIB válido com letras', () => {
      const cib = CIB.generate({ alphanumeric: true });

      expect(cib.value).toMatch(/^[0-9A-HJKMNP-TV-Z]{8}$/);
      expect(CIB.isValid(cib.value)).toBe(true);
      expect(() => new CIB(cib.mask())).not.toThrow();
    });

    test('deve devolver uma instância de CIB', () => {
      expect(CIB.generate()).toBeInstanceOf(CIB);
    });
  });

  describe('fake (deprecated)', () => {
    test('deve gerar um CIB válido, como o generate()', () => {
      expect(CIB.isValid(CIB.fake().value)).toBe(true);
      expect(CIB.isValid(CIB.fake({ alphanumeric: true }).value)).toBe(true);
    });
  });
});
