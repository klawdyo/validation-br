/**
 * isCIB()
 * Calcula se um código CIB (Cadastro Imobiliário Brasileiro) é válido
 *
 * @doc
 * O CIB é o cadastro de imóveis que integra o SINTER (Sistema Nacional de Gestão de
 * Informações Territoriais). Cada imóvel recebe um código de identificação único em
 * todo o país, chamado de código CIB (Decreto nº 11.208/2022, art. 4º).
 *
 * - O código possui 7 caracteres alfanuméricos seguidos de 1 dígito verificador (DV),
 *   no formato AAAAAAA-D
 *
 * - Os caracteres usam a base 32 de Douglas Crockford: os números de 0 a 9 e as letras
 *   de A a Z, exceto I, L, O e U. Maiúsculas e minúsculas são aceitas
 *
 * - O hífen é opcional. Ele só separa a base do dígito verificador
 *
 * - I, L, O e U não existem no alfabeto do CIB e nenhum código é emitido com elas, por
 *   isso um código com essas letras é inválido. O manual da DOI (Receita Federal) diz
 *   que, na leitura, I e L valem 1 e O vale 0: é a conversão de cadastros antigos
 *   digitados à mão, que deve ser feita antes de validar
 *
 * - Os códigos antigos do NIRF, que só têm números, valem como CIB. Por isso o DV é
 *   calculado de duas formas, conforme a base tenha apenas números ou também letras
 *
 * 1) Partes do código
 *  A 3 N 8 Z 4 F - Y
 *  |___________|   |
 *      Base        DV
 *
 * 2) Cálculo do DV quando a base tem apenas números (módulo 11, o mesmo do NIRF)
 *
 *  - Soma-se o produto de cada número pelos fatores 8, 7, 6, 5, 4, 3, 2
 *
 *    9   9   9   9   9   9   9
 *    x   x   x   x   x   x   x
 *    8   7   6   5   4   3   2
 * = 72 +63 +54 +45 +36 +27 +18 = 315
 *
 *  - O somatório é dividido por 11 e o resultado é subtraído de 11
 *    315 / 11 tem resto 7. 11 - 7 = 4. O DV é 4.
 *    Obs.: Caso o resto seja 0 ou 1, o DV é 0.
 *
 * 3) Cálculo do DV quando a base tem letras (módulo 31)
 *
 *  - Cada caractere vale a sua posição na base 32 de Crockford
 *    0 a 9 = 0 a 9       A = 10    B = 11    C = 12    D = 13    E = 14    F = 15
 *    G = 16    H = 17    J = 18    K = 19    M = 20    N = 21    P = 22    Q = 23
 *    R = 24    S = 25    T = 26    V = 27    W = 28    X = 29    Y = 30    Z = 31
 *
 *  - Soma-se o produto de cada valor pelos fatores 4, 3, 9, 5, 7, 1, 8
 *
 *    A   3   N   8   Z   4   F
 *   10   3  21   8  31   4  15
 *    x   x   x   x   x   x   x
 *    4   3   9   5   7   1   8
 * = 40  +9 +189 +40 +217 +4 +120 = 619
 *
 *  - O somatório é dividido por 31 e o resto é o valor do caractere do DV
 *    619 / 31 tem resto 30. O valor 30 é o caractere Y. O DV é Y.
 *    Obs.: O resto máximo é 30, então o DV nunca é Z.
 *
 * Fonte: Manual da DOI (Receita Federal), seção 4, págs. 35 e 36
 * https://www.gov.br/receitafederal/pt-br/centrais-de-conteudo/publicacoes/manuais/doi/doi-importacao.pdf
 *
 * Decreto nº 11.208/2022, art. 4º
 * https://www.planalto.gov.br/ccivil_03/_ato2019-2022/2022/decreto/d11208.htm
 *
 * @param {String} value Código CIB, com ou sem hífen
 * @returns {Boolean}
 */

import {
  EmptyValueException,
  InvalidChecksumException,
  InvalidFormatException,
} from './_exceptions/ValidationBRError';
import { Crockford } from './_helpers/crockford';
import { Random } from './_helpers/random';
import { Base } from './base';
import { sumElementsByMultipliers, sumToDV } from './_helpers/utils';

export class CIB extends Base {
  protected _mask = '0000000-0';

  /**
   * Formato aceito: 7 caracteres, hífen opcional e o dígito verificador.
   * Os caracteres são os da base 32 de Crockford, sem I, L, O e U.
   * A flag `i` aceita minúsculas. 
   */
  private static readonly _pattern =
    /^[0-9A-HJKMNP-TV-Z]{7}-?[0-9A-HJKMNP-TV-Z]$/i;

  /**
   * Formato da base, sem o dígito verificador. É o que o checksum() recebe.
   */
  private static readonly _basePattern = /^[0-9A-HJKMNP-TV-Z]{7}$/i;

