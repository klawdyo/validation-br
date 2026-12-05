/**
 * TituloEleitor()
 * Calcula se um título eleitoral é válido
 *
 * @doc
 * Título de eleitor deve possuir 12 dígitos.
 *
 * - Os caracteres 1 a 8 são números sequenciais.
 *
 * - Os caracteres 9 e 10 representam os estados da federação onde o título
 *   foi emitido (01 = SP, 02 = MG, 03 = RJ, 04 = RS, 05 = BA, 06 = PR, 07 = CE, 08 = PE,
 *   09 = SC, 10 = GO,  11 = MA12 = PB, 13 = PA, 14 = ES, 15 = PI, 16 = RN, 17 = AL,
 *   18 = MT, 19 = MS, 20 = DF, 21 = SE, 22 = AM, 23 = RO, 24 = AC, 25 = AP, 26 = RR,
 *   27 = TO, 28 = Exterior(ZZ).
 *
 * - Os caracteres 11 e 12 são dígitos verificadores.
 *
 * 1) Partes do número
 * ------------------------------------------------
 * |       Número Sequencial      |  UF   |   DV  |
 *  1   0   2   3   8   5   0   1   0   6   7   1
 *
 * 2) Cálculo do primeiro DV.
 *
 *  - Soma-se o produto das algarismos 1 a 8 pelos números 2, 3, 4, 5, 6, 7, 8 e 9.
 *
 *   1   0   2   3   8   5   0   1
 *   x   x   x   x   x   x   x   x
 *   2   3   4   5   6   7   8   9
 * = 2 + 0 + 8 +15 +48 +35 + 0 + 9  = 117
 *
 *  - O somatório encontrado é dividido por 11. O DV1 é o resto da divisão. Se o
 *    resto for 10, o DV1 é 0.
 *
 * 2.1) 117 / 11 tem resto igual a 7.
 *
 * 3) Cálculo do segundo DV
 *
 * - Soma-se o produto dos algarismos 9 a 11 (relativos aos 2 dígitos da UF e o novo
 *   DV1 que acabou de ser calculado) e os multiplicam pelos números 7, 8 e 9. Se o
 *   resto for 10, DV2 será 0.
 *   0   6   7
 *   x   x   x
 *   7   8   9
 * = 0 +48 +63 = 111
 *
 * 3.1) 111 / 11 tem resto igual a 1.
 *
 * Fonte: http://clubes.obmep.org.br/blog/a-matematica-nos-documentos-titulo-de-eleitor/
 *
 * @param {String} value Título eleitoral
 * @returns {Boolean}
 */

import ValidationBRError, {
  InvalidChecksumException,
  InvalidFormatException,
  RepeatedSequenceException,
} from './_exceptions/ValidationBRError';
import {
  sumElementsByMultipliers,
  checkRepeatedSequence,
} from './_helpers/utils';

import { Base } from './base';
import { Random } from './_helpers/random';

export class TituloEleitor extends Base {
  protected _mask = '0000.0000.0000';

  /**
   * Formato aceito: 12 dígitos, só números ou em 3 blocos de 4 separados por espaço
   * (como no título impresso) ou por ponto. O separador é o mesmo nos dois lugares.
   * Ex.: `1023 8501 0671`, `1023.8501.0671` ou `102385010671`
   */
  private static readonly _pattern = /^(\d{12}|\d{4} \d{4} \d{4}|\d{4}\.\d{4}\.\d{4})$/;

  constructor(protected _value: string) {
    super(_value);

    // O formato é conferido antes de qualquer limpeza, com o valor exatamente como chegou
    if (!TituloEleitor._matches(this._value)) {
      throw new InvalidFormatException();
    }

    this._value = TituloEleitor._normalize(this._value);

    if (checkRepeatedSequence(this._value)) {
      throw new RepeatedSequenceException();
    }

    // O checksum() lança 'UF inválida' quando o código da UF passa de 28
    if (!TituloEleitor._check(this._value)) {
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
   * Oculta os 8 primeiros dígitos (número sequencial do eleitor),
   * mantendo o bloco final (código da UF + 2 dígitos verificadores).
   * Ex.: `****.****.1660`
   */
  redact(): string {
    return `****.****.${this._value.slice(8, 12)}`;
  }

  /**
   * isValid()
   * Diz se um valor é válido, sem criar uma instância e sem lançar exceção.
   * Faz os mesmos passos do construtor: formato, limpeza e dígito verificador.
   *
   * @example
   * TituloEleitor.isValid('8365 7137 1619') // -> true
   * TituloEleitor.isValid('8365-7137-1619') // -> false
   */
  static isValid(value: string): boolean {
    // O checksum() lança erro quando o código da UF passa de 28
    try {
      return TituloEleitor._matches(value) && TituloEleitor._check(TituloEleitor._normalize(value));
    } catch {
      return false;
    }
  }

  /**
   * generate()
   * Gera um número válido
   *
   * @returns {String}
   */
  static generate(): TituloEleitor {
    const num = Random.number(8, true);
    const uf = Random.between(1, 28).toString().padStart(2, '0')
    return new TituloEleitor(`${num}${uf}${TituloEleitor.checksum(num + uf)}`);
  }

  /**
   * @deprecated Use generate(). Será removido em uma versão futura.
   */
  static fake(): TituloEleitor {
    return TituloEleitor.generate();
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

    if (value.substring(8, 10) > '28') throw new ValidationBRError('UF inválida');

    const sum1 = sumElementsByMultipliers(
      value.substring(0, 8),
      [2, 3, 4, 5, 6, 7, 8, 9]
    );
    const dv1 = sum1 % 11 >= 10 ? 0 : sum1 % 11;

    const sum2 = sumElementsByMultipliers(
      value.substring(8, 10) + dv1,
      [7, 8, 9]
    );
    const dv2 = sum2 % 11 >= 10 ? 0 : sum2 % 11;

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
   * Confere se o valor segue o formato do título de eleitor. Não aceita hífen nem barra.
   * Usa a string original, por isso deve rodar antes do _normalize().
   */
  private static _matches(value: string): boolean {
    return typeof value === 'string' && TituloEleitor._pattern.test(value);
  }

  /**
   * _normalize()
   * Remove os espaços e os pontos.
   * Só deve receber um valor que já passou pelo _matches().
   */
  private static _normalize(value: string): string {
    return value.replace(/[ .]/g, '');
  }

  /**
   * _check()
   * Rejeita sequências repetidas e compara os dígitos verificadores.
   * Recebe o título normalizado, com 12 dígitos.
   * Lança 'UF inválida' se o código da UF (9º e 10º dígitos) passar de 28.
   */
  private static _check(value: string): boolean {
    return (
      !checkRepeatedSequence(value) &&
      TituloEleitor.checksum(value.substring(0, 10)) === value.substring(10, 12)
    );
  }
}
