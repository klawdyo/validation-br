/**
 * isCAEPF()
 * Calcula se um CAEPF é válido
 *
 * @doc
 * CAEPF (Cadastro de Atividade Econômica da Pessoa Física) identifica, perante a
 * Receita Federal, cada atividade econômica exercida por uma pessoa física que não
 * possui CNPJ (produtor rural, segurado especial etc). Uma mesma pessoa pode ter
 * vários CAEPFs, um para cada atividade/estabelecimento.
 *
 * CAEPF deve possuir 14 dígitos no formato 000.000.000/000-00.
 *
 * - Os caracteres 1 a 9 são o número base do CPF do titular (sem os 2 dígitos
 *   verificadores do próprio CPF).
 *
 * - Os caracteres 10 a 12 são o número de ordem: sequencial das diversas
 *   atividades/estabelecimentos do mesmo titular (001 a 999).
 *
 * - Os caracteres 13 e 14 são os dígitos verificadores.
 *
 * 1) Partes do número
 * ------------------------------------------------
 * | Base do CPF (sem DV) | Ordem |  DV  |
 *  4   1   1 . 4   2   2 . 6   0   0 / 0   0   1 - 0   1
 *
 * 2) Cálculo do primeiro DV.
 *
 *  - Soma-se o produto dos algarismos 1 a 12 pelos números 6, 7, 8, 9, 2, 3, 4, 5, 6, 7, 8, 9
 *
 *    4   1   1   4   2   2   6   0   0   0   0   1
 *    x   x   x   x   x   x   x   x   x   x   x   x
 *    6   7   8   9   2   3   4   5   6   7   8   9
 * = 24  +7  +8 +36  +4  +6 +24  +0  +0  +0  +0  +9 = 118
 *
 *  - O somatório encontrado é dividido por 11. O resto da divisão é o DV1.
 *    118 / 11 tem resto 8. DV1 é 8.
 *    Obs.: Caso o resto seja 10, o DV1 será 0.
 *
 * 3) Cálculo do segundo DV.
 *
 *  - Soma-se o produto dos algarismos 1 a 12 (com o DV1 calculado acrescentado
 *    ao final) pelos números 5, 6, 7, 8, 9, 2, 3, 4, 5, 6, 7, 8, 9
 *
 *    4   1   1   4   2   2   6   0   0   0   0   1   8
 *    x   x   x   x   x   x   x   x   x   x   x   x   x
 *    5   6   7   8   9   2   3   4   5   6   7   8   9
 * = 20  +6  +7 +32 +18  +4 +18  +0  +0  +0  +0  +8 +72 = 185
 *
 *  - O somatório encontrado é dividido por 11. O resto da divisão é o DV2.
 *    185 / 11 tem resto 9. DV2 é 9.
 *    Obs.: Caso o resto seja 10, o DV2 será 0.
 *
 * 4) Ajuste final.
 *
 *  - Diferente do CPF/CNPJ, o CAEPF ainda soma 12 ao número formado por DV1 e
 *    DV2 e, caso o resultado passe de 99, subtrai 100.
 *
 *    DV1 e DV2 juntos formam 89. 89 + 12 = 101. Como passou de 99, 101 - 100 = 1.
 *    O DV final, sempre com 2 dígitos, é 01.
 *
 * Fonte:
 * https://www.gov.br/receitafederal/pt-br/assuntos/orientacao-tributaria/cadastros/caepf/legislacao
 * http://ghiorzi.org/DVnew.htm
 *
 * @param {String} value CAEPF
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
import { sumElementsByMultipliers, checkRepeatedSequence } from './_helpers/utils';

export class CAEPF extends Base {
  protected _mask = '000.000.000/000-00';

  // Pesos aplicados aos 12 dígitos (base do CPF + número de ordem), da
  // esquerda para a direita.
  private static readonly dv1Weights = [6, 7, 8, 9, 2, 3, 4, 5, 6, 7, 8, 9];
  private static readonly dv2Weights = [5, 6, 7, 8, 9, 2, 3, 4, 5, 6, 7, 8, 9];

  /**
   * 14 dígitos, com ou sem os pontos, a barra e o hífen da máscara.
   * Ex.: `293.422.600/001-70` ou `29342260000170`
   */
  private static readonly _pattern = /^\d{3}\.?\d{3}\.?\d{3}\/?\d{3}-?\d{2}$/;

  constructor(protected _value: string) {
    super(_value);

    // O formato é conferido antes de qualquer limpeza, com o valor exatamente como chegou
    if (!CAEPF._matches(this._value)) {
      throw new InvalidFormatException();
    }

    this._value = CAEPF._normalize(this._value);

    if (checkRepeatedSequence(this._value)) {
      throw new RepeatedSequenceException();
    }

    if (!CAEPF._check(this._value)) {
      throw new InvalidChecksumException();
    }
  }

  //
  //
  //
  //

  /**
   * Oculta os 3 primeiros dígitos, o sequencial da atividade e os 2 DVs,
   * mantendo os 6 dígitos centrais (derivados do CPF).
   * Ex.: `***.422.600/***-**`
   */
  redact(): string {
    return `***.${this._value.slice(3, 6)}.${this._value.slice(6, 9)}/***-**`;
  }

  /**
   * isValid()
   * Diz se um valor é válido, sem criar uma instância e sem lançar exceção.
   * Faz os mesmos passos do construtor: formato, limpeza e dígito verificador.
   *
   * @example
   * CAEPF.isValid('411.422.600/001-01') // -> true
   * CAEPF.isValid('411.422.600/001-02') // -> false
   */
  static isValid(value: string): boolean {
    return CAEPF._matches(value) && CAEPF._check(CAEPF._normalize(value));
  }

  /**
   * checksum()
   * Calcula o dígito verificador de um número SEM o dígito incluído
   *
   */
  static checksum(value: string): string {
    if (!value) throw new EmptyValueException();
    if (!/^\d{12}$/.test(value)) throw new InvalidFormatException();

    const sum1 = sumElementsByMultipliers(value, CAEPF.dv1Weights);
    const dv1 = sum1 % 11 === 10 ? 0 : sum1 % 11;

    const sum2 = sumElementsByMultipliers(`${value}${dv1}`, CAEPF.dv2Weights);
    const dv2 = sum2 % 11 === 10 ? 0 : sum2 % 11;

    const adjusted = (dv1 * 10 + dv2 + 12) % 100;

    return String(adjusted).padStart(2, '0');
  }

  /**
   *
   *
   */
  static generate(): CAEPF {
    const base = Random.number(12, true);
    return new CAEPF(`${base}${CAEPF.checksum(base)}`);
  }

  /**
   * @deprecated Use generate(). Será removido em uma versão futura.
   */
  static fake(): CAEPF {
    return CAEPF.generate();
  }

  //
  //
  //
  //
  //
  //

  /**
   * _matches()
   * Confere se o valor segue o formato do CAEPF. Não aceita espaços.
   * Usa a string original, por isso deve rodar antes do _normalize().
   */
  private static _matches(value: string): boolean {
    return typeof value === 'string' && CAEPF._pattern.test(value);
  }

  /**
   * _normalize()
   * Remove os pontos, a barra e o hífen.
   * Só deve receber um valor que já passou pelo _matches().
   */
  private static _normalize(value: string): string {
    return value.replace(/[./-]/g, '');
  }

  /**
   * _check()
   * Rejeita sequências repetidas e compara o dígito verificador informado com o calculado.
   * Recebe o valor normalizado, com 14 caracteres.
   */
  private static _check(value: string): boolean {
    return (
      !checkRepeatedSequence(value) &&
      CAEPF.checksum(value.substring(0, 12)) === value.substring(12, 14)
    );
  }
}
