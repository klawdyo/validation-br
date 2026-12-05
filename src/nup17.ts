/**
 * isFederalProtocol()
 * Calcula se é um número válido de protocolo do Governo Federal Brasileiro
 *
 * @doc
 * O Número Unificado de Protocolo de processos do Governo Federal, também conhecido
 * como NUP17, deve ter 17 caracteres, incluindo o dígito verificador de 2 caracteres.
 *
 * 1) Partes do número
 *
 * - Os caracteres 1 a 5 são um código do órgão que gerou o protocolo.
 *
 * - Os caracteres 6 a 11 são o número sequencial do protocolo, sendo que
 * cada órgão emissor tem sua própria sequência e esta é reiniciada a cada ano.
 *
 * - Os caracteres 12 a 15 são referentes ao ano de protocolo
 *
 * - Os caracteres 16 a 17 são referentes ao Dígito Verificador
 *
 * 1.2) Exemplo
 * ---------------------------------------------------------------
 * |  Código do órgão |   Número Sequencial   |    Ano     | D  V
 *  2   3   0   3   7 . 0   0   1   4   6   2 / 2  0  2  1 - 6  5
 *
 * 2) Cálculo do primeiro DV.
 *
 *  - Soma-se o produto das algarismos 1 a 15 pelos números
 *    16, 15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2
 *
 *    2   3   0   3   7   0   0   1   4   6   2   2   0   2   1
 *    x   x   x   x   x   x   x   x   x   x   x   x   x   x   x
 *   16  15  14  13  12  11  10   9   8   7   6   5   4   3   2
 * = 32 +45  +0 +39 +84  +0  +0  +9 +32 +42 +12 +10  +0  +6  +2 = 313
 *
 *  - O somatório encontrado é dividido por 11. O resto da divisão é subtraído de 11.
 *    313 / 11 tem resto 5. 11 - 5 = 6. DV1 é 6.
 *    Obs.: Caso o cálculo de DV1 retorne 10, o resultado será 0. Caso retorne 11, o DV
 *    será 1. Ou seja, se for maior ou igual a 10, desconsidere a casa das dezenas
 *
 * 3) Cálculo do segundo DV.
 *
 * - Acrescenta o valor do DV1 ao número e faz o somatório dos produtos pelos números
 *   17, 16, 15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2
 *
 *    2   3   0   3   7   0   0   1   4   6   2   2   0   2   1   6
 *    x   x   x   x   x   x   x   x   x   x   x   x   x   x   x   x
 *   17  16  15  14  13  12  11  10   9   8   7   6   5   4   3   2
 * = 34 +48  +0 +42 +91  +0  +0 +10 +36 +48 +14 +12  +0  +8  +3 +12 = 358
 *
 *  - O somatório encontrado é dividido por 11. O resto da divisão é subtraído de 11.
 *    358 / 11 tem resto 6. 11 - 6 = 1. DV1 é 5.
 *    Obs.: Caso o cálculo de DV1 retorne 10, o resultado será 0. Caso retorne 11, o DV
 *    será 1. Ou seja, se for maior ou igual a 10, desconsidere a casa das dezenas.
 *
 * = DV = 65
 *
 * Fonte: https://www.gov.br/compras/pt-br/acesso-a-informacao/legislacao/portarias/portaria-interministerial-no-11-de-25-de-novembro-de-2019
 *
 * @param {String} value Título eleitoral
 * @returns {Boolean}
 */

import {
  EmptyValueException,
  InvalidChecksumException,
  InvalidFormatException,
} from './_exceptions/ValidationBRError';
import { Random } from './_helpers/random';
import { Base } from './base';
import {
  sumElementsByMultipliers } from './_helpers/utils';

export class NUP17 extends Base {
  protected _mask = '00000.000000/0000-00';

  /**
   * 17 dígitos, com ou sem o ponto, a barra e o hífen da máscara.
   * Ex.: `23037.001380/2021-11` ou `23037001380202111`
   */
  private static readonly _pattern = /^\d{5}\.?\d{6}\/?\d{4}-?\d{2}$/;

