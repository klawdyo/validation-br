/**
 * Pix
 * Valida, lê e gera o Pix copia e cola (BR Code)
 *
 * @doc
 * O Pix copia e cola é uma sequência de campos no formato "id + tamanho + valor":
 * 2 dígitos de id, 2 dígitos de tamanho e o valor. Alguns campos têm outros campos
 * dentro (26 e 62).
 *
 * - O código sempre começa com o campo 00 (formato), que vale "01": 000201
 *
 * - O código sempre termina com o campo 63 (CRC), que tem 4 caracteres
 *   hexadecimais: 6304XXXX
 *
 * - Entre o início e o fim, os campos podem estar em qualquer ordem. A geração
 *   usa sempre a ordem padrão
 *
 * - O valor não é alterado: espaços antes ou depois tornam o código inválido, e o
 *   código nunca é reordenado nem tem o CRC recalculado
 *
 * - A geração só cria Pix estático (com chave). O Pix dinâmico (com URL) é apenas
 *   lido e validado
 *
 * 1) Exemplo (campos separados para leitura)
 *  000201                                 Formato
 *  26330014BR.GOV.BCB.PIX011101234567890  Conta: arranjo e chave
 *  52040000                               Categoria
 *  5303986                                Moeda (real)
 *  5802BR                                 País
 *  5904Jose                               Nome
 *  6004Assu                               Cidade
 *  62070503***                            Dados adicionais: txId
 *  6304XXXX                               CRC
 *
 * 2) Cálculo do CRC
 *  - CRC16/CCITT-FALSE (polinômio 0x1021, valor inicial 0xFFFF) sobre todo o código
 *    até o "6304", inclusive
 *
 * Fonte: Manual do BR Code (Banco Central)
 * https://www.bcb.gov.br/content/estabilidadefinanceira/SiteAssets/Manual%20do%20BR%20Code.pdf
 *
 * @param {String} value Pix copia e cola
 */

import {
  EmptyValueException,
  InvalidChecksumException,
  InvalidFormatException,
} from './_exceptions/ValidationBRError';
import { CRC } from './_helpers/crc';
import { PixFields } from './_helpers/pix-fields';
import { Base } from './base';
import type { CEP } from './cep';
import type { PixKey, PixTypeFn } from './pix-key';

export class Pix extends Base {
  protected _mask = null;

  /** Campos lidos no construtor */
  private readonly _parsed: PixParsed;

  /**
   * Formato aceito: começa em 000201 e termina em 6304 + 4 caracteres hexadecimais.
   * O ponto não aceita quebra de linha.
   */
  private static readonly _pattern = /^000201.*6304[0-9A-F]{4}$/i;

  /**
   * Formato do código sem o CRC: começa em 000201 e termina em 6304.
   * É o que o checksum() recebe.
   */
  private static readonly _basePattern = /^000201.*6304$/;

  constructor(protected _value: string) {
    super(_value);

    // O formato é conferido com o valor exatamente como chegou
    if (!Pix._matches(this._value)) {
      throw new InvalidFormatException();
    }

    if (!Pix._check(this._value)) {
      throw new InvalidChecksumException();
    }

    // Confere os campos em todos os níveis; a mensagem do erro indica o campo
    this._parsed = Pix._read(this._value);
  }

  //
  //
  //
  //
  //
  //

  /**
   * Oculta o miolo do código (chave, nome, cidade e valor), mantendo os
   * 12 primeiros caracteres e os 8 últimos (6304 + CRC).
   * Ex.: `000201010212...***...6304FF60`
   */
  redact(): string {
    return `${this._value.slice(0, 12)}...***...${this._value.slice(-8)}`;
  }

  /**
   * parse()
   * Devolve os campos do código, com o valor de cada um como está escrito nele.
   *
   * @example
   * new Pix(code).parse().name // -> 'Jose'
   */
  parse(): PixParsed {
    // Cópia, para quem recebe não alterar a instância (os campos são só texto)
    return JSON.parse(JSON.stringify(this._parsed));
  }

  //
  //
  //
  //
  //
  //

