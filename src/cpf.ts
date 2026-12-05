/**
 * isCPF()
 * Calcula se um CPF é válido
 *
 * @doc
 * CPF deve possuir 11 dígitos.
 *
 * - Os caracteres 1 a 8 são números sequenciais definidos pela Receita Federal
 *
 * - O caractere 9 refere-se à região fiscal emissora do documento
 *    1 – DF, GO, MS, MT e TO
 *    2 – AC, AM, AP, PA, RO e RR
 *    3 – CE, MA e PI
 *    4 – AL, PB, PE, RN
 *    5 – BA e SE
 *    6 – MG
 *    7 – ES e RJ
 *    8 – SP
 *    9 – PR e SC
 *    0 – RS
 *
 * - Os caracteres 10 e 11 são dígitos verificadores.
 *
 * 1) Partes do número
 * ------------------------------------------------
 * | Número                       | R |  DV  |
 *  2   8   0 . 0   1   2 . 3   8   9 - 3   8
 *
 * 2) Cálculo do primeiro DV.
 *
 *  - Soma-se o produto das algarismos 1 a 9 pelos números 10, 9, 8, 7, 6, 5, 4, 3, 2
 *
 *    2   8   0   0   1   2   3   8   9
 *    x   x   x   x   x   x   x   x   x
 *   10   9   8   7   6   5   4   3   2
 * = 20 +72  +0  +0  +6 +10 +12 +24 +18 = 162
 *
 *  - O somatório encontrado é dividido por 11 e o resultado é subtraído de 11
 *    162 / 11 tem resto 8. 11 - 8 = 3. DV1 é 3.
 *    Obs.: Caso o cálculo de DV1 retorne 10, o resultado será 0.
 *
 * 3) Cálculo do segundo DV.
 *
 *  - Soma-se o produto das algarismos 1 a 10 pelos números 11, 10, 9, 8, 7, 6, 5, 4, 3, 2
 *
 *    2   8   0   0   1   2   3   8   9   3
 *    x   x   x   x   x   x   x   x   x   x
 *   11  10   9   8   7   6   5   4   3   2
 * = 22 +80  +0  +0  +7 +12 +15 +32 +27 = 201
 *
 *  - O somatório encontrado é dividido por 11 e o resultado é subtraído de 11
 *    201 / 11 tem resto 3. 11 - 3 = 8. DV2 é 8.
 *    Obs.: Caso o cálculo de DV2 retorne 10, o resultado será 0.
 *
 * Fonte: http://clubes.obmep.org.br/blog/a-matematica-nos-documentos-cpf/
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
  checkRepeatedSequence,
} from './_helpers/utils';

export class CPF extends Base {
  protected _mask = '000.000.000-00';

  /**
   * Formato aceito: 11 dígitos, com ou sem os pontos e o hífen da máscara.
   * Ex.: `123.456.789-09` ou `12345678909`
   */
  private static readonly _pattern = /^\d{3}\.?\d{3}\.?\d{3}-?\d{2}$/;

  constructor(protected _value: string) {
    super(_value);

    // O formato é conferido antes de qualquer limpeza, com o valor exatamente como chegou
    if (!CPF._matches(this._value)) {
      throw new InvalidFormatException();
    }

    this._value = CPF._normalize(this._value);

    if (checkRepeatedSequence(this._value)) {
      throw new RepeatedSequenceException();
    }

    if (!CPF._check(this._value)) {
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
   * Oculta os 3 primeiros dígitos e os 2 dígitos verificadores (padrão Bacen / CGU),
   * mantendo os 6 dígitos centrais.
   * Ex.: `***.782.710-**`
   */
  redact(): string {
    return `***.${this._value.slice(3, 6)}.${this._value.slice(6, 9)}-**`;
  }

  /**
   * isValid()
   * Diz se um valor é válido, sem criar uma instância e sem lançar exceção.
   * Faz os mesmos passos do construtor: formato, limpeza e dígito verificador.
   *
   * @example
   * CPF.isValid('133.782.710-00') // -> true
   * CPF.isValid(' 133.782.710-00') // -> false
   * CPF.isValid('111.111.111-11') // -> false
   */
  static isValid(value: string): boolean {
    return CPF._matches(value) && CPF._check(CPF._normalize(value));
  }

  /**
   * generate()
   * Gera um número válido
   *
   * @returns {String}
   */
  static generate(): CPF {
    const num = Random.number(9, true);
    return new CPF(`${num}${CPF.checksum(num)}`);
  }

  /**
   * @deprecated Use generate(). Será removido em uma versão futura.
   */
  static fake(): CPF {
    return CPF.generate();
  }

  /**
   * checksum()
   * Calcula o dígito verificador de um número SEM o dígito incluído
   *
   */
  static checksum(value: string): string {
    if (!value) throw new EmptyValueException();
    if (!/^\d{9}$/.test(value)) throw new InvalidFormatException()

    const sum1 = sumElementsByMultipliers(value, [10, 9, 8, 7, 6, 5, 4, 3, 2]);
    const dv1 = sumToDV(sum1);

    const sum2 = sumElementsByMultipliers(
      value + dv1,
      [11, 10, 9, 8, 7, 6, 5, 4, 3, 2]
    );
    const dv2 = sumToDV(sum2);

    return `${dv1}${dv2}`;
  }

  //
  //
  //
  //
  //
  //

  /**
   * _matches()
   * Confere se o valor segue o formato do CPF. Não aceita espaços nem barras.
   * Usa a string original, por isso deve rodar antes do _normalize().
   */
  private static _matches(value: string): boolean {
    return typeof value === 'string' && CPF._pattern.test(value);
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
   * Rejeita sequências repetidas e compara os dígitos verificadores.
   * Recebe o CPF normalizado, com 11 dígitos.
   */
  private static _check(value: string): boolean {
    return (
      !checkRepeatedSequence(value) &&
      CPF.checksum(value.substring(0, 9)) === value.substring(9, 11)
    );
  }
}
