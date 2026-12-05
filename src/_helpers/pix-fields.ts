/**
 * Campos do BR Code (Pix copia e cola): quais existem, quem é filho de quem,
 * como são montados (geração) e como são lidos (leitura).
 *
 * É a fonte da verdade da classe Pix. Regra simples fica inline na lista;
 * regra mais longa fica num método próprio, como key() e txId().
 *
 * A geração usa apenas value() e fixed. A leitura usa apenas required, fixed,
 * anyCase e oneOf. Por isso a mesma lista atende os dois lados sem ramificações:
 * o txId, por exemplo, sempre é gerado (*** quando não é informado), mas não é
 * exigido na leitura.
 *
 * @see https://www.bcb.gov.br/content/estabilidadefinanceira/SiteAssets/Manual%20do%20BR%20Code.pdf
 */
import {
  FieldTooLongException,
  InvalidFieldException,
  RequiredFieldException,
} from '../_exceptions/ValidationBRError';
import { CEP } from '../cep';
import { PixKey } from '../pix-key';
import type { PixGenerateInput } from '../pix';

/** Definição de um campo do BR Code, no formato "id + tamanho + valor" */
export interface PixField {
  /** Número do campo, de 0 a 99 */
  id: number;
  /** Nome da propriedade no resultado de parse() */
  key: string;
  /** Nome do campo, usado nas mensagens de erro */
  name: string;
  /** Indica que um código válido precisa ter este campo */
  required?: boolean;
  /** Valor único aceito: usado para gerar e para validar */
  fixed?: string;
  /** Permite que o valor fixo seja lido em maiúsculas ou minúsculas */
  anyCase?: boolean;
  /** Propriedades dos filhos das quais pelo menos uma precisa existir */
  oneOf?: string[];
  /** Obtém o conteúdo do campo a partir dos dados de geração */
  value?: (data: PixGenerateInput, field: PixField) => string;
  /** Campos internos que, juntos, formam o conteúdo deste campo */
  children?: PixField[];
}

export class PixFields {
  /** Letras que a normalização Unicode não separa do "acento" */
  private static readonly SPECIAL = 'ÆæÐðØøÞþß';

  /** Substituta de cada letra de SPECIAL, na mesma posição */
  private static readonly REPLACEMENT = 'AaDoOosbB';

  /** Árvore de campos, na ordem em que são gerados (exceto o CRC) */
  static readonly LIST: readonly PixField[] = [
    { id: 0, key: 'format', name: 'Indicador de formato (00)', required: true, fixed: '01' },
    // "12" indica que o código só pode ser pago uma vez
    { id: 1, key: 'initiation', name: 'Método de iniciação (01)', value: ({ isUnique }) => (isUnique ? '12' : '') },
    {
      id: 26,
      key: 'account',
      name: 'Conta do recebedor (26)',
      required: true,
      // Pix estático tem a chave; Pix dinâmico tem a URL
      oneOf: ['key', 'url'],
      children: [
        { id: 0, key: 'gui', name: 'Arranjo de pagamento (26-00)', required: true, fixed: 'BR.GOV.BCB.PIX', anyCase: true },
        { id: 1, key: 'key', name: 'Chave Pix (26-01)', value: ({ key }, { name }) => PixFields.key(key, name) },
        { id: 2, key: 'description', name: 'Descrição (26-02)', value: ({ description }) => PixFields.text(description, 25) },
        // O Pix dinâmico não é gerado: a URL é apenas lida
        { id: 25, key: 'url', name: 'URL do Pix dinâmico (26-25)' },
      ],
    },
    { id: 52, key: 'category', name: 'Categoria do recebedor (52)', required: true, value: () => '0000' },
    // 986 é o código do real (ISO 4217)
    { id: 53, key: 'currency', name: 'Moeda (53)', required: true, fixed: '986' },
    { id: 54, key: 'amount', name: 'Valor (54)', value: ({ amount }, { name }) => PixFields.amount(amount, name) },
    { id: 58, key: 'country', name: 'País (58)', required: true, fixed: 'BR' },
    { id: 59, key: 'name', name: 'Nome do recebedor (59)', required: true, value: ({ name }) => PixFields.text(name, 25) },
    { id: 60, key: 'city', name: 'Cidade do recebedor (60)', required: true, value: ({ city }) => PixFields.text(city, 15) },
    { id: 61, key: 'zipcode', name: 'CEP (61)', value: ({ zipcode }, { name }) => PixFields.zipcode(zipcode, name) },
    {
      id: 62,
      key: 'additional',
      name: 'Dados adicionais (62)',
      children: [
        { id: 5, key: 'txId', name: 'Identificador da transação (62-05)', value: ({ txId }, { name }) => PixFields.txId(txId, name) },
        {
          id: 50,
          key: 'system',
          name: 'Sistema de pagamento (62-50)',
          children: [
            { id: 0, key: 'gui', name: 'Identificador do sistema (62-50-00)', value: () => 'BR.GOV.BCB.BRCODE' },
            { id: 1, key: 'version', name: 'Versão do sistema (62-50-01)', value: () => '1.0.0' },
          ],
        },
      ],
    },
  ];

