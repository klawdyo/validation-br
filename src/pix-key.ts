import { InvalidFormatException } from './_exceptions/ValidationBRError';
import { Random } from './_helpers/random';
import { Base } from './base';
import { CNPJ } from './cnpj';
import { CPF } from './cpf';
import { Email } from './email';
import { Phone } from './phone';
import { UUID } from './uuid';

export enum PixKeys {
  email = 'email',
  cpf = 'cpf',
  cnpj = 'cnpj',
  evp = 'evp',
  phone = 'phone',
}

export type PixTypeFn = CPF | CNPJ | UUID | Email | Phone;

/**
 *
 * Valida se é uma chave pix
 *
 */
export class PixKey extends Base {
  protected _mask = null;
  private _type?: PixKeys;
  private _instance?: PixTypeFn;

  /**
   * Tabela de referência entre tipos e a função
   */
  static types = [
    { type: PixKeys.cpf, fn: CPF },
    { type: PixKeys.cnpj, fn: CNPJ },
    { type: PixKeys.evp, fn: UUID },
    { type: PixKeys.email, fn: Email },
    { type: PixKeys.phone, fn: Phone },
  ];


  constructor(value: string | PixTypeFn) {
    super(typeof value == 'string' ? value : value?.value);

    if (typeof value == 'string') {
      // Sem trim(): cada tipo de chave confere o próprio formato, e espaço nas pontas é rejeitado
      if (!this.validate()) {
        throw new InvalidFormatException();
      }
    } else if (PixKey.types.some(({ fn }) => value instanceof fn)) {
      this._instance = value;
      this._type = this.getTypeFromInstance();
    } else {
      throw new InvalidFormatException();
    }
  }

  get type() {
    return this._type;
  }

  get fn(): PixTypeFn {
    return this._instance!;
  }

  get value(): string {
    if (this._type == PixKeys.evp) return this._instance!.mask();
    return this._instance!.value;
  }

  /**
   * Delega a ocultação para a classe correspondente ao tipo identificado da chave Pix
   * (`CPF`, `CNPJ`, `Email`, `Phone` ou `UUID`).
   */
  redact(): string {
    return this._instance!.redact();
  }

  /**
   * isValid()
   * Diz se um valor é uma chave Pix válida (CPF, CNPJ, chave aleatória, e-mail ou telefone),
   * sem criar uma instância e sem lançar exceção.
   *
   * @example
   * PixKey.isValid('123.456.789-09') // -> true
   * PixKey.isValid('fulano@exemplo.com') // -> true
   * PixKey.isValid(' fulano@exemplo.com') // -> false
   */
  static isValid(value: string): boolean {
    return PixKey.types.some(({ fn }) => fn.isValid(value));
  }

  mask(): string {
    return this._instance!.mask();
  }

  //
  //
  // STATIC
  //
  //

  /**
   * Gera uma chave válida aleatória
   */
  static generate(options: PixKeyOptions = {}): PixKey {

    const fn = options.type
      ? PixKey.types.find(({ type }) => type == options.type)!.fn
      : Random.fromArray([CNPJ, CPF, Phone, Email, UUID])

    return new PixKey(fn.generate())

    // let fn;

    // switch (options.type) {
    //   case PixKeys.cnpj: fn = CNPJ;
    //   case PixKeys.cpf: fn = CPF;
    //   case PixKeys.phone: fn = Phone;
    //   case PixKeys.email: fn = Email;
    //   case PixKeys.evp: fn = UUID;
    //   default:
    //     fn = Random.fromArray([CNPJ, CPF, Phone, Email, UUID])
    // }

    // return new PixKey(fn.generate().toString());
  }

  /**
   * @deprecated Use generate(). Será removido em uma versão futura.
   */
  static fake(options: PixKeyOptions = {}): PixKey {
    return PixKey.generate(options);
  }



  //
  //
  // PROTECTED
  //
  //

  /**
   * Procura o tipo da chave e diz se algum deles aceitou o valor.
   */
  protected validate(): boolean {
    this.getFnFromValue();
    return this._instance?.value ? true : false;
  }



  /**
   * Define a função, tipo e instância a partir do valor.
   * 
   */
  protected getFnFromValue(): void {
    PixKey.types.some(({ type, fn }) => {
      try {
        // Tenta instanciar
        this._instance = new fn(this._value);
        this._type = type;
        return true;
      } catch (error) {
        return false;
      }
    });
  }

  /**
   * Acha o tipo PixKey a partir da instância
   */
  protected getTypeFromInstance(): PixKeys {
    const found = PixKey.types.find(({ type, fn }) => {
      return this._instance instanceof fn;
    });

    return found!.type;
  }

  /**
   * Acha o tipo PixKey a partir da instância
   */
  // getInstanceFromType(pixType: PixKeys, value: string): PixTypeFn {
  //   const found = PixKey.types.find(({ type, fn }) => {
  //     return type == pixType;
  //   });

  //   return new found!.fn(value);
  // }
}

export interface PixKeyOptions {
  type?: PixKeys;
}