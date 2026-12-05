import { CarPlate } from '../src/carplate';
import { isCarPlate } from '../src';

describe('CarPlate', () => {
  describe('construtor', () => {
    test.each([
      'AAA0000',
      'AAA-0000',
      'AAA0F00',
      'AAA-0F00',
      'AbA0F00',
      'abc-0h00',
    ])('A placa %s deve ser válida', (input) => {
      expect(new CarPlate(input)).toBeDefined();
    });

    test.each([
      'A2A0000',
      'AAA-00A0',
      'AAA0F0',
      'AAA0F077',
      'AAA0F-077',
      '',
      null,
      undefined,
    ])('A placa %s deve lançar erro', (input) => {
      expect(() => new CarPlate(input as unknown as string)).toThrow();
    });
  });

  describe('isCarPlate', () => {
    test.each([
      'AAA0000',
      'AAA-0000',
      'AAA0F00',
      'AAA-0F00',
      'AbA0F00',
      'abc-0h00',
    ])('A placa %s deve ser válida', (clarPlate) => {
      expect(isCarPlate(clarPlate)).toBeTruthy();
    });

    test.each([
      'A2A0000',
      'AAA-00A0',
      'AAA0F0',
      'AAA0F077',
      '',
      null,
      undefined,
    ])('A placa %s não deve ser válida', (clarPlate) => {
      expect(isCarPlate(clarPlate as unknown as string)).toBeFalsy();
    });
  });

  describe('checksum', () => {
    test('Car plate não tem DV', () => {
      expect(() => CarPlate.checksum('MYN-7442'));
    });
  });

  describe('generate', () => {
    test.each([...Array(5)])('Gera fakes sem mascara', () => {
      expect(CarPlate.generate()).toBeDefined();
    });

    test.each([...Array(20)])('Gera placa Mercosul quando oldPattern não é true', () => {
      const mercosul = /^[A-Z]{3}[0-9][A-Z][0-9]{2}$/;
      expect(CarPlate.generate().value).toMatch(mercosul);
      expect(CarPlate.generate({}).value).toMatch(mercosul);
      expect(CarPlate.generate({ oldPattern: false }).value).toMatch(mercosul);
      expect(CarPlate.generate({ oldPattern: undefined }).value).toMatch(mercosul);
      // Valores "verdadeiros" que não são true também geram Mercosul
      expect(CarPlate.generate({ oldPattern: 'true' as any }).value).toMatch(mercosul);
      expect(CarPlate.generate({ oldPattern: 1 as any }).value).toMatch(mercosul);
    });

    test.each([...Array(20)])('Gera placa no padrão antigo com oldPattern: true', () => {
      const plate = CarPlate.generate({ oldPattern: true });
      expect(plate.value).toMatch(/^[A-Z]{3}[0-9]{4}$/);
      expect(CarPlate.isValid(plate.value)).toBe(true);
    });
  });

  describe('mask', () => {
    test.each([
      'AAA0000',
      'AAA0900',
      'AAA0F00',
      'AGA0F00',
      'aba0F00',
      'abc0h00',
    ])('A placa %s deve ser válida', (clarPlate) => {
      const masked = new CarPlate(clarPlate).mask();
      expect(masked).toBeDefined();
      expect(masked).toBe(masked.toLocaleUpperCase());
      expect(masked.length).toBe(8);
      expect(masked).toMatch(/^[A-Z]{3}-[0-9][A-Z0-9][0-9]{2}$/);
    });
  });

  describe('checksum', () => {
    test('checksum deve retornar erro', () => {
      expect(CarPlate.checksum).toThrow()
    })
  })

    describe('toString', () => {
      test('Deve exibir o valor sem os caracteres especiais', () => {
        const carplate = new CarPlate('AAA-0000');
        
        expect(carplate.toString()).toBe('AAA0000')
        expect(carplate.toString()).toHaveLength(7)
        
        expect(carplate.value).toBe('AAA0000')
        expect(carplate.value).toHaveLength(7)
      });
    });

  describe('redact', () => {
    test('Deve ocultar os 2 caracteres centrais da placa mantendo letras iniciais e 2 últimos dígitos', () => {
      expect(new CarPlate('AAA-1A34').redact()).toBe('AAA-**34');
      expect(new CarPlate('AAA-0000').redact()).toBe('AAA-**00');
    });
  });
});