  //
  //
  // GERAÇÃO
  //
  //

  /**
   * Monta os campos no formato "id + tamanho + valor".
   *
   * @param data Dados de geração
   * @param fields Campos a montar. Por padrão, a árvore completa
   * @returns Trecho do código correspondente aos campos
   */
  static build(data: PixGenerateInput, fields: readonly PixField[] = PixFields.LIST): string {
    return fields.map((field) => PixFields.buildField(data, field)).join('');
  }

  /**
   * Monta um único campo (e os seus filhos).
   *
   * @returns Trecho do código, ou texto vazio para campo opcional sem valor
   * @throws {RequiredFieldException} Quando o campo é obrigatório e está vazio
   * @throws {FieldTooLongException} Quando passa de 99 caracteres
   */
  private static buildField(data: PixGenerateInput, field: PixField): string {
    const { id, name, required, fixed, value, children } = field;

    // Campos com filhos têm o conteúdo formado por eles
    const content = children ? PixFields.build(data, children) : (fixed ?? value?.(data, field) ?? '');

    // Campo vazio: erro se for obrigatório, ou é simplesmente omitido
    if (!content) {
      if (required) throw new RequiredFieldException(name);
      return '';
    }

    // O tamanho só tem 2 dígitos; passar disso corromperia o código
    if (content.length > 99) throw new FieldTooLongException(name, 99);

    return `${String(id).padStart(2, '0')}${String(content.length).padStart(2, '0')}${content}`;
  }

  /**
   * Prepara a chave Pix. Aceita o texto, uma PixKey ou uma instância de
   * CPF, CNPJ, Email, Phone ou UUID, e usa o valor no formato do DICT.
   *
   * O limite de 77 caracteres vale para qualquer tipo de chave: é o que sobra
   * no campo 26 (99) depois do arranjo (18) e do cabeçalho da chave (4).
   */
  private static key(key: PixGenerateInput['key'], name: string): string {
    if (!key) throw new RequiredFieldException(name);

    let value: string;

    try {
      value = (key instanceof PixKey ? key : new PixKey(key)).value;
    } catch {
      throw new InvalidFieldException(name, 'não é um CPF, CNPJ, e-mail, telefone ou chave aleatória válido');
    }

    if (value.length > 77) throw new FieldTooLongException(name, 77);

    // A chave não passa pelo plain(): mudar uma letra mudaria o recebedor.
    // Não precisa: todo tipo de chave da PixKey só aceita ASCII.
    return value;
  }

  /**
   * Valida o identificador da transação.
   *
   * Sem txId, usa "***". O manual permite omitir o campo, mas a maioria dos
   * bancos rejeita o código sem ele (teste de 05/12/2026).
   */
  private static txId(txId: PixGenerateInput['txId'], name: string): string {
    if (txId === undefined || txId === null || txId === '') return '***';

    const text = String(txId);

    if (text === '***') return text;

    if (text.length > 25) throw new FieldTooLongException(name, 25);

    if (/[^0-9a-z]/i.test(text)) throw new InvalidFieldException(name, 'só aceita letras e números');

    return text;
  }

  /**
   * Formata o valor com 2 casas decimais.
   *
   * @returns Valor formatado, ou vazio quando não há valor (ou é zero)
   */
  private static amount(value: PixGenerateInput['amount'], name: string): string {
    // Sem valor, o pagador informa quanto pagar
    if (!value || !String(value).trim()) return '';

    const number = Number(value);

    // Rejeita textos como "12,69", negativos e infinito
    if (!Number.isFinite(number) || number < 0) {
      throw new InvalidFieldException(name, 'precisa ser um número positivo, com ponto como separador decimal');
    }

    // Zero também é "sem valor", inclusive em texto ("0" ou "0.00")
    if (number === 0) return '';

    const text = number.toFixed(2);

    if (text.length > 13) throw new FieldTooLongException(name, 13);

    return text;
  }

