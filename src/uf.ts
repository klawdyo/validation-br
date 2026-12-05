import ValidationBRError, { InvalidFormatException } from './_exceptions/ValidationBRError';
import { Random } from './_helpers/random';
import { Base } from './base';

export class UF extends Base {
  _mask = null;

  /**
   *
   */
  private static _values: UFItem[] = [
    { name: 'Acre', short: 'AC' },
    { name: 'Alagoas', short: 'AL' },
    { name: 'Amapá', short: 'AP' },
    { name: 'Amazonas', short: 'AM' },
    { name: 'Bahia', short: 'BA' },
    { name: 'Ceará', short: 'CE' },
    { name: 'Distrito Federal', short: 'DF' },
    { name: 'Espírito Santo', short: 'ES' },
    { name: 'Goiás', short: 'GO' },
    { name: 'Maranhão', short: 'MA' },
    { name: 'Mato Grosso', short: 'MT' },
    { name: 'Mato Grosso do Sul', short: 'MS' },
    { name: 'Minas Gerais', short: 'MG' },
    { name: 'Pará', short: 'PA' },
    { name: 'Paraíba', short: 'PB' },
    { name: 'Paraná', short: 'PR' },
    { name: 'Pernambuco', short: 'PE' },
    { name: 'Piauí', short: 'PI' },
    { name: 'Rio de Janeiro', short: 'RJ' },
    { name: 'Rio Grande do Norte', short: 'RN' },
    { name: 'Rio Grande do Sul', short: 'RS' },
    { name: 'Rondônia', short: 'RO' },
    { name: 'Roraima', short: 'RR' },
    { name: 'Santa Catarina', short: 'SC' },
    { name: 'São Paulo', short: 'SP' },
    { name: 'Sergipe', short: 'SE' },
    { name: 'Tocantins', short: 'TO' },
  ];

  protected _value: string;
  protected _ufItem: UFItem;

  constructor(uf: string);
  constructor(ufItem: UFItem);
  constructor(data: string | UFItem) {
    const isString = typeof data === 'string';
    const short = isString ? data : data?.short;
    super(short);

    // O formato é conferido antes de qualquer limpeza, com o valor exatamente como chegou
    if (!UF._matches(short)) {
      throw new InvalidFormatException();
    }

    this._value = UF._normalize(short);

    // Com texto, a sigla precisa existir na lista (find() lança NotFoundUFException)
    this._ufItem = isString ? UF.find(this._value) : (data as UFItem);
  }

  //
  //
  //
  //

  /**
   * Sigla
   */
  get short() {
    return this._value;
  }

  /**
   * Nome do estado
   */
  get name(): string {
    return this._ufItem.name;
  }

  //
  //
  //
  //

  /**
   * Devolve a sigla
   */
  toString() {
    return this._value;
  }

  /**
   * Devolve o nome
   */
  getName(): string {
    return this.name;
  }

  /**
   * Oculta integralmente a sigla de 2 caracteres da UF.
   * Ex.: `**`
   */
  redact(): string {
    return '**';
  }

  /**
   * isValid()
   * Diz se um valor é a sigla de uma UF, sem criar uma instância e sem lançar exceção.
   *
   * @example
   * UF.isValid('RN') // -> true
   * UF.isValid('rn') // -> true
   * UF.isValid('XX') // -> false
   * UF.isValid(' RN') // -> false
   */
  static isValid(value: string): boolean {
    if (!UF._matches(value)) return false;

    const short = UF._normalize(value);
    return UF._values.some((uf) => uf.short === short);
  }

  //
  //
  //
  //
  //

  /**
   * 
   * 
   */
  /**
   * Formato aceito: 2 letras. A flag `i` aceita minúsculas. Não aceita espaços.
   */
  private static readonly _pattern = /^[a-z]{2}$/i;

  /**
   * _matches()
   * Confere se o valor tem 2 letras. Usa a string original, por isso deve rodar antes do _normalize().
   */
  private static _matches(value: string): boolean {
    return typeof value === 'string' && UF._pattern.test(value);
  }

  /**
   * _normalize()
   * Converte para maiúsculas. Só deve receber um valor que já passou pelo _matches().
   */
  private static _normalize(value: string): string {
    return value.toUpperCase();
  }

  /**
   * 
   * 
   */

  //
  //
  // STATIC
  //
  //

  static get AC(): UF {
    return new UF('AC');
  }

  static get AL(): UF {
    return new UF('AL');
  }

  static get AP(): UF {
    return new UF('AP');
  }

  static get AM(): UF {
    return new UF('AM');
  }

  static get BA(): UF {
    return new UF('BA');
  }

  static get CE(): UF {
    return new UF('CE');
  }

  static get DF(): UF {
    return new UF('DF');
  }

  static get ES(): UF {
    return new UF('ES');
  }

  static get GO(): UF {
    return new UF('GO');
  }

  static get MA(): UF {
    return new UF('MA');
  }

  static get MT(): UF {
    return new UF('MT');
  }

  static get MS(): UF {
    return new UF('MS');
  }

  static get MG(): UF {
    return new UF('MG');
  }

  static get PA(): UF {
    return new UF('PA');
  }

  static get PB(): UF {
    return new UF('PB');
  }

  static get PR(): UF {
    return new UF('PR');
  }

  static get PE(): UF {
    return new UF('PE');
  }

  static get PI(): UF {
    return new UF('PI');
  }

  static get RJ(): UF {
    return new UF('RJ');
  }

  static get RN(): UF {
    return new UF('RN');
  }

  static get RS(): UF {
    return new UF('RS');
  }

  static get RO(): UF {
    return new UF('RO');
  }

  static get RR(): UF {
    return new UF('RR');
  }

  static get SC(): UF {
    return new UF('SC');
  }

  static get SP(): UF {
    return new UF('SP');
  }

  static get SE(): UF {
    return new UF('SE');
  }

  static get TO(): UF {
    return new UF('TO');
  }

  /**
   * 
   * Localiza um ufitem pela sigla
   * 
   */
  static find(short: string): UFItem {
    const found = UF._values.find((uf) => uf.short === short);

    if (found) return found;

    throw new NotFoundUFException();
  }

  /**
   *
   */
  static getList(): UFItem[] {
    return UF._values;
  }

  /**
   * 
   * 
   */
  static getRandom(): UF {
    const random = Random.fromArray<UFItem>(UF._values);
    return new UF(random);
  }

  /**
   * generate()
   * Gera uma UF aleatória. É o mesmo que getRandom(), com o nome usado nas outras classes.
   */
  static generate(): UF {
    return UF.getRandom();
  }
}

export class NotFoundUFException extends ValidationBRError {
  constructor() {
    super('UF não localizada');
  }
}

interface UFItem {
  name: string;
  short: string;
}
