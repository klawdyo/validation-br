import ValidationBRError, {
  InvalidFormatException,
} from '../_exceptions/ValidationBRError';
import type { Base } from '../base';
import type {
  DocumentConstructor,
  SchemaFactory,
  SchemaMessageResolver,
  SchemaOptions,
  StandardSchemaV1,
} from './types';

function resolveMessage(
  error: unknown,
  customMessage?: SchemaMessageResolver
): string {
  if (typeof customMessage === 'string') {
    return customMessage;
  }

  if (error instanceof ValidationBRError) {
    return customMessage ? customMessage(error) : error.message;
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return 'Valor inválido';
}

export function createSchema<T extends Base>(
  DocumentClass: DocumentConstructor<T>,
  options?: SchemaOptions<'value' | 'masked'>
): StandardSchemaV1<string, string>;
export function createSchema<T extends Base>(
  DocumentClass: DocumentConstructor<T>,
  options: SchemaOptions<'object'>
): StandardSchemaV1<string, T>;
export function createSchema<T extends Base>(
  DocumentClass: DocumentConstructor<T>,
  options?: SchemaOptions
): StandardSchemaV1<string, string | T> {
  const output = options?.output ?? 'value';
  const customMessage = options?.message;

  return {
    '~standard': {
      version: 1,
      vendor: 'validation-br',
      validate(value: unknown) {
        if (typeof value !== 'string') {
          const error = new InvalidFormatException();
          return {
            issues: [{ message: resolveMessage(error, customMessage) }],
          };
        }

        try {
          const instance = new DocumentClass(value);

          if (output === 'object') {
            return { value: instance };
          }

          if (output === 'masked') {
            return { value: instance.mask() };
          }

          return { value: instance.value };
        } catch (error) {
          return {
            issues: [{ message: resolveMessage(error, customMessage) }],
          };
        }
      },
    },
  };
}

export function bindSchema<T extends Base>(
  DocumentClass: DocumentConstructor<T>
): SchemaFactory<T> {
  return ((options?: SchemaOptions) =>
    createSchema(DocumentClass, options as never)) as SchemaFactory<T>;
}
