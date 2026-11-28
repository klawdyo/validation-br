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

  constructor(protected _value: string) {
    super(_value)
    this.normalize()
    if (!this.validate()) throw new InvalidFormatException()
    this._unmask()
  }

  // 
  // 
  // 
  // 
  // 

  validate() {
    return /^[A-Z]{3}-?[0-9][A-Z0-9][0-9]{2}$/i.test(this._value)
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
  // PROTECTED
  // 
  // 

  /**
   * Padroniza o valor, sem modificar a ponto de permitir que a validação aceite um valor inválido
   * Ex.: AAA0-000 é inválido. Normalize() não pode modificar isso.
   */
  protected normalize(): void {
    this._value = this._value.toLocaleUpperCase().trim()//.replace(/[-]+/g, '')
  }

  /**
   * Remove a máscara após a normalização e a validação, para evitar que o valor
   * AAAA-000 seja validado. Ele seria validado quando o traço fosse removido, então
   * o _unmask é chamado apenas após a validação.
   */
  private _unmask(): void {
    this._value = this._value.replace(/[-]+/g, '');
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

  static fake(): CarPlate {
    const fake = `${Random.alpha(3)}${Random.number(1)}${Random.alpha()}${Random.number(2, true)}`;
    return new CarPlate(fake)
  }
}
