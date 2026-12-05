import { Mask } from './_helpers/mask';

export abstract class Base {
  /**
   * Estilo da máscara no formato: 000.000.000-00
   *
   */
  protected abstract _mask: string | null;

  constructor(protected _value: string) {}

  get value() {
    return this._value;
  }

  toString() {
    return this.value;
  }

 
  //
  //
  //
  //
  //

  /**
   * Deve devolver o número com a máscara
   */
  mask(): string {
    if (!this._mask) return this._value;
    return new Mask(this._value).apply(this._mask);
  }

  /**
   * Deve devolver o valor parcialmente ocultado para exibição segura (LGPD / privacidade)
   */
  abstract redact(): string;

  //
  //
  // STATIC
  //
  //

  /**
   * isValid()
   * Diz se um valor é válido, sem criar uma instância e sem lançar exceção
   *
   */
  static isValid(_value: string): boolean {
    throw new Error('Should implement on child');
  }

  /**
   * checksum()
   * Calcula o dígito verificador de um número SEM o dígito incluído
   *
   */
  static checksum(_value: string): string | null {
    throw new Error('Should implement on child');
  }

  /**
   * Deve gerar um valor válido aleatório
   */
  static generate(_options?: unknown): unknown {
    throw new Error('Should implement on child');
  }

  /**
   * Deve gerar um número fake no padrão
   *
   * @deprecated Use generate(). Será removido em uma versão futura.
   */
  static fake(_options?: unknown): unknown {
    throw new Error('Should implement on child');
  }
}
