/**
 * Valida telefone brasileiro.
 *
 *
 * @example
 *
 * // Com classes
 *
 * new Phone('+55 (84) 9 9966-2587').validate()
 * // -> true
 *
 * new Phone('84 9 9966 2587').validate()
 * // -> true
 *
 * new Phone('8440043214').validate()
 * // -> true
 *
 * new Phone('(21) 2345-6789').validate()
 * // -> true (fixos iniciam de 2 a 6)
 *
 * new Phone('(11) 7555-1234').validate()
 * // -> throws error (fixo iniciado em 7 é reserva técnica)
 *
 * new Phone('(23) 4004-3214').validate()
 * // -> throws error (DDD 23 não existe)
 *
 * new Phone('(13) 6 6321-875').validate()
 * // -> throws error
 *
 * new Phone('(79) 3333698').validate()
 * // -> throws error
 *
 * Phone.fake()
 * // -> 84987654321
 *
 * new Phone('(84) 555 178').mask()
 * //
 *
 * // Métodos estáticos
 * validate('84999963214')
 * validate('84999963214')
 * mask('84999963214')
 * fake()
 */

import ValidationBRError, {
  InvalidFormatException,
  NoChecksumException,
} from './_exceptions/ValidationBRError';
import { Random } from './_helpers/random';
import { Base } from './base';

type FakeSettings = {
  isMobile: boolean;
  isLandline: boolean;
  ddd: string;
};

type MaskSettings = {
  withCountry: boolean;
};

export class Phone extends Base {
  protected _mask = null;

  /**
   * Formato do número depois de limpo (sem parênteses, hífens e espaços):
   * `+55` opcional, DDD com 2 dígitos e o número.
   * Fixos (STFC/SCM): 8 dígitos iniciados em 2 a 6 — Resolução Anatel nº 749/2022, art. 11, I, "a".
   * Celulares (SMP): 9 dígitos iniciados em 9.
   */
  private static readonly _pattern =
    /^(?<ddi>\+55)?(?<ddd>\d{2})(?<phone>9\d{8}|[2-6]\d{7})$/;
  private static _ddds: string[] = [
    '11', '12', '13', '14', '15', '16', '17', '18', '19', '21',
    '22', '24', '27', '28', '31', '32', '33', '34', '35', '37',
    '38', '41', '42', '43', '44', '45', '46', '47', '48', '49',
    '51', '53', '54', '55', '61', '62', '63', '64', '65', '66',
    '67', '68', '69', '71', '73', '74', '75', '77', '79', '81',
    '82', '83', '84', '85', '86', '87', '88', '89', '91', '92',
    '93', '94', '95', '96', '97', '98', '99',
  ];

  private _ddd: string = '';
  private _phone: string = '';
  private _ddi: string = '';
  private _isMobile: boolean = false;

  constructor(protected _value: string) {
    super(_value);

    // Telefone não tem formato padrão: o _matches() limpa os separadores e confere o que sobra
    if (!Phone._matches(this._value)) {
      throw new InvalidFormatException();
    }

    this._value = Phone._normalize(this._value);
    this.parse();

    if (!Phone._check(this._value)) {
      throw new DDDNotFoundException();
    }
  }

  get ddi(): string {
    return this._ddi;
  }

  get ddd(): string {
    return this._ddd;
  }

  get phone(): string {
    return this._phone;
  }

  get isMobile(): boolean {
    return this._isMobile;
  }

  /**
   *
   * Separa o número normalizado (`+55DDNNNNNNNNN`) em ddi, ddd e número
   *
   */
  protected parse() {
    const groups = Phone._pattern.exec(this._value)!.groups!;

    this._ddi = groups.ddi;
    this._ddd = groups.ddd;
    this._phone = groups.phone;
    this._isMobile = groups.phone.length === 9;
  }

  /**
   * Devolve com máscara
   *
   */
  mask(config?: Partial<MaskSettings>): string {
    return `${config?.withCountry ? '+55 ' : ''}${this._ddd} ${this._phone}`;
  }