  /**
   * Valida o CEP com a classe CEP e usa só os números.
   * Aceita texto ou instância de CEP; número é rejeitado.
   */
  private static zipcode(value: PixGenerateInput['zipcode'], name: string): string {
    if (value === undefined || value === null || value === '') return '';

    if (value instanceof CEP) return value.value;

    // Como número, o CEP perde o zero à esquerda (05409-000 vira 5409000)
    if (typeof value !== 'string') throw new InvalidFieldException(name, 'informe o CEP como texto');

    try {
      return new CEP(String(value)).value;
    } catch {
      throw new InvalidFieldException(name, 'CEP inválido');
    }
  }

  /**
   * Converte para ASCII, corta no limite e apara os espaços.
   *
   * @returns Texto tratado, ou vazio quando não há valor
   */
  private static text(value: string | null | undefined, max: number): string {
    return PixFields.plain(String(value || '')).slice(0, max).trim();
  }

  /**
   * Remove os acentos e qualquer caractere fora do ASCII visível.
   *
   * O tamanho de cada campo é contado em caracteres e o CRC em bytes UTF-8.
   * Só com ASCII as duas contas coincidem em qualquer leitor.
   */
  static plain(value: string): string {
    return (
      value
        // Separa cada letra do seu acento e apaga os acentos
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '')
        // Recompõe o que não era acento
        .normalize('NFC')
        // Troca as letras que não podem ser separadas
        .replace(/[ÆæÐðØøÞþß]/g, (letter) => PixFields.REPLACEMENT.charAt(PixFields.SPECIAL.indexOf(letter)))
        // Remove o que sobrou fora do ASCII visível (º, €, emoji, quebras de linha)
        .replace(/[^\x20-\x7E]/g, '')
    );
  }

  //
  //
  // LEITURA
  //
  //

  /**
   * Lê um trecho do código, conferindo o tamanho de cada campo em todos os níveis.
   *
   * Os campos podem estar em qualquer ordem. Campos que não estão na árvore
   * são aceitos, desde que bem formados, e ignorados.
   *
   * @returns Objeto com o valor de cada campo, usando a propriedade key como nome
   */
  static read(text: string, fields: readonly PixField[] = PixFields.LIST): Record<string, unknown> {
    const values = PixFields.split(text);
    const result: Record<string, unknown> = {};

    for (const field of fields) {
      const value = values.get(field.id);

      // Campo ausente ou vazio: erro se for obrigatório, ou é simplesmente omitido
      if (!value) {
        if (field.required) throw new RequiredFieldException(field.name);
        continue;
      }

      result[field.key] = PixFields.readField(value, field);
    }

    return result;
  }

  /**
   * Lê o conteúdo de um único campo.
   *
   * @returns O próprio texto ou, se o campo tem filhos, um objeto com eles
   */
  private static readField(value: string, { name, fixed, anyCase, oneOf, children }: PixField): unknown {
    if (children) {
      // Lê os filhos: os tamanhos deles precisam preencher o pai exatamente
      const result = PixFields.read(value, children);

      if (oneOf && !oneOf.some((key) => key in result)) {
        const names = children.filter(({ key }) => oneOf.includes(key)).map((child) => child.name);
        throw new InvalidFieldException(name, `precisa ter um destes campos: ${names.join(' ou ')}`);
      }

      return result;
    }

    // Confere os campos que só aceitam um valor
    if (fixed && (anyCase ? value.toUpperCase() : value) !== fixed) {
      throw new InvalidFieldException(name, `precisa ser "${fixed}"`);
    }

    return value;
  }

  /**
   * Separa um texto nos campos "id (2) + tamanho (2) + valor".
   *
   * @returns Mapa de id para valor
   */
  private static split(text: string): Map<number, string> {
    const values = new Map<number, string>();
    let rest = text;

    // Consome um campo por vez até o texto acabar
    while (rest) {
      // O cabeçalho tem 4 dígitos: id e tamanho
      if (!/^\d{4}/.test(rest)) {
        throw new InvalidFieldException(`Trecho "${rest}"`, 'não começa com id e tamanho de 2 dígitos cada');
      }

      const id = rest.slice(0, 2);
      const size = Number(rest.slice(2, 4));
      const value = rest.slice(4, 4 + size);

      // O tamanho declarado precisa caber no conteúdo
      if (value.length !== size) {
        throw new InvalidFieldException(`Campo ${id}`, `declara ${size} caracteres, mas tem ${value.length}`);
      }

      if (values.has(Number(id))) throw new InvalidFieldException(`Campo ${id}`, 'aparece mais de uma vez');

      values.set(Number(id), value);
      rest = rest.slice(4 + size);
    }

    return values;
  }
}
