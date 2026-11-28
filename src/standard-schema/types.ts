import type ValidationBRError from '../_exceptions/ValidationBRError';
import type { Base } from '../base';

/**
 * Interface oficial do contrato Standard Schema v1.
 * Definida localmente (sem dependência de runtime) para compatibilidade estrutural
 * com `@standard-schema/spec`.
 *
 * @see https://standardschema.dev/
 */
export interface StandardSchemaV1<Input = unknown, Output = Input> {
  readonly '~standard': StandardSchemaV1Props<Input, Output>;
}

export interface StandardSchemaV1Props<Input = unknown, Output = Input> {
  readonly version: 1;
  readonly vendor: string;
  readonly validate: (
    value: unknown
  ) =>
    | StandardSchemaV1Result<Output>
    | Promise<StandardSchemaV1Result<Output>>;
  readonly types?: StandardSchemaV1Types<Input, Output> | undefined;
}

export type StandardSchemaV1Result<Output> =
  | StandardSchemaV1SuccessResult<Output>
  | StandardSchemaV1FailureResult;

export interface StandardSchemaV1SuccessResult<Output> {
  readonly value: Output;
  readonly issues?: undefined;
}

export interface StandardSchemaV1FailureResult {
  readonly issues: ReadonlyArray<StandardSchemaV1Issue>;
}

export interface StandardSchemaV1Issue {
  readonly message: string;
  readonly path?:
    | ReadonlyArray<PropertyKey | StandardSchemaV1PathSegment>
    | undefined;
}

export interface StandardSchemaV1PathSegment {
  readonly key: PropertyKey;
}

export interface StandardSchemaV1Types<Input = unknown, Output = Input> {
  readonly input: Input;
  readonly output: Output;
}

export type DocumentConstructor<T extends Base> = new (value: string) => T;

export type SchemaOutputMode = 'value' | 'masked' | 'object';

export type SchemaMessageResolver =
  | string
  | ((error: ValidationBRError) => string);

export interface SchemaOptions<O extends SchemaOutputMode = SchemaOutputMode> {
  /**
   * Formato do valor retornado quando a validação é bem-sucedida:
   * - `'value'` (padrão): string normalizada (`instance.value`)
   * - `'masked'`: string formatada com máscara (`instance.mask()`)
   * - `'object'`: instância do Value Object (`CPF`, `CNPJ`, etc.)
   */
  readonly output?: O;
  /**
   * Mensagem de erro customizada ou função que recebe o `ValidationBRError`
   * lançado pelo documento. Quando omitida, utiliza a mensagem original do erro.
   */
  readonly message?: SchemaMessageResolver;
}

export interface SchemaFactory<T extends Base> {
  (
    options?: SchemaOptions<'value' | 'masked'>
  ): StandardSchemaV1<string, string>;
  (options: SchemaOptions<'object'>): StandardSchemaV1<string, T>;
}