  constructor(protected _value: string) {
    super(_value);

    // O formato é conferido antes de qualquer limpeza, com o valor exatamente como chegou
    if (!NUP17._matches(this._value)) {
      throw new InvalidFormatException();
    }

    this._value = NUP17._normalize(this._value);

    if (!NUP17._check(this._value)) {
      throw new InvalidChecksumException();
    }
  }

  //
  //
  //
  //
  //
  //

  // Oculta o número sequencial e os 2 dígitos verificadores do protocolo,
  // mantendo o código do órgão protocolizador e o ano.
  // Ex.: `23037.******/2021-**`
  redact(): string {
    return `${this._value.slice(0, 5)}.******/${this._value.slice(11, 15)}-**`;
  }

  /**
   * isValid()
   * Diz se um valor é válido, sem criar uma instância e sem lançar exceção.
   * Faz os mesmos passos do construtor: formato, limpeza e dígito verificador.
   *
   * @example
   * NUP17.isValid('23037.001380/2021-11') // -> true
   * NUP17.isValid('23037.001380/2021-12') // -> false
   */
  static isValid(value: string): boolean {
    return NUP17._matches(value) && NUP17._check(NUP17._normalize(value));
  }

  /**
   * 
   * generate()
   * Gera um número válido
   *
   */
  static generate(): NUP17 {
    const orgao = Random.number(5, true);
    const sequencial = Random.number(6, true);
    const ano = Random.between(2020, new Date().getFullYear());

    const fake = `${orgao}${sequencial}${ano}`;
    return new NUP17(`${fake}${NUP17.checksum(fake)}`);
  }

  /**
   * @deprecated Use generate(). Será removido em uma versão futura.
   */
  static fake(): NUP17 {
    return NUP17.generate();
  }

  /**
   * checksum()
   * Calcula o dígito verificador de um número SEM o dígito incluído
   *
   */
  static checksum(value: string): string {
    if (!value) throw new EmptyValueException();
    if (!/^\d{15}$/.test(value)) throw new InvalidFormatException()

    const nupReverse = value.split('').reverse().join('');

    const sum1 = sumElementsByMultipliers(
      nupReverse,
      [...Array(15)].map((_, i) => i + 2)
    );

    const dv1 = NUP17.specificSumToDV(sum1);

    const sum2 = sumElementsByMultipliers(
      dv1 + nupReverse,
      [...Array(16)].map((_, i) => i + 2)
    );

    const dv2 = NUP17.specificSumToDV(sum2);

    return `${dv1}${dv2}`;
  }

  /**
   * 
   * Calculo específico da soma para DV
   * 
   */
  private static specificSumToDV(sum: number): number {
    const rest = 11 - (sum % 11);
    const exceptions = [
      { rest: 11, dv: 1 },
      { rest: 10, dv: 0 },
    ];

    const inExceptions = exceptions.find((item) => item.rest === rest);

    return !inExceptions ? rest : inExceptions.dv;
  }

  //
  //
  //
  //
  //
  //

  /**
   * _matches()
   * Confere se o valor segue o formato do NUP17. Não aceita espaços.
   * Usa a string original, por isso deve rodar antes do _normalize().
   */
  private static _matches(value: string): boolean {
    return typeof value === 'string' && NUP17._pattern.test(value);
  }

  /**
   * _normalize()
   * Remove o ponto, a barra e o hífen.
   * Só deve receber um valor que já passou pelo _matches().
   */
  private static _normalize(value: string): string {
    return value.replace(/[./-]/g, '');
  }

  /**
   * _check()
   * Compara o dígito verificador informado com o calculado.
   * Recebe o valor normalizado, com 17 caracteres.
   */
  private static _check(value: string): boolean {
    return NUP17.checksum(value.substring(0, 15)) === value.substring(15, 17);
  }
}
