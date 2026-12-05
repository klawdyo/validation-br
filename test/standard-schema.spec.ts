import type { StandardSchemaV1 as OfficialStandardSchemaV1 } from '@standard-schema/spec';
import { expectTypeOf } from 'vitest';
import ValidationBRError, {
  InvalidChecksumException,
  InvalidFormatException,
} from '../src/_exceptions/ValidationBRError';
import { Base } from '../src/base';
import { Boleto } from '../src/boleto';
import { CAEPF } from '../src/caepf';
import { CarPlate } from '../src/carplate';
import { CEP } from '../src/cep';
import { Certidao } from '../src/certidao';
import { CIB } from '../src/cib';
import { CNH } from '../src/cnh';
import { CNPJ } from '../src/cnpj';
import { CPF } from '../src/cpf';
import { Email } from '../src/email';
import { JudicialProcess } from '../src/judicial-process';
import { NUP17 } from '../src/nup17';
import { Phone } from '../src/phone';
import { PIS } from '../src/pis-pasep';
import { Pix } from '../src/pix';
import { PixCopyPaste } from '../src/pix-copy-paste';
import { PixKey } from '../src/pix-key';
import { PostalTrackCode } from '../src/postal-track-code';
import { Renavam } from '../src/renavam';
import {
  boletoSchema,
  caepfSchema,
  carPlateSchema,
  cepSchema,
  certidaoSchema,
  cibSchema,
  cnhSchema,
  cnpjSchema,
  cpfSchema,
  createSchema,
  emailSchema,
  judicialProcessSchema,
  nup17Schema,
  phoneSchema,
  pisSchema,
  pixCopyPasteSchema,
  pixKeySchema,
  pixSchema,
  postalTrackCodeSchema,
  renavamSchema,
  tituloEleitorSchema,
  ufSchema,
  uuidSchema,
  type SchemaFactory,
} from '../src/standard-schema';
import { TituloEleitor } from '../src/tituloEleitor';
import { UF } from '../src/uf';
import { UUID } from '../src/uuid';

