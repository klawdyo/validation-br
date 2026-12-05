import { Phone } from '../src/phone';

const cellPhones = [
  '+5584999873456',
  '+55 84 9 9987 3456',
  '+55 (84) 9 9987-3456',
  '+55 (84) 99987-3456',
  '84 99987-3456',
];
const phones = [
  '+558433311454',
  '84 3331-1454',
  '84 3331 1454',
  '(84) 3331 1454',
  '84-3331-1454',
];

// Resolução Anatel nº 749/2022, art. 11, I, "a": fixos iniciam de 2 a 6
const landlinePrefixes = ['2', '3', '4', '5', '6'];
const reservedPrefixes = ['0', '1', '7', '8', '9'];

describe('Phone', () => {
  describe('constructor', () => {
    test.each(cellPhones)('Celular %s deve estar definido', (value) => {
      const obj = new Phone(value);
      expect(obj.value).toBe('+5584999873456');
      expect(obj.ddi).toBe('+55');
      expect(obj.ddd).toBe('84');
      expect(obj.phone).toBe('999873456');
      expect(obj.isMobile).toBeTruthy();
    });

    test.each(phones)('Telefone fixo %s deve estar definido', (value) => {
      const obj = new Phone(value);
      expect(obj.value).toBe('+558433311454');
      expect(obj.ddi).toBe('+55');
      expect(obj.ddd).toBe('84');
      expect(obj.phone).toBe('33311454');
      expect(obj.isMobile).toBeFalsy();
    });

    test.each(landlinePrefixes)('Telefone fixo iniciado em %s deve ser aceito', (prefix) => {
      const obj = new Phone(`(21) ${prefix}345-6789`);
      expect(obj.phone).toBe(`${prefix}3456789`);
      expect(obj.isMobile).toBeFalsy();
    });

    test.each(reservedPrefixes)('Telefone fixo iniciado em %s (reserva técnica) deve lançar exceção', (prefix) => {
      expect(() => new Phone(`(21) ${prefix}345-6789`)).toThrow();
    });

    test.each(['12', '1234567890000', '00999870222'])('Deve lançar exceção', (value) => {
      expect(() => new Phone(value)).toThrow();
    });
  });

  describe('generate', () => {
    test.each([...Array(5)])('Cria um fake', () => {
      const fake = Phone.generate();
      expect(fake).toBeDefined();
    });

    test.each([...Array(50)])('Cria um fake com DDD 11', () => {
      const fake = Phone.generate({ ddd: '11' });
      expect(fake).toBeDefined();
      expect(fake.ddd).toBe('11');
    });

    test('Cria um fake com DDD inválido', () => {
      expect(() => Phone.generate({ ddd: '10' })).toThrow();
    });

    test.each([...Array(5)])('Cria um fake com isMobile=true', () => {
      const fake = Phone.generate({ isMobile: true });
      expect(fake).toBeDefined();
      expect(fake.isMobile).toBeTruthy();
      expect(fake.phone.length).toBe(9);
    });

    test.each([...Array(5)])('Cria um fake com isLandline=true', () => {
      const fake = Phone.generate({ isLandline: true });
      expect(fake).toBeDefined();
      expect(fake.isMobile).toBeFalsy();
      expect(fake.phone.length).toBe(8);
      expect(landlinePrefixes).toContain(fake.phone[0]);
    });
  });

  describe('mask', () => {
    test.each(cellPhones)('Máscara de celular sem país', (input) => {
      const phone = new Phone(input);
      expect(phone.mask({ withCountry: false })).toBe('84 999873456');
    });

    test.each(cellPhones)('Máscara de celular com país', (input) => {
      const phone = new Phone(input);
      expect(phone.mask({ withCountry: true })).toBe('+55 84 999873456');
    });

    test.each(phones)('Máscara de telefone fixo sem país', (input) => {
      const phone = new Phone(input);
      expect(phone.mask({ withCountry: false })).toBe('84 33311454');
    });

    test.each(phones)('Máscara de telefone fixo com país', (input) => {
      const phone = new Phone(input);
      expect(phone.mask({ withCountry: true })).toBe('+55 84 33311454');
    });
  });

  describe('checksum', () => {
    test('deve lançar erro, pois não é implementado', () => {
      expect(() => Phone.checksum()).toThrow()
    });
  })

  describe('toString', () => {
    test.each([...phones, ...cellPhones])('Deve exibir o valor sem o caracteres especiais', (input) => {
      const phone = new Phone(input);
      const cleared = phone.value.replace(/[()\s-]+/g, '');

      expect(phone.toString()).toBe(cleared)
      expect(phone.toString()).toHaveLength(cleared.length)


      expect(phone.value).toBe(cleared)
      expect(phone.value).toHaveLength(cleared.length)
    });
  });

  describe('redact', () => {
    test('Deve ocultar 6 dígitos do celular mantendo DDI, DDD, 9 e últimos 2 dígitos', () => {
      expect(new Phone('+55 (84) 9 9987-3456').redact()).toBe(
        '+55 84 9****-**56'
      );
    });

    test('Deve ocultar 6 dígitos do telefone fixo mantendo DDI, DDD e últimos 2 dígitos', () => {
      expect(new Phone('+558433311454').redact()).toBe('+55 84 ****-**54');
    });
  });
});
