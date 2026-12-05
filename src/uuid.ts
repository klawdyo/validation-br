import { InvalidFormatException } from "./_exceptions/ValidationBRError";
import { Random } from "./_helpers/random";
import { Base } from "./base";

export class UUID extends Base {
  protected _mask = '00000000-0000-0000-0000-000000000000';

  /**
   * Formato aceito: UUID v4, com ou sem os hífens. A flag `i` aceita maiúsculas.
   * O terceiro grupo começa com 4 (versão) e o quarto com 8, 9, a ou b (variante, RFC 4122).
   * Os demais caracteres devem ser hexadecimais (0-9, a-f).
   */
  private static readonly _pattern =
    /^[0-9a-f]{8}-?[0-9a-f]{4}-?4[0-9a-f]{3}-?[89ab][0-9a-f]{3}-?[0-9a-f]{12}$/i;

  constructor(protected _value: string) {
    super(_value);

    // O formato é conferido antes de qualquer limpeza, com o valor exatamente como chegou
    if (!UUID._matches(this._value)) {
      throw new InvalidFormatException();
    }

    this._value = UUID._normalize(this._value);
  }

  /**
   * Oculta os blocos centrais do UUID, mantendo o primeiro bloco (8 chars)
   * e os 4 últimos caracteres do bloco final.
   * Ex.: `01234567-****-****-****-********abcd`
   */
  redact(): string {
    return `${this._value.slice(0, 8)}-****-****-****-********${this._value.slice(-4)}`;
  }

  /**
   * isValid()
   * Diz se um valor é um UUID v4, sem criar uma instância e sem lançar exceção.
   *
   * @example
   * UUID.isValid('550e8400-e29b-41d4-a716-446655440000') // -> true
   * UUID.isValid('550e8400e29b41d4a716446655440000') // -> true
   * UUID.isValid('550e8400-e29b-11d4-a716-446655440000') // -> false (v1)
   */
  static isValid(value: string): boolean {
    return UUID._matches(value);
  }

  //
  // STATIC
  //

  /**
   * generate()
   * Gera um UUID v4 válido aleatório.
   */
  static generate(): UUID {
    const variant = Random.fromArray(['8', '9', 'a', 'b']);
    return new UUID(`${Random.number(8, true)}-${Random.number(4, true)}-4${Random.number(3, true)}-${variant}${Random.alpha(3, false, true)}-${Random.number(12, true)}`);
  }

  /**
   * @deprecated Use generate(). Será removido em uma versão futura.
   */
  static fake(): UUID {
    return UUID.generate();
  }

  //
  //
  //
  //
  //
  //

  /**
   * _matches()
   * Confere se o valor é um UUID v4. Não aceita espaços nem chaves.
   * Usa a string original, por isso deve rodar antes do _normalize().
   */
  private static _matches(value: string): boolean {
    return typeof value === 'string' && UUID._pattern.test(value);
  }

  /**
   * _normalize()
   * Remove os hífens e converte para minúsculas.
   * Só deve receber um valor que já passou pelo _matches().
   */
  private static _normalize(value: string): string {
    return value.replace(/-/g, '').toLowerCase();
  }
}
