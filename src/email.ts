import ValidationBRError from './_exceptions/ValidationBRError';
import { Random } from './_helpers/random';
import { Base } from './base';

export class Email extends Base {
  protected _mask = null;
  private _local = '';
  private _domain = '';

  constructor(protected _value: string) {
    super(_value);
    if (typeof _value !== 'string') {
      throw new ValidationBRError('Email inválido');
    }
    this.normalize();

    if (!this.validate()) {
      throw new ValidationBRError('Email inválido');
    }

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

  protected normalize(): void {
    this._value = this._value.trim().toLowerCase();
  }

  protected validate(): boolean {
    return isEmail(this._value);
  }

  /**
   * Oculta parte do usuário (parte local) mantendo o domínio visível.
   * Para local com até 2 caracteres exibe o 1º caractere + `***`;
   * acima disso exibe os 2 primeiros + `***` + último caractere.
   * Ex.: `kl***o@gmail.com` / `a***@b.co`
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

  static fake(): Email {
    const servers = ['gmail.com', 'hotmail.com'];
    return new Email(`${Random.alpha(10)}@${Random.fromArray(servers)}`);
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

  const trimmed = value.trim();
  if (trimmed.length < 3 || trimmed.length > 254) return false;

  for (let i = 0; i < trimmed.length; i++) {
    const code = trimmed.charCodeAt(i);
    if (code <= 32 || code === 127) return false;
  }

  const atIndex = trimmed.indexOf('@');
  if (atIndex <= 0 || atIndex !== trimmed.lastIndexOf('@')) return false;

  const local = trimmed.slice(0, atIndex);
  const domain = trimmed.slice(atIndex + 1);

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
