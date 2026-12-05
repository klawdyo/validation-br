/**
 * Crockford
 * Base 32 de Douglas Crockford, o alfabeto usado pelo CIB (Cadastro Imobiliário Brasileiro)
 *
 * @doc
 * O alfabeto tem 32 caracteres: os números de 0 a 9 e as letras de A a Z, menos I, L, O e U.
 * I, L e O ficam de fora porque se confundem com 1 e 0, e o U fica de fora para evitar
 * palavras obscenas acidentais.
 *
 * Na leitura de um código digitado à mão, a especificação manda tratar I e L como 1 e O
 * como 0, e ignorar os hífens. É isso que `normalize()` faz. Use antes de validar um código
 * vindo de cadastros antigos:
 *
 * @example
 * import { Crockford } from 'validation-br';
 * import { CIB } from 'validation-br/cib';
 *
 * Crockford.normalize('41dnr4i-j'); // -> '41DNR41J'
 * CIB.isValid(Crockford.normalize('41dnr4i-j')); // -> true
 *
 * @see https://www.crockford.com/base32.html
 */
export class Crockford {
  // Alfabeto Base 32 de Douglas Crockford (32 caracteres)
  private static readonly ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';

  /**
   * Converte um texto digitado para o alfabeto de Crockford:
   * 1. Remove hífens, pontos e espaços
   * 2. Converte para maiúsculas
   * 3. Troca I e L por 1
   * 4. Troca O por 0
   * 5. Lança erro se houver U, que não pertence ao alfabeto
   */
  public static normalize(value: string): string {
    if (!value) return '';

    let normalized = value
      .toUpperCase()
      .replace(/[-.\s]/g, ''); // Remove hífens, pontos e espaços

    // Letras que se confundem com números
    normalized = normalized.replace(/[IL]/g, '1');
    normalized = normalized.replace(/O/g, '0');

    if (normalized.includes('U')) {
      throw new Error("O caractere 'U' não pertence ao alfabeto Base 32 de Crockford.");
    }

    return normalized;
  }

  /**
   * Converte um caractere para o seu valor decimal (0 a 31)
   */
  public static charToInt(char: string): number {
    // Normaliza o caractere para que as trocas (como 'i' -> '1') ocorram
    const cleanChar = this.normalize(char);

    if (cleanChar.length !== 1) {
      throw new Error('Deve ser fornecido apenas um caractere.');
    }

    const index = this.ALPHABET.indexOf(cleanChar);

    if (index === -1) {
      throw new Error(`Caractere '${char}' não pertence ao alfabeto Crockford Base32.`);
    }

    return index;
  }

  /**
   * Converte um valor numérico (0 a 31) para o caractere correspondente
   */
  public static intToChar(value: number): string {
    if (value < 0 || value > 31) {
      throw new Error('O valor deve estar entre 0 e 31 para conversão em Base32.');
    }

    return this.ALPHABET[value];
  }

  /**
   * Retorna o alfabeto utilizado
   */
  public static getAlphabet(): string;
  public static getAlphabet(options: { returnArray: false }): string;
  public static getAlphabet(options: { returnArray: true }): string[];
  public static getAlphabet(options?: GetAlphabetOptions): string | string[] {
    const { returnArray = false } = options || {};

    if (returnArray) {
      return this.ALPHABET.split('');
    }

    return this.ALPHABET;
  }
}

interface GetAlphabetOptions {
  returnArray?: boolean;
}
