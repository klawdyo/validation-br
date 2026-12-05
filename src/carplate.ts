/**
 * Placas de carro no formato mercosul e placas mais antigas
 * AAA-0000 e AAA-0A00
 * 
 * 
 */


import { Base } from "./base";
import { InvalidFormatException, NoChecksumException } from "./_exceptions/ValidationBRError";
import { Random } from "./_helpers/random";

export class CarPlate extends Base {

  protected _mask: string = '000-0000'

  /**
   * Formato aceito: placa antiga (AAA0000) ou Mercosul (AAA0A00), com ou sem o hífen
   * depois das 3 letras. A flag `i` aceita minúsculas.
   * Ex.: `ABC-1234`, `ABC1D23` ou `abc1d23`
   */
  private static readonly _pattern = /^[A-Z]{3}-?[0-9][A-Z0-9][0-9]{2}$/i;

  constructor(protected _value: string) {
    super(_value)

    // O formato é conferido antes de qualquer limpeza, com o valor exatamente como chegou
    if (!CarPlate._matches(this._value)) throw new InvalidFormatException()

    this._value = CarPlate._normalize(this._value)
  }

  //
  //
  //
  //
  //

  /**
   * Diz se a placa da instância segue o formato.
   * Como o construtor já rejeita uma placa inválida, sempre devolve true numa instância.
   *
   * @deprecated Use CarPlate.isValid(value). Será removido em uma versão futura.
   */
  validate() {
    return CarPlate.isValid(this._value)
  }

  /**
   * isValid()
   * Diz se um valor é uma placa válida, sem criar uma instância e sem lançar exceção.
   * Placa não tem dígito verificador: só o formato é conferido.
   *
   * @example
   * CarPlate.isValid('ABC-1234') // -> true
   * CarPlate.isValid('abc1d23') // -> true
   * CarPlate.isValid(' ABC1234') // -> false
   */
  static isValid(value: string): boolean {
    return CarPlate._matches(value)
  }

  /**
   * Oculta os 2 caracteres centrais da placa, mantendo as 3 letras iniciais e os 2 últimos dígitos.
   * Ex.: `AAA-**34`
   */
  redact(): string {
    return `${this._value.slice(0, 3)}-**${this._value.slice(5, 7)}`;
  }

  //
  //
  // PRIVATE
  //
  //

  /**
   * _matches()
   * Confere se o valor segue o formato da placa. Não aceita espaços.
   * Usa a string original, por isso deve rodar antes do _normalize(): assim
   * `AAA0-000` continua inválido, porque o hífen fora do lugar ainda está lá.
   */
  private static _matches(value: string): boolean {
    return typeof value === 'string' && CarPlate._pattern.test(value);
  }

  /**
   * _normalize()
   * Remove o hífen e converte para maiúsculas.
   * Só deve receber um valor que já passou pelo _matches().
   */
  private static _normalize(value: string): string {
    return value.replace('-', '').toUpperCase();
  }


  // 
  // 
  // STATIC
  // 
  // 
  
  /**
   * checksum()
   * Calcula o dígito verificador de um número SEM o dígito incluído
   *
   */
  static checksum(_value?: string): string {
    throw new NoChecksumException();
  }

  /**
   * generate()
   * Gera uma placa válida aleatória no formato Mercosul (AAA0A00).
   * Só gera no padrão antigo (AAA0000) com `oldPattern: true`; qualquer outro valor
   * gera Mercosul.
   *
   * @example
   * CarPlate.generate() // -> CarPlate { value: 'BRA2E19' }
   * CarPlate.generate({ oldPattern: true }) // -> CarPlate { value: 'ABC1234' }
   */
  static generate(options: Partial<GenerateInput> = {}): CarPlate {
    const oldPattern = options?.oldPattern === true;
    const fifth = oldPattern ? Random.number(1) : Random.alpha();
    const plate = `${Random.alpha(3)}${Random.number(1)}${fifth}${Random.number(2, true)}`;
    return new CarPlate(plate);
  }

  /**
   * @deprecated Use generate(). Será removido em uma versão futura.
   */
  static fake(): CarPlate {
    return CarPlate.generate();
  }
}

type GenerateInput = {
  /** Gera no padrão antigo (AAA0000). Só vale quando for exatamente true */
  oldPattern?: boolean;
};
