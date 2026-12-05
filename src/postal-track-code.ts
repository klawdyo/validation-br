/**
 * isPostalCode()
 * Calcula se um código de rastreamento postal no formato JT194690698BR é válido.
 *
 * @doc
 * - O número de registro postal deve possuir 13 caracters no formato JT194690698BR.
 *
 * - Os caracteres 1 e 2 informam o tipo do objeto. Ex.: SX é Sedex, RC é carta registrada etc.
 *
 * - Os caracteres de 3 a 10 são a numeração sequencial do tipo do objeto.
 *
 * - O caractere 11 é o dígito verificador.
 *
 * - Os caracteres 12 e 13 representa o código do País de onde a postagem partiu.
 *
 * 1) Partes do número
 *  ______ ___________________________ ______ _______
 * | Tipo | Número                    |  DV  |  País |
 * | J T    1  9  4  6  9  0  6  9       8      B R  |
 * |______|___________________________|______|_______|
 *
 * 2) Cálculo do DV.
 *
 *  - Soma-se o produto das algarismos 3 a 10 pelos números 8, 6, 4, 2, 3, 5, 9, 7
 *
 *    1   9   4   6   9   0   6   9
 *    x   x   x   x   x   x   x   x
 *    8   6   4   2   3   5   9   7
 * =  8 +54 +16 +12 +27  +0 +54 +63 = 234
 *
 *  - O somatório encontrado é dividido por 11 e o resultado é subtraído de 11
 *    234 / 11 tem resto 3. 11 - 3 = 8. DV1 é 8.
 *    Obs.: Caso o cálculo de DV1 retorne 0, o resultado será 5.
 *          Caso retorne 1, o resto será 0
 *
 *
 *
 *
 * Fonte:
 *
 * @param {String} value Objeto postal no formato JT194690698BR
 * @returns {Boolean}
 */

import {
  EmptyValueException,
  InvalidChecksumException,
  InvalidFormatException,
} from './_exceptions/ValidationBRError';
import { sumElementsByMultipliers } from './_helpers/utils';

import { Base } from './base';
import { Random } from './_helpers/random';

export class PostalTrackCode extends Base {
  protected _mask = null;

  /**
   * Formato aceito: 2 letras, 9 dígitos (o último é o DV) e 2 letras, sem separadores.
   * A flag `i` aceita minúsculas.
   * Ex.: `PN718252423BR`
   */
  private static readonly _pattern = /^[A-Z]{2}\d{9}[A-Z]{2}$/i;

  constructor(protected _value: string) {
    super(_value);

    // O formato é conferido antes de qualquer limpeza, com o valor exatamente como chegou
    if (!PostalTrackCode._matches(this._value)) {
      throw new InvalidFormatException();
    }

    this._value = PostalTrackCode._normalize(this._value);

    if (!PostalTrackCode._check(this._value)) {
      throw new InvalidChecksumException();
    }
  }

  //
  //
  //
  //
  //
  //

  /**
   * Oculta os 6 primeiros dígitos da numeração sequencial,
   * mantendo o tipo do objeto (2 letras iniciais), os 3 últimos dígitos e o código do país.
   * Ex.: `PN******423BR`
   */
  redact(): string {
    return `${this._value.slice(0, 2)}******${this._value.slice(8, 11)}${this._value.slice(11, 13)}`;
  }

  /**
   * isValid()
   * Diz se um valor é válido, sem criar uma instância e sem lançar exceção.
   * Faz os mesmos passos do construtor: formato, limpeza e dígito verificador.
   *
   * @example
   * PostalTrackCode.isValid('PN718252423BR') // -> true
   * PostalTrackCode.isValid(' PN718252423BR') // -> false
   */
  static isValid(value: string): boolean {
    return PostalTrackCode._matches(value) && PostalTrackCode._check(PostalTrackCode._normalize(value));
  }

  /**
   * generate()
   * Gera um número válido
   *
   */
  static generate(): PostalTrackCode {
    const num = Random.number(8, true);
    const letter = `${Random.alpha(2)}`;

    return new PostalTrackCode(
      `${letter}${num}${PostalTrackCode.checksum(num)}BR`
    );
  }

  /**
   * @deprecated Use generate(). Será removido em uma versão futura.
   */
  static fake(): PostalTrackCode {
    return PostalTrackCode.generate();
  }

  /**
   *
   * checksum()
   * Calcula o dígito verificador dos 8 números sem as letras, sem o DV e sem o código do país
   *
   */
  static checksum(value: string): string {
    if (!value) throw new EmptyValueException();
    if (!/^\d{8}$/.test(value)) throw new InvalidFormatException();

    const sum = sumElementsByMultipliers(value, [8, 6, 4, 2, 3, 5, 9, 7]);
    const rest = sum % 11;

    const specificities = [
      { rest: 0, dv: 5 },
      { rest: 1, dv: 0 },
    ];

    const specifity = specificities.find((item) => item.rest === rest);
    const DV = specifity ? specifity.dv : 11 - rest;

    return String(DV);
  }

  //
  //
  //
  //
  //
  //

  /**
   * _matches()
   * Confere se o valor segue o formato do código de rastreio. Não aceita espaços.
   * Usa a string original, por isso deve rodar antes do _normalize().
   */
  private static _matches(value: string): boolean {
    return typeof value === 'string' && PostalTrackCode._pattern.test(value);
  }

  /**
   * _normalize()
   * Converte para maiúsculas.
   * Só deve receber um valor que já passou pelo _matches().
   */
  private static _normalize(value: string): string {
    return value.toUpperCase();
  }

  /**
   * _check()
   * Compara o dígito verificador (11º caractere) com o calculado a partir dos 8 dígitos anteriores.
   * Recebe o código normalizado, com 13 caracteres.
   */
  private static _check(value: string): boolean {
    return PostalTrackCode.checksum(value.substring(2, 10)) === value.substring(10, 11);
  }
}