  /**
   * isValid()
   * Diz se um código é válido, sem lançar exceção.
   *
   * @example
   * Pix.isValid(code) // -> true
   * Pix.isValid(` ${code}`) // -> false
   */
  static isValid(value: string): boolean {
    try {
      new Pix(value);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * parse()
   * Valida um código e devolve os seus campos.
   *
   * @throws Quando o código é inválido; a mensagem indica o motivo
   * @example
   * Pix.parse(code).account.key // -> '01234567890'
   */
  static parse(value: string): PixParsed {
    return new Pix(value).parse();
  }

  /**
   * checksum()
   * Calcula o CRC de um código SEM o CRC incluído, ou seja, terminando em 6304.
   *
   * @example
   * Pix.checksum('000201...6304') // -> '1D3D'
   */
  static checksum(value: string): string {
    if (!value) throw new EmptyValueException();
    if (typeof value !== 'string' || !Pix._basePattern.test(value)) throw new InvalidFormatException();

    return new CRC(value).calculate();
  }

  /**
   * generate()
   * Cria um Pix estático a partir dos dados do recebedor.
   *
   * @example
   * Pix.generate({ key: 'fulano@exemplo.com', name: 'Fulano', city: 'Assu' })
   * // -> Pix { value: '000201...6304XXXX' }
   */
  static generate(input: PixGenerateInput): Pix {
    const body = `${PixFields.build(input)}6304`;

    return new Pix(`${body}${Pix.checksum(body)}`);
  }

  //
  //
  //
  //
  //
  //

  /**
   * _matches()
   * Confere o início (000201) e o fim (6304 + CRC) do código.
   * Só aceita texto.
   */
  private static _matches(value: string): boolean {
    return typeof value === 'string' && Pix._pattern.test(value);
  }

  /**
   * _check()
   * Compara o CRC informado com o calculado. O CRC pode vir em minúsculas.
   */
  private static _check(value: string): boolean {
    return Pix.checksum(value.slice(0, -4)) === value.slice(-4).toUpperCase();
  }

  /**
   * _read()
   * Lê os campos do código, sem o campo do CRC.
   */
  private static _read(value: string): PixParsed {
    const fields = PixFields.read(value.slice(0, -8)) as unknown as Omit<PixParsed, 'crc'>;

    return { ...fields, crc: value.slice(-4) };
  }
}

/** Dados para gerar um Pix estático */
export interface PixGenerateInput {
  /** Chave Pix: texto, PixKey ou instância de CPF, CNPJ, Email, Phone ou UUID. Até 77 caracteres */
  key: string | PixKey | PixTypeFn;
  /** Nome do recebedor. Convertido para ASCII e cortado em 25 caracteres */
  name: string;
  /** Cidade do recebedor. Convertida para ASCII e cortada em 15 caracteres */
  city: string;
  /** Valor, com ponto como separador decimal. Sem valor (ou zero), o pagador informa quanto pagar */
  amount?: number | string | null;
  /** Identificador da transação: até 25 letras e números. Sem ele, é usado *** */
  txId?: string | number | null;
  /** Descrição. Convertida para ASCII e cortada em 25 caracteres */
  description?: string | null;
  /** CEP do recebedor, em texto ou instância de CEP. Número é rejeitado, porque perde o zero à esquerda */
  zipcode?: string | CEP | null;
  /** Indica um código que só pode ser pago uma vez */
  isUnique?: boolean;
}

/** Campos de um Pix já lido. Os comentários indicam o id de cada um */
export interface PixParsed {
  /** 00: versão do formato */
  format: string;
  /** 01: "12" indica um código de uso único */
  initiation?: string;
  /** 26: conta do recebedor */
  account: {
    /** 00: identificador do arranjo de pagamento */
    gui: string;
    /** 01: chave Pix (Pix estático) */
    key?: string;
    /** 02: descrição */
    description?: string;
    /** 25: URL da cobrança (Pix dinâmico) */
    url?: string;
  };
  /** 52: categoria do recebedor */
  category: string;
  /** 53: moeda (986 é o real) */
  currency: string;
  /** 54: valor */
  amount?: string;
  /** 58: país */
  country: string;
  /** 59: nome do recebedor */
  name: string;
  /** 60: cidade do recebedor */
  city: string;
  /** 61: CEP do recebedor */
  zipcode?: string;
  /** 62: dados adicionais */
  additional?: {
    /** 05: identificador da transação */
    txId?: string;
    /** 50: sistema de pagamento */
    system?: {
      /** 00: identificador do sistema */
      gui?: string;
      /** 01: versão do sistema */
      version?: string;
    };
  };
  /** 63: CRC */
  crc: string;
}
