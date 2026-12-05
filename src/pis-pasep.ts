/**
 * isPIS()
 * Calcula se um código de PIS/PASEP/NIS/NIT no formato 268.27649.96-0 é válido. Não
 * valida o formato, portanto, 26827649960 é equivalente a 268.27649.96-0 para efeitos
 * desta validação.
 *
 * @doc
 * - O número de PIS deve possuir 11 caracteres
 *
 * - Os caracteres de 1 a 10 são a numeração documento
 *
 * - O caractere 11 é o dígito verificador.
 *
 * 1) Partes do número
 *  _______________________________________________
 * |  Número                                 | D V |
 * |  2   6   8 . 2   7   6   4   9 . 9   6  -  0  |
 * |_________________________________________|_____|
 *
 * 2) Cálculo do DV.
 *
 *  - Soma-se o produto dos 10 algarismos pelos números 3, 2, 9, 8, 7, 6, 5, 4, 3, 2
 *
 *    2   6   8   2   7   6   4   9   9   6
 *    x   x   x   x   x   x   x   x   x   x
 *    3   2   9   8   7   6   5   4   3   2
 * =  6 +12 +72 +16 +49 +36 +20 +36 +27 +12  =  286
 *
 *  - O somatório encontrado é dividido por 11 e o resultado é subtraído de 11
 *    286 / 11 tem resto 0. DV é 0.
 *    Obs.: Se o resto da divisão for 0 ou 1, o DV é 0.
 *
 *
 *
 *
 * Fonte: http://www.macoratti.net/alg_pis.htm
 *
 * @param {String} value Objeto postal no formato 268.27649.96-0
 * @returns {Boolean}
 */

import {
  EmptyValueException,
  InvalidChecksumException,
  InvalidFormatException,
  RepeatedSequenceException,
} from './_exceptions/ValidationBRError';
import { sumElementsByMultipliers, sumToDV, checkRepeatedSequence } from './_helpers/utils'

import { Base } from "./base";
import { Random } from './_helpers/random';

export class PIS extends Base {
  protected _mask = '000.00000.00-0';

  /**
   * 11 dígitos, com ou sem os pontos e o hífen da máscara.
   * Ex.: `237.95127.95-8` ou `23795127958`
   */
  private static readonly _pattern = /^\d{3}\.?\d{5}\.?\d{2}-?\d$/;

  constructor(protected _value: string) {
    super(_value);

    // O formato é conferido antes de qualquer limpeza, com o valor exatamente como chegou
    if (!PIS._matches(this._value)) {
      throw new InvalidFormatException();
    }

    this._value = PIS._normalize(this._value);

    if (checkRepeatedSequence(this._value)) {
      throw new RepeatedSequenceException();
    }

    if (!PIS._check(this._value)) {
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
   * Oculta os 6 primeiros dígitos e o dígito verificador do PIS/PASEP,
   * mantendo os 4 dígitos finais antes do traço.
   * Ex.: `***.***49.96-*`
   */
  redact(): string {
    return `***.***${this._value.slice(6, 8)}.${this._value.slice(8, 10)}-*`;
  }

  /**
   * isValid()
   * Diz se um valor é válido, sem criar uma instância e sem lançar exceção.
   * Faz os mesmos passos do construtor: formato, limpeza e dígito verificador.
   *
   * @example
   * PIS.isValid('237.95126.95-5') // -> true
   * PIS.isValid('237.95126.95-4') // -> false
   */
  static isValid(value: string): boolean {
    return PIS._matches(value) && PIS._check(PIS._normalize(value));
  }

  /**
   * generate()
   * Gera um número válido
   *
   * @returns {String}
   */
  static generate(): PIS {
    const num = Random.number(10, true)

    return new PIS(`${num}${PIS.checksum(num)}`)
  }

  /**
   * @deprecated Use generate(). Será removido em uma versão futura.
   */
  static fake(): PIS {
    return PIS.generate();
  }

  /**
   * checksum()
   * Calcula o dígito verificador de um número SEM o dígito incluído
   *
   */
  static checksum(value: string): string {
    if (!value) throw new EmptyValueException();
    if(!/^\d{10}$/.test(value)) throw new InvalidFormatException()

    const sum = sumElementsByMultipliers(value, [3, 2, 9, 8, 7, 6, 5, 4, 3, 2])
  
    return String(sumToDV(sum))
    
  }

  //
  //
  //
  //
  //
  //

  /**
   * _matches()
   * Confere se o valor segue o formato do PIS/PASEP. Não aceita espaços nem barras.
   * Usa a string original, por isso deve rodar antes do _normalize().
   */
  private static _matches(value: string): boolean {
    return typeof value === 'string' && PIS._pattern.test(value);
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
      PIS.checksum(value.substring(0, 10)) === value.substring(10, 11)
    );
  }
}