  /**
   * Oculta 6 dígitos do telefone, mantendo DDI, DDD, dígito `9` (em celulares)
   * e os 2 últimos dígitos.
   * Ex.: `+55 84 9****-**56` (celular) / `+55 84 ****-**54` (fixo)
   */
  redact(): string {
    const prefix = this._isMobile ? `${this._phone[0]}****` : '****';
    return `${this._ddi} ${this._ddd} ${prefix}-**${this._phone.slice(-2)}`;
  }

  /**
   * isValid()
   * Diz se um valor é válido, sem criar uma instância e sem lançar exceção.
   * Faz os mesmos passos do construtor: formato, limpeza e dígito verificador.
   *
   * @example
   * Phone.isValid('(84) 99987-3456') // -> true
   * Phone.isValid('84.99987.3456') // -> false
   * Phone.isValid('(20) 99987-3456') // -> false (DDD não existe)
   */
  static isValid(value: string): boolean {
    return Phone._matches(value) && Phone._check(Phone._normalize(value));
  }

  /**
   * Devolve o checksum
   *
   */
  static checksum(): string | null {
    throw new NoChecksumException();
  }

  /**
   *
   * Gera um número fake
   *
   */
  static generate(config?: Partial<FakeSettings>): Phone {
    // Se definir um DDD pro fake, ele precisa existir
    const inputInvalidDDD = config?.ddd && !Phone._ddds.includes(config?.ddd);
    if (inputInvalidDDD) throw new DDDNotFoundException();

    // Se o DDD não estiver preenchido, escolha um da lista
    const ddd = config?.ddd ?? Random.fromArray(Phone._ddds);

    // Prefixos
    const mobilePrefixes = ['99', '98', '97'];
    const landLinePrefixes = ['2', '3', '4', '5', '6'];

    // Se não informar se quer mobile ou fixo, gere o tipo
    let firstPart;
    if (config?.isMobile) firstPart = Random.fromArray(mobilePrefixes);
    else if (config?.isLandline) firstPart = Random.fromArray(landLinePrefixes);
    else firstPart = Random.fromArray([...mobilePrefixes, ...landLinePrefixes]);

    // Pega o restante do número aleatoriamente
    const number = Random.number(7, true);
    const phone = `+55${ddd}${firstPart}${number}`;

    return new Phone(phone);
  }

  /**
   * @deprecated Use generate(). Será removido em uma versão futura.
   */
  static fake(config?: Partial<FakeSettings>): Phone {
    return Phone.generate(config);
  }

  //
  //
  //
  //
  //
  //

  /**
   * _clean()
   * Remove parênteses, hífens e espaços em qualquer posição do número.
   * Não remove letras, pontos ou outros caracteres: eles fazem o número ser rejeitado.
   */
  private static _clean(value: string): string {
    return value.replace(/[() -]/g, '');
  }

  /**
   * _matches()
   * Telefone não segue um formato fixo (cada pessoa escreve de um jeito), então os
   * separadores são removidos antes de conferir o número.
   * Espaço antes ou depois do número não é aceito, como nos outros documentos.
   */
  private static _matches(value: string): boolean {
    return (
      typeof value === 'string' &&
      !/^\s|\s$/.test(value) &&
      Phone._pattern.test(Phone._clean(value))
    );
  }

  /**
   * _normalize()
   * Remove os separadores e acrescenta o `+55` quando ele não foi informado.
   * Ex.: `(84) 99999-9999` -> `+5584999999999`
   * Só deve receber um valor que já passou pelo _matches().
   */
  private static _normalize(value: string): string {
    const cleaned = Phone._clean(value);

    return cleaned.startsWith('+55') ? cleaned : `+55${cleaned}`;
  }

  /**
   * _check()
   * Confere se o DDD existe. Recebe o número normalizado (`+55DDNNNNNNNNN`).
   */
  private static _check(value: string): boolean {
    return Phone._ddds.includes(value.substring(3, 5));
  }
}

export class DDDNotFoundException extends ValidationBRError {
  constructor() {
    super('DDD não encontrado');
  }
}
