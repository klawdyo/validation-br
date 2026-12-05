/**
 * RENAVAM
 * Funções auxiliares para cálculo de máscaras, validação, dígito verificador e criaçãode
 * números fake.
 *
 * @doc
 * - O número de RENAVAM deve possuir 11 caracteres
 *
 * - Os caracteres de 1 a 10 são a numeração documento
 *
 * - O caractere 11 é o dígito verificador.
 *
 * 1) Partes do número
 *  _______________________________________________
 * |  Número                                 | D V |
 * |  2   6   8   2   7   6   4   9   9   6  -  0  |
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
 *  - O somatório encontrado é multiplicado por 10 e ao resultado
 *    é aplicado o cálculo do MOD 11.
 *
 *    ( 286 * 10 ) / 11 tem resto 0. DV = 0. Caso o resto seja maior ou igual a
 *    10, DV será 0.
 *
 *
 */
import {
  InvalidChecksumException,
  InvalidFormatException,
  RepeatedSequenceException,
} from './_exceptions/ValidationBRError';
import { sumElementsByMultipliers, checkRepeatedSequence } from './_helpers/utils';

import { Base } from './base';
import { Random } from './_helpers/random';

export class Renavam extends Base {
  protected _mask = '0000000000-0';

  /**
   * 11 dígitos, com ou sem o hífen antes do dígito verificador.
   * Ex.: `1952519770-3` ou `19525197703`
   */
  private static readonly _pattern = /^\d{10}-?\d$/;

  constructor(protected _value: string) {
    super(_value);

    // O formato é conferido antes de qualquer limpeza, com o valor exatamente como chegou
    if (!Renavam._matches(this._value)) {
      throw new InvalidFormatException();
    }

    this._value = Renavam._normalize(this._value);

    if (checkRepeatedSequence(this._value)) {
      throw new RepeatedSequenceException();
    }

    if (!Renavam._check(this._value)) {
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
   * Oculta os 6 primeiros dígitos e o dígito verificador do RENAVAM,
   * mantendo os 4 dígitos finais antes do traço.
   * Ex.: `******8837-*`
   */
  redact(): string {
    return `******${this._value.slice(6, 10)}-*`;
  }

  /**
   * isValid()
   * Diz se um valor é válido, sem criar uma instância e sem lançar exceção.
   * Faz os mesmos passos do construtor: formato, limpeza e dígito verificador.
   *
   * @example
   * Renavam.isValid('1952519770-3') // -> true
   * Renavam.isValid('1952519770-4') // -> false
   */
  static isValid(value: string): boolean {
    return Renavam._matches(value) && Renavam._check(Renavam._normalize(value));
  }

  /**
   *
   * Gera um número válido
   *
   */
  static generate(): Renavam {
    const value = Random.number(10, true);
    return new Renavam(`${value}${Renavam.checksum(value)}`);
  }

  /**
   * @deprecated Use generate(). Será removido em uma versão futura.
   */
  static fake(): Renavam {
    return Renavam.generate();
  }

  /**
   * checksum()
   * Calcula o dígito verificador de um número SEM o dígito incluído
   *
   */
  static checksum(value: string): string {
    if (!/^\d{10}$/.test(value)) {
      throw new InvalidFormatException();
    }

    const sum1 =
      sumElementsByMultipliers(value, [3, 2, 9, 8, 7, 6, 5, 4, 3, 2]) * 10;
    const dv1 = sum1 % 11 >= 10 ? 0 : sum1 % 11;

    return `${dv1}`;
  }

  //
  //
  //
  //
  //
  //

  /**
   * _matches()
   * Confere se o valor segue o formato do RENAVAM. Não aceita espaços, pontos nem barras.
   * Usa a string original, por isso deve rodar antes do _normalize().
   */
  private static _matches(value: string): boolean {
    return typeof value === 'string' && Renavam._pattern.test(value);
  }

  /**
   * _normalize()
   * Remove o hífen.
   * Só deve receber um valor que já passou pelo _matches().
   */
  private static _normalize(value: string): string {
    return value.replace('-', '');
  }

  /**
   * _check()
   * Rejeita sequências repetidas e compara o dígito verificador informado com o calculado.
   * Recebe o valor normalizado, com 11 caracteres.
   */
  private static _check(value: string): boolean {
    return (
      !checkRepeatedSequence(value) &&
      Renavam.checksum(value.substring(0, 10)) === value.substring(10, 11)
    );
  }
}
