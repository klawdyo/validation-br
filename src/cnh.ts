/**
 * isCNH()
 * Calcula se uma CNH é válida
 *
 * @doc
 * CNH deve possuir 11 caracteres
 *
 * - Os caracteres 1 a 9 são números sequenciais.
 *
 *
 * - Os caracteres 10 e 11 são dígitos verificadores.
 *
 * 1) Partes do número
 *  ____________________________ ______
 * |  Número                    | D V |
 * |  5  8  3  1  6  7  9  4  5   3 4 |
 * |____________________________|_____|
 *
 * 2) Cálculo do primeiro DV.
 *
 *  - Soma-se o produto das algarismos 1 a 9 pelos números 2, 3, 4, 5, 6, 7, 8, 9, 10.
 *
 *    5   8   3   1   6   7   9   4   5
 *    x   x   x   x   x   x   x   x   x
 *    2   3   4   5   6   7   8   9   10
 * = 10 +24 +12  +5 +36 +49 +72 +36  +50  = 294
 *
 *  - O somatório encontrado é dividido por 11. O DV1 é 11 subtraído do resto da divisão. Se o
 *    resto for 10, o DV1 é 0.
 *
 * 2.1) 294 / 11 tem resto igual a 8. 11-8 = 3
 *      DV1 = 3
 *
 * 3) Cálculo do segundo DV
 *
 *  - Soma-se o produto das algarismos 1 a 9 juntamente com o 10 caractere
 *    que é o DV1, pelos números 3, 4, 5, 6, 7, 8, 9, 10, 11, 2. O DV1 será
 *    multiplicado por 2 e ficará no final.
 *
 *    5   8   3   1   6   7   9   4   5   3
 *    x   x   x   x   x   x   x   x   x   x
 *    3   4   5   6   7   8   9  10  11   2
 * = 10 +24 +12  +5 +36 +49 +72 +36 +50  +6  =  348
 *
 * 3.1) 348 / 11 tem resto igual a 7. 11 - 7 = 4.
 *      DV2 = 4
 *
 *  - O somatório encontrado é dividido por 11. O DV2 é 11 subtraído do resto da divisão. Se o
 *    resto for 10, o DV2 é 0.
 *
 * Fonte: https://www.devmedia.com.br/forum/validacao-de-cnh/372972
 *
 * @param {String} value Título eleitoral
 * @returns {Boolean}
 */

import {
  EmptyValueException,
  InvalidChecksumException,
  InvalidFormatException,
  RepeatedSequenceException,
} from './_exceptions/ValidationBRError';
import { Random } from './_helpers/random';
import { Base } from './base';
import {
  sumElementsByMultipliers,
  sumToDV,
  checkRepeatedSequence } from './_helpers/utils';

export class CNH extends Base {
  protected _mask = '000000000-00';

  /**
   * 11 dígitos: só números, com hífen antes dos 2 DVs ou também com pontos.
   * Ex.: `00000000000`, `000000000-00` ou `000.000.000-00`
   */
  private static readonly _pattern = /^\d{3}\.?\d{3}\.?\d{3}-?\d{2}$/;

  constructor(protected _value: string) {
    super(_value);

    // O formato é conferido antes de qualquer limpeza, com o valor exatamente como chegou
    if (!CNH._matches(this._value)) {
      throw new InvalidFormatException();
    }

    this._value = CNH._normalize(this._value);

    if (checkRepeatedSequence(this._value)) {
      throw new RepeatedSequenceException();
    }

    if (!CNH._check(this._value)) {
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
   * Oculta os 6 primeiros dígitos e os 2 dígitos verificadores da CNH,
   * mantendo os 3 dígitos finais antes do traço.
   * Ex.: `******359-**`
   */
  redact(): string {
    return `******${this._value.slice(6, 9)}-**`;
  }

  /**
   * isValid()
   * Diz se um valor é válido, sem criar uma instância e sem lançar exceção.
   * Faz os mesmos passos do construtor: formato, limpeza e dígito verificador.
   *
   * @example
   * CNH.isValid('144904359-23') // -> true
   * CNH.isValid('144 904 359 23') // -> false
   */
  static isValid(value: string): boolean {
    return CNH._matches(value) && CNH._check(CNH._normalize(value));
  }

  /**
   *
   * checksum()
   * Calcula o dígito verificador de um número SEM o dígito incluído
   *
   */
  static checksum(value: string): string {
    if (!value) throw new EmptyValueException();
    if (!/^\d{9}$/.test(value)) throw new InvalidFormatException();

    const sum1 = sumElementsByMultipliers(
      value.substring(0, 9),
      [2, 3, 4, 5, 6, 7, 8, 9, 10]
    );
    const dv1 = sumToDV(sum1);

    const sum2 = sumElementsByMultipliers(
      value.substring(0, 9) + dv1,
      [3, 4, 5, 6, 7, 8, 9, 10, 11, 2]
    );
    const dv2 = sumToDV(sum2);

    return `${dv1}${dv2}`;
  }

  /**
   *
   * Cria uma instância com um número válido aleatório
   *
   */
  static generate(): CNH {
    const base = Random.number(9, true);
    return new CNH(`${base}${CNH.checksum(base)}`);
  }

  /**
   * @deprecated Use generate(). Será removido em uma versão futura.
   */
  static fake(): CNH {
    return CNH.generate();
  }

  //
  //
  //
  //
  //
  //

  /**
   * _matches()
   * Confere se o valor segue o formato da CNH. Não aceita espaços nem barras.
   * Usa a string original, por isso deve rodar antes do _normalize().
   */
  private static _matches(value: string): boolean {
    return typeof value === 'string' && CNH._pattern.test(value);
  }

  /**
   * _normalize()
   * Remove os pontos e o hífen.
   * Só deve receber um valor que já passou pelo _matches().
   */
  private static _normalize(value: string): string {
    return value.replace(/[.-]/g, '');
  }

  /**
   * _check()
   * Rejeita sequências repetidas e compara o dígito verificador informado com o calculado.
   * Recebe o valor normalizado, com 11 caracteres.
   */
  private static _check(value: string): boolean {
    return (
      !checkRepeatedSequence(value) &&
      CNH.checksum(value.substring(0, 9)) === value.substring(9, 11)
    );
  }
}
