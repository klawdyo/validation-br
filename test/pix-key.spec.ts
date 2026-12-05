import { PixKey, PixKeys } from '../src/pix-key';

describe('PixKey', () => {
  describe('constructor', () => {
    test('deve estar definido do tipo e-mail', () => {
      const key = new PixKey('fulano@exemplo.com');
      expect(key).toBeDefined();
      expect(key.type).toBe(PixKeys.email);
    });

    test('deve estar definido do tipo cpf', () => {
      const key = new PixKey('004.129.620-63');
      expect(key).toBeDefined();
      expect(key.type).toBe(PixKeys.cpf);
    });

    test('deve estar definido do tipo cnpj', () => {
      const key = new PixKey('41356581000186');
      expect(key).toBeDefined();
      expect(key.type).toBe(PixKeys.cnpj);
    });

    test('deve estar definido do tipo aleatória', () => {
      const key = new PixKey('01234567-0123-4567-8901-234567890123');
      expect(key).toBeDefined();
      expect(key.type).toBe(PixKeys.evp);
    });

    test('deve estar definido do tipo phone', () => {
      const key = new PixKey('+5584987654321');
      expect(key).toBeDefined();
      expect(key.type).toBe(PixKeys.phone);
    });

    test.each(['+552123456789', '+551155551234', '+551165551234'])('deve reconhecer telefone fixo %s como phone', (value) => {
      const key = new PixKey(value);
      expect(key.type).toBe(PixKeys.phone);
    });

    test('deve falhar ao receber um telefone inválido', () => {
      expect(() => new PixKey('+55849876')).toThrow()
    });
  });

  describe('Máscara', () => {
    test('Deve retornar o mesmo valor', () => {
      const input = 'fulano@exemplo.com';
      // const masked = 
      expect(new PixKey(input).mask()).toBe(input);
    });
  });

  describe('Fake', () => {
    test('Deve retornar um valor fake que é um email', () => {
      const value = PixKey.generate({ type: PixKeys.email });
      expect(value.type).toBe(PixKeys.email);
    });
    test('Deve retornar um valor fake que é um cpf', () => {
      const value = PixKey.generate({ type: PixKeys.cpf });
      expect(value.type).toBe(PixKeys.cpf);
    });
    test('Deve retornar um valor fake que é um cnpj', () => {
      const value = PixKey.generate({ type: PixKeys.cnpj });
      expect(value.type).toBe(PixKeys.cnpj);
    });
    test('Deve retornar um valor fake que é um phone', () => {
      const value = PixKey.generate({ type: PixKeys.phone });
      expect(value.type).toBe(PixKeys.phone);
    });
    test('Deve retornar um valor fake que é um evp', () => {
      const value = PixKey.generate({ type: PixKeys.evp });
      expect(value.type).toBe(PixKeys.evp);
    });

    test.each([...Array(100)])('Deve criar uma chave fake válida', () => {
      const value = PixKey.generate().toString();
      expect(new PixKey(value)).toBeDefined();
    });
  });

  describe('redact', () => {
    test('Deve delegar a ocultação conforme o tipo da chave Pix', () => {
      expect(new PixKey('74172316085').redact()).toBe('***.723.160-**');
      expect(new PixKey('99360938000180').redact()).toBe('**.***.938/0001-**');
      expect(new PixKey('fulano@exemplo.com').redact()).toBe('fu***o@exemplo.com');
      expect(new PixKey('+5584999873456').redact()).toBe('+55 84 9****-**56');
      expect(new PixKey('01234567-0123-4567-8900-000000000000').redact()).toBe(
        '01234567-****-****-****-********0000'
      );
    });
  });
});