describe('Standard Schema v1', () => {
  describe('createSchema', () => {
    test('deve expor o contrato Standard Schema v1 corretamente', () => {
      const schema = createSchema(CPF);

      expect(schema['~standard'].version).toBe(1);
      expect(schema['~standard'].vendor).toBe('validation-br');
      expect(typeof schema['~standard'].validate).toBe('function');
    });

    test('deve retornar a string normalizada (.value) por padrão', () => {
      const schema = createSchema(CPF);
      const result = schema['~standard'].validate('906.259.666-51');

      expect(result).toEqual({ value: '90625966651' });
    });

    test('deve retornar a string mascarada quando output for "masked"', () => {
      const schema = createSchema(CPF, { output: 'masked' });
      const result = schema['~standard'].validate('90625966651');

      expect(result).toEqual({ value: '906.259.666-51' });
    });

    test('deve retornar o Value Object quando output for "object"', () => {
      const schema = createSchema(CPF, { output: 'object' });
      const result = schema['~standard'].validate('906.259.666-51');

      expect('value' in result).toBe(true);
      if ('value' in result && result.value) {
        expect(result.value).toBeInstanceOf(CPF);
        expect(result.value.value).toBe('90625966651');
        expect(result.value.mask()).toBe('906.259.666-51');
      }
    });

    test('deve retornar a mensagem original da ValidationBRError quando não houver mensagem customizada', () => {
      const schema = createSchema(CPF);

      // Vazio é formato inválido, como no CIB
      const emptyResult = schema['~standard'].validate('');
      expect(emptyResult).toEqual({
        issues: [{ message: new InvalidFormatException().message }],
      });

      const invalidDvResult = schema['~standard'].validate('906.259.666-52');
      expect(invalidDvResult).toEqual({
        issues: [{ message: new InvalidChecksumException().message }],
      });
    });

    test('deve aceitar mensagem customizada como string', () => {
      const schema = createSchema(CPF, { message: 'CPF inválido' });
      const result = schema['~standard'].validate('906.259.666-52');

      expect(result).toEqual({
        issues: [{ message: 'CPF inválido' }],
      });
    });

    test('deve aceitar mensagem customizada como função recebendo ValidationBRError', () => {
      const schema = createSchema(CPF, {
        message: (error) =>
          error instanceof InvalidFormatException
            ? 'Informe o CPF'
            : `Erro no CPF: ${error.message}`,
      });

      expect(schema['~standard'].validate('')).toEqual({
        issues: [{ message: 'Informe o CPF' }],
      });

      expect(schema['~standard'].validate('906.259.666-52')).toEqual({
        issues: [{ message: 'Erro no CPF: Dígito verificador inválido' }],
      });
    });

    test('deve retornar issue sem lançar exceção para valores que não são string', () => {
      const schema = createSchema(CPF);
      const customSchema = createSchema(CPF, { message: 'Esperava texto' });

      for (const invalidInput of [null, undefined, 12345678901, {}, []]) {
        expect(schema['~standard'].validate(invalidInput)).toEqual({
          issues: [{ message: new InvalidFormatException().message }],
        });
        expect(customSchema['~standard'].validate(invalidInput)).toEqual({
          issues: [{ message: 'Esperava texto' }],
        });
      }
    });

    test('deve suportar classes customizadas que estendem Base', () => {
      class CustomCode extends Base {
        protected _mask = 'AA-00';

        constructor(protected _value: string) {
          super(_value);
          this.normalize();
          if (!this.validate()) {
            throw new ValidationBRError('Código customizado inválido');
          }
        }

        protected normalize(): void {
          this._value = this._value.replace('-', '').toUpperCase();
        }

        protected validate(): boolean {
          return /^[A-Z]{2}\d{2}$/.test(this._value);
        }

        redact(): string {
          return '**-**';
        }
      }

      const valueSchema = createSchema(CustomCode);
      const maskedSchema = createSchema(CustomCode, { output: 'masked' });
      const objectSchema = createSchema(CustomCode, { output: 'object' });

      expect(valueSchema['~standard'].validate('ab-12')).toEqual({
        value: 'AB12',
      });
      expect(maskedSchema['~standard'].validate('ab12')).toEqual({
        value: 'AB-12',
      });
      const objResult = objectSchema['~standard'].validate('ab-12');
      expect('value' in objResult && objResult.value).toBeInstanceOf(
        CustomCode
      );
      expect(valueSchema['~standard'].validate('invalid')).toEqual({
        issues: [{ message: 'Código customizado inválido' }],
      });
    });

    test('deve tratar erros genéricos (Error) e valores não-Error lançados por subclasses', () => {
      class GenericErrorDoc extends Base {
        protected _mask = null;
        constructor(protected _value: string) {
          super(_value);
          if (_value === 'non-error') {
            throw 'falha inesperada';
          }
          throw new Error('Erro genérico');
        }
        protected normalize(): void {}
        protected validate(): boolean {
          return false;
        }
        redact(): string {
          return '***';
        }
      }

      const schema = createSchema(GenericErrorDoc);
      expect(schema['~standard'].validate('abc')).toEqual({
        issues: [{ message: 'Erro genérico' }],
      });
      expect(schema['~standard'].validate('non-error')).toEqual({
        issues: [{ message: 'Valor inválido' }],
      });
    });
  });

  describe('conformidade com @standard-schema/spec (validador oficial)', () => {
    async function validateWithOfficialContract<
      T extends OfficialStandardSchemaV1,
    >(schema: T, input: unknown) {
      return schema['~standard'].validate(input);
    }

    test('deve satisfazer a interface oficial StandardSchemaV1 e inferir Input/Output corretamente', async () => {
      const valueSchema = cpfSchema() satisfies OfficialStandardSchemaV1<
        string,
        string
      >;
      const maskedSchema = cpfSchema({
        output: 'masked',
      }) satisfies OfficialStandardSchemaV1<string, string>;
      const objectSchema = cpfSchema({
        output: 'object',
      }) satisfies OfficialStandardSchemaV1<string, CPF>;

      expectTypeOf<
        OfficialStandardSchemaV1.InferInput<typeof valueSchema>
      >().toEqualTypeOf<string>();
      expectTypeOf<
        OfficialStandardSchemaV1.InferOutput<typeof valueSchema>
      >().toEqualTypeOf<string>();
      expectTypeOf<
        OfficialStandardSchemaV1.InferOutput<typeof maskedSchema>
      >().toEqualTypeOf<string>();
      expectTypeOf<
        OfficialStandardSchemaV1.InferInput<typeof objectSchema>
      >().toEqualTypeOf<string>();
      expectTypeOf<
        OfficialStandardSchemaV1.InferOutput<typeof objectSchema>
      >().toEqualTypeOf<CPF>();

      const validResult = await validateWithOfficialContract(
        valueSchema,
        '906.259.666-51'
      );
      expect(validResult).toEqual({ value: '90625966651' });

      const objectResult = await validateWithOfficialContract(
        objectSchema,
        '906.259.666-51'
      );
      expect('value' in objectResult && objectResult.value).toBeInstanceOf(CPF);

      const invalidResult = await validateWithOfficialContract(
        valueSchema,
        '906.259.666-52'
      );
      expect(invalidResult).toEqual({
        issues: [{ message: new InvalidChecksumException().message }],
      });
    });
  });

  describe('factories por documento', () => {
    const validPixCopyPaste =
      '00020101021226820014br.gov.bcb.pix2560pix.stone.com.br/pix/v2/b411f5c8-e97f-4a18-af0e-fc66491748d7520400005303986540510.005802BR5925DIOGO DA SILVA SANTOS LTD6014RIO DE JANEIRO622905251e3afd7926983f8ffe086cdc16304FF60';

    const cases: Array<{
      name: string;
      factory: SchemaFactory<Base>;
      DocClass: new (value: string) => Base;
      validInput: string;
      invalidInput: string;
    }> = [
      {
        name: 'boletoSchema',
        factory: boletoSchema,
        DocClass: Boleto,
        validInput: Boleto.generate().mask(),
        invalidInput: '123',
      },
      {
        name: 'caepfSchema',
        factory: caepfSchema,
        DocClass: CAEPF,
        validInput: CAEPF.generate().mask(),
        invalidInput: '00000000000000',
      },
      {
        name: 'carPlateSchema',
        factory: carPlateSchema,
        DocClass: CarPlate,
        validInput: CarPlate.generate().mask(),
        invalidInput: '1234',
      },
      {
        name: 'cibSchema',
        factory: cibSchema,
        DocClass: CIB,
        validInput: CIB.generate().mask(),
        invalidInput: 'INVALIDO',
      },
      {
        name: 'cepSchema',
        factory: cepSchema,
        DocClass: CEP,
        validInput: CEP.generate().mask(),
        invalidInput: '00000',
      },
      {
        name: 'certidaoSchema',
        factory: certidaoSchema,
        DocClass: Certidao,
        validInput: Certidao.generate().mask(),
        invalidInput: '123',
      },
      {
        name: 'cnhSchema',
        factory: cnhSchema,
        DocClass: CNH,
        validInput: CNH.generate().mask(),
        invalidInput: '00000000000',
      },
      {
        name: 'cnpjSchema',
        factory: cnpjSchema,
        DocClass: CNPJ,
        validInput: CNPJ.generate().mask(),
        invalidInput: '00000000000000',
      },
      {
        name: 'cpfSchema',
        factory: cpfSchema,
        DocClass: CPF,
        validInput: CPF.generate().mask(),
        invalidInput: '00000000000',
      },
      {
        name: 'emailSchema',
        factory: emailSchema,
        DocClass: Email,
        validInput: Email.generate().value,
        invalidInput: 'not-an-email',
      },
      {
        name: 'judicialProcessSchema',
        factory: judicialProcessSchema,
        DocClass: JudicialProcess,
        validInput: JudicialProcess.generate().mask(),
        invalidInput: '123',
      },
      {
        name: 'nup17Schema',
        factory: nup17Schema,
        DocClass: NUP17,
        validInput: NUP17.generate().mask(),
        invalidInput: '123',
      },
      {
        name: 'phoneSchema',
        factory: phoneSchema,
        DocClass: Phone,
        validInput: Phone.generate().mask(),
        invalidInput: '123',
      },
      {
        name: 'pisSchema',
        factory: pisSchema,
        DocClass: PIS,
        validInput: PIS.generate().mask(),
        invalidInput: '00000000000',
      },
      {
        name: 'pixSchema',
        factory: pixSchema,
        DocClass: Pix,
        validInput: validPixCopyPaste,
        invalidInput: 'invalid-pix',
      },
      {
        name: 'pixCopyPasteSchema',
        factory: pixCopyPasteSchema,
        DocClass: PixCopyPaste,
        validInput: validPixCopyPaste,
        invalidInput: 'invalid-pix',
      },
      {
        name: 'pixKeySchema',
        factory: pixKeySchema,
        DocClass: PixKey,
        validInput: PixKey.generate().value,
        invalidInput: 'invalid-key',
      },
      {
        name: 'postalTrackCodeSchema',
        factory: postalTrackCodeSchema,
        DocClass: PostalTrackCode,
        validInput: PostalTrackCode.generate().value,
        invalidInput: 'INVALID',
      },
      {
        name: 'renavamSchema',
        factory: renavamSchema,
        DocClass: Renavam,
        validInput: Renavam.generate().mask(),
        invalidInput: '00000000000',
      },
      {
        name: 'tituloEleitorSchema',
        factory: tituloEleitorSchema,
        DocClass: TituloEleitor,
        validInput: TituloEleitor.generate().mask(),
        invalidInput: '000000000000',
      },
      {
        name: 'ufSchema',
        factory: ufSchema,
        DocClass: UF,
        validInput: UF.RN.value,
        invalidInput: 'XX',
      },
      {
        name: 'uuidSchema',
        factory: uuidSchema,
        DocClass: UUID,
        validInput: UUID.generate().value,
        invalidInput: 'not-a-uuid',
      },
    ];

    test.each(cases)(
      '$name deve validar, retornar .value, .mask() e instância de $DocClass.name',
      ({ factory, DocClass, validInput, invalidInput }) => {
        const expected = new DocClass(validInput);

        const valueResult = factory()['~standard'].validate(validInput);
        expect(valueResult).toEqual({ value: expected.value });

        const maskedResult = factory({ output: 'masked' })[
          '~standard'
        ].validate(validInput);
        expect(maskedResult).toEqual({ value: expected.mask() });

        const objectResult = factory({ output: 'object' })[
          '~standard'
        ].validate(validInput);
        expect('value' in objectResult && objectResult.value).toBeInstanceOf(
          DocClass
        );

        const invalidResult = factory()['~standard'].validate(invalidInput);
        expect('issues' in invalidResult && invalidResult.issues).toBeDefined();
        if ('issues' in invalidResult && invalidResult.issues) {
          expect(invalidResult.issues.length).toBeGreaterThan(0);
          expect(typeof invalidResult.issues[0].message).toBe('string');
        }
      }
    );
  });
});
