import ValidationBRError from '../src/_exceptions/ValidationBRError';
import { Email, isEmail } from '../src/email';

describe('Email', () => {
  describe('constructor', () => {
    test('Deve definir um email', () => {
      const email = new Email('fulano@exemplo.com');
      expect(email).toBeDefined();
    });

    test('Deve converter para minúsculas e expor value, local e domain corretamente', () => {
      const email = new Email('Fulano@Exemplo.COM');

      expect(email.value).toBe('fulano@exemplo.com');
      expect(email.local).toBe('fulano');
      expect(email.domain).toBe('exemplo.com');
    });

    test.each([
      'a@b.co',
      'User.Name+tag@Sub.V2.Gov.BR',
      'user_name-1@example.com',
      "!#$%&'*+-/=?^_`{|}~@example.org",
      'user@example.xn--p1ai',
    ])('Deve aceitar e-mail válido %s', (validEmail) => {
      expect(new Email(validEmail)).toBeDefined();
    });

    test.each([
      'a@__+..+',
      ' fulano@exemplo.com', // espaço antes
      'fulano@exemplo.com ', // espaço depois
      '.a@b.com',
      'a.@b.com',
      'a..b@b.com',
      'a@-b.com',
      'a@b-.com',
      'a@b..com',
      'a@.b.com',
      'a@b.com.',
      'a@b.123',
      'a@b.c',
      'a@localhost',
      'a@b',
      'a@b@c.com',
      '@b.com',
      'a@',
      '',
      '   ',
      'a@b.com\r\nBcc:evil@x.com',
      'a b@c.com',
      '"quoted"@example.com',
      'a@[127.0.0.1]',
    ])('Deve lançar ValidationBRError para e-mail inválido %j', (invalidEmail) => {
      expect(() => new Email(invalidEmail)).toThrow(ValidationBRError);
    });

    test.each([null, undefined, 123, {}])(
      'Deve lançar ValidationBRError para tipo inválido %p',
      (invalidType) => {
        expect(() => new Email(invalidType as unknown as string)).toThrow(
          ValidationBRError
        );
      }
    );
  });

  describe('generate', () => {
    test('Deve definir um email fake', () => {
      const email = Email.generate();

      expect(email).toBeInstanceOf(Email);
      expect(new Email(email.toString())).toBeDefined();
      expect(new Email(email.value)).toBeDefined();
    });
  });

  describe('mask', () => {
    test('Deve retornar o valor padrão normalizado', () => {
      const normal = new Email('Fulano@Exemplo.COM');
      const short = new Email('a@b.com');

      expect(normal.mask()).toBe('fulano@exemplo.com');
      expect(short.mask()).toBe('a@b.com');
    });
  });

  describe('toString', () => {
    test('Deve exibir o valor normalizado', () => {
      const email = new Email('Fulano@Exemplo.COM');

      expect(email.toString()).toBe('fulano@exemplo.com');
      expect(email.value).toBe('fulano@exemplo.com');
    });
  });

  describe('isEmail', () => {
    test.each([
      ['pontos e caracteres repetidos no domínio', `a@${'.a'.repeat(50_000)}!`],
      ['parte local gigante', `${'a'.repeat(100_000)}@example.com`],
      ['domínio gigante sem ponto', `a@${'a'.repeat(100_000)}!`],
    ])('Regressão de ReDoS: deve retornar false em < 50ms para %s', (_, payload) => {
      const start = performance.now();
      const result = isEmail(payload);
      const elapsed = performance.now() - start;

      expect(result).toBe(false);
      expect(elapsed).toBeLessThan(50);
    });

    test('RFC 5321: parte local com 64 chars aceita e com 65 chars rejeita', () => {
      expect(isEmail(`${'a'.repeat(64)}@example.com`)).toBe(true);
      expect(isEmail(`${'a'.repeat(65)}@example.com`)).toBe(false);
    });

    test('RFC 5321: endereço total com 254 chars aceita e com 255 chars rejeita', () => {
      const local = 'a'.repeat(64);
      const label63 = 'b'.repeat(63);
      const domain254 = `${label63}.${label63}.${'c'.repeat(57)}.com`;
      const domain255 = `${label63}.${label63}.${'c'.repeat(58)}.com`;

      const email254 = `${local}@${domain254}`;
      const email255 = `${local}@${domain255}`;

      expect(email254.length).toBe(254);
      expect(email255.length).toBe(255);
      expect(isEmail(email254)).toBe(true);
      expect(isEmail(email255)).toBe(false);
    });

    test('RFC 1035: rótulo de domínio com 63 chars aceita e com 64 chars rejeita', () => {
      expect(isEmail(`a@${'b'.repeat(63)}.com`)).toBe(true);
      expect(isEmail(`a@${'b'.repeat(64)}.com`)).toBe(false);
    });

    test.each([
      'a@b.co',
      'User.Name+tag@Sub.V2.Gov.BR',
      'user_name-1@example.com',
      "!#$%&'*+-/=?^_`{|}~@example.org",
      'user@example.xn--p1ai',
    ])('Deve retornar true para e-mail válido %s', (validEmail) => {
      expect(isEmail(validEmail)).toBe(true);
    });

    test.each([
      'a@__+..+',
      ' fulano@exemplo.com', // espaço antes
      'fulano@exemplo.com ', // espaço depois
      '.a@b.com',
      'a.@b.com',
      'a..b@b.com',
      'a@-b.com',
      'a@b-.com',
      'a@b..com',
      'a@.b.com',
      'a@b.com.',
      'a@b.123',
      'a@b.c',
      'a@localhost',
      'a@b',
      'a@b@c.com',
      '@b.com',
      'a@',
      '',
      '   ',
      'a@b.com\r\nBcc:evil@x.com',
      'a b@c.com',
      '"quoted"@example.com',
      'a@[127.0.0.1]',
    ])('Deve retornar false para e-mail inválido %j', (invalidEmail) => {
      expect(isEmail(invalidEmail)).toBe(false);
    });

    test.each([null, undefined, 123, {}])(
      'Deve retornar false (fail-closed) para tipo inválido %p',
      (invalidType) => {
        expect(isEmail(invalidType as unknown as string)).toBe(false);
      }
    );
  });

  describe('redact', () => {
    test('Deve ocultar parte do usuário mantendo o domínio', () => {
      expect(new Email('fulano@exemplo.com').redact()).toBe('fu***o@exemplo.com');
      expect(new Email('a@b.co').redact()).toBe('a***@b.co');
      expect(new Email('ab@b.co').redact()).toBe('a***@b.co');
    });
  });
});
