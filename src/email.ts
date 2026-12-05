import { InvalidFormatException } from './_exceptions/ValidationBRError';
import { Random } from './_helpers/random';
import { Base } from './base';

export class Email extends Base {
  protected _mask = null;
  private _local = '';
  private _domain = '';

  constructor(protected _value: string) {
    super(_value);

    // O formato é conferido antes de qualquer limpeza, com o valor exatamente como chegou
    if (!Email._matches(this._value)) {
      throw new InvalidFormatException();
    }

    this._value = Email._normalize(this._value);

    const atIndex = this._value.indexOf('@');
    this._local = this._value.slice(0, atIndex);
    this._domain = this._value.slice(atIndex + 1);
  }

  get local(): string {
    return this._local;
  }

  get domain(): string {
    return this._domain;
  }

  /**
   * _matches()
   * Confere o e-mail com as regras da isEmail(). Não aceita espaços, nem nas pontas.
   * Usa a string original, por isso deve rodar antes do _normalize().
   */
  private static _matches(value: string): boolean {
    return isEmail(value);
  }

  /**
   * _normalize()
   * Converte para minúsculas. Só deve receber um valor que já passou pelo _matches().
   */
  private static _normalize(value: string): string {
    return value.toLowerCase();
  }

  /**
   * Oculta parte do usuário (parte local) mantendo o domínio visível.
   * Para local com até 2 caracteres exibe o 1º caractere + `***`;
   * acima disso exibe os 2 primeiros + `***` + último caractere.
   * Ex.: `fu***o@exemplo.com` / `a***@b.co`
   */
  redact(): string {
    if (this._local.length <= 2) {
      return `${this._local[0]}***@${this._domain}`;
    }
    return `${this._local.slice(0, 2)}***${this._local.slice(-1)}@${this._domain}`;
  }

  //
  // STATIC
  //

  /**
   * isValid()
   * Diz se um valor é um e-mail válido, sem criar uma instância e sem lançar exceção.
   * É o mesmo que a função isEmail().
   *
   * @example
   * Email.isValid('fulano@exemplo.com') // -> true
   * Email.isValid(' fulano@exemplo.com') // -> false
   */
  static isValid(value: string): boolean {
    return Email._matches(value);
  }

  /**
   * generate()
   * Gera um e-mail válido aleatório.
   */
  static generate(): Email {
    const servers = ['gmail.com', 'hotmail.com'];
    return new Email(`${Random.alpha(10)}@${Random.fromArray(servers)}`);
  }

  /**
   * @deprecated Use generate(). Será removido em uma versão futura.
   */
  static fake(): Email {
    return Email.generate();
  }
}

const ATEXT_PART = /^[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+$/;
const DOMAIN_LABEL = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i;
const TLD = /^(?:[a-z]{2,}|xn--[a-z0-9]{2,59})$/i;

/**
 * 
 * Função base que verifica se um valor é e-mail
 * 
 */
export function isEmail(value: string): boolean {
  if (typeof value !== 'string') return false;

  // Sem trim(): espaço antes ou depois do e-mail o torna inválido (o laço abaixo rejeita)
  const email = value;
  if (email.length < 3 || email.length > 254) return false;

  for (let i = 0; i < email.length; i++) {
    const code = email.charCodeAt(i);
    if (code <= 32 || code === 127) return false;
  }

  const atIndex = email.indexOf('@');
  if (atIndex <= 0 || atIndex !== email.lastIndexOf('@')) return false;

  const local = email.slice(0, atIndex);
  const domain = email.slice(atIndex + 1);

  if (local.length < 1 || local.length > 64) return false;
  if (local.startsWith('.') || local.endsWith('.') || local.includes('..')) {
    return false;
  }

  const localParts = local.split('.');
  for (const part of localParts) {
    if (!ATEXT_PART.test(part)) return false;
  }

  if (domain.length < 3 || domain.length > 253) return false;
  if (domain.startsWith('.') || domain.endsWith('.') || domain.includes('..')) {
    return false;
  }

  const labels = domain.split('.');
  if (labels.length < 2) return false;

  for (const label of labels) {
    if (label.length < 1 || label.length > 63) return false;
    if (!DOMAIN_LABEL.test(label)) return false;
  }

  const tld = labels[labels.length - 1];
  if (!TLD.test(tld)) return false;

  return true;
}