  constructor(protected _value: string) {
    super(_value);

    // O formato é conferido antes de qualquer limpeza, com o valor exatamente como chegou
    if (!CIB._matches(this._value)) {
      throw new InvalidFormatException();
    }

    this._value = CIB._normalize(this._value);

    if (!CIB._check(this._value)) {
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
   * Oculta os 3 caracteres centrais da base e o dígito verificador,
   * mantendo os 2 primeiros e os 2 últimos caracteres da base.
   * Ex.: `A3***4F-*`
   */
  redact(): string {
    return `${this._value.slice(0, 2)}***${this._value.slice(5, 7)}-*`;
  }

  //
  //
  //
  //
  //
  //

  /**
   * isValid()
   * Diz se um código é válido, sem criar uma instância e sem lançar exceção.
   * Faz os mesmos 3 passos do construtor: formato, limpeza e dígito verificador.
   *
   * @example
   * CIB.isValid('A3N8Z4F-Y') // -> true
   * CIB.isValid('A3N8Z4F-X') // -> false
   * CIB.isValid(' A3N8Z4F-Y') // -> false
   */
  static isValid(value: string): boolean {
    return CIB._matches(value) && CIB._check(CIB._normalize(value));
  }

  /**
   * checksum()
   * Calcula o dígito verificador de um número SEM o dígito incluído.
   * Se a base tem apenas números usa o módulo 11, senão usa o módulo 31.
   *
   * @example
   * CIB.checksum('9999999') // -> '4'
   * CIB.checksum('A3N8Z4F') // -> 'Y'
   */
  static checksum(value: string): string {
    if (!value) throw new EmptyValueException();
    if (!CIB._basePattern.test(value)) throw new InvalidFormatException();

    const base = value.toUpperCase();

    if (/^\d{7}$/.test(base)) return CIB._checksumNumeric(base);

    return CIB._checksumCrockford(base);
  }

  /**
   * generate()
   * Cria uma instância com um código válido aleatório.
   * Por padrão gera apenas números, que é o que existe hoje (antigos NIRF).
   * Use `alphanumeric: true` para gerar uma base com letras.
   *
   * @example
   * CIB.generate() // -> CIB { value: '47281936' }
   * CIB.generate({ alphanumeric: true }) // -> CIB { value: 'A3N8Z4FY' }
   */
  static generate(options: Partial<GenerateInput> = {}): CIB {
    const base = options?.alphanumeric
      ? // Sorteia 7 caracteres do alfabeto de Crockford
      Random.fromArray(Crockford.getAlphabet({ returnArray: true }), 7).join('')
      : Random.number(7, true);

    return new CIB(`${base}${CIB.checksum(base)}`);
  }

  /**
   * @deprecated Use generate(). Será removido em uma versão futura.
   */
  static fake(options: Partial<GenerateInput> = {}): CIB {
    return CIB.generate(options);
  }

  //
  //
  //
  //
  //
  //

  /**
   * _matches()
   * Confere se o valor segue o formato do CIB: 7 caracteres do alfabeto,
   * hífen opcional e o dígito verificador. Não aceita espaços nem pontos.
   * Usa a string original, por isso deve rodar antes do normalize().
   *
   * Só aceita texto. O test() converte qualquer valor para texto, então um número
   * como 12345678 passaria no formato e depois quebraria no normalize().
   */
  private static _matches(value: string): boolean {
    return typeof value === 'string' && CIB._pattern.test(value);
  }

  /**
   * _normalize()
   * Remove o hífen e converte para maiúsculas.
   * Só deve receber um valor que já passou pelo matches().
   */
  private static _normalize(value: string): string {
    return value.replace('-', '').toUpperCase();
  }

  /**
   * _check()
   * Compara o dígito verificador informado com o calculado.
   * Recebe o código normalizado, com 8 caracteres.
   */
  private static _check(value: string): boolean {
    return CIB.checksum(value.substring(0, 7)) === value.substring(7, 8);
  }

  /**
   * _checksumNumeric()
   * DV de uma base só com números: módulo 11, fatores 8 a 2.
   * Caso o resto seja 0 ou 1, o DV é 0 (regra do sumToDV).
   */
  private static _checksumNumeric(base: string): string {
    const sum = sumElementsByMultipliers(base, [8, 7, 6, 5, 4, 3, 2]);

    return String(sumToDV(sum));
  }

  /**
   * _checksumCrockford()
   * DV de uma base com letras: módulo 31, fatores 4, 3, 9, 5, 7, 1, 8.
   * O resto vira o caractere de mesmo valor na base 32 de Crockford.
   */
  private static _checksumCrockford(base: string): string {
    const factors = [4, 3, 9, 5, 7, 1, 8];

    const sum = [...base].reduce(
      (accu: number, character: string, index: number) =>
        accu + Crockford.charToInt(character) * factors[index],
      0
    );

    return Crockford.intToChar(sum % 31);
  }
}

type GenerateInput = {
  alphanumeric?: boolean;
};
