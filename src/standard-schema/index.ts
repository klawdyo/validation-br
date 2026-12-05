import { Boleto } from '../boleto';
import { CAEPF } from '../caepf';
import { CarPlate } from '../carplate';
import { CEP } from '../cep';
import { Certidao } from '../certidao';
import { CIB } from '../cib';
import { CNH } from '../cnh';
import { CNPJ } from '../cnpj';
import { CPF } from '../cpf';
import { Email } from '../email';
import { JudicialProcess } from '../judicial-process';
import { NUP17 } from '../nup17';
import { Phone } from '../phone';
import { PIS } from '../pis-pasep';
import { Pix } from '../pix';
import { PixCopyPaste } from '../pix-copy-paste';
import { PixKey } from '../pix-key';
import { PostalTrackCode } from '../postal-track-code';
import { Renavam } from '../renavam';
import { TituloEleitor } from '../tituloEleitor';
import { UF } from '../uf';
import { UUID } from '../uuid';
import { bindSchema, createSchema } from './create-schema';

export { createSchema };
export type {
  DocumentConstructor,
  SchemaFactory,
  SchemaMessageResolver,
  SchemaOptions,
  SchemaOutputMode,
  StandardSchemaV1,
  StandardSchemaV1FailureResult,
  StandardSchemaV1Issue,
  StandardSchemaV1PathSegment,
  StandardSchemaV1Props,
  StandardSchemaV1Result,
  StandardSchemaV1SuccessResult,
  StandardSchemaV1Types,
} from './types';

export const boletoSchema = /*#__PURE__*/ bindSchema(Boleto);
export const caepfSchema = /*#__PURE__*/ bindSchema(CAEPF);
export const carPlateSchema = /*#__PURE__*/ bindSchema(CarPlate);
export const cepSchema = /*#__PURE__*/ bindSchema(CEP);
export const certidaoSchema = /*#__PURE__*/ bindSchema(Certidao);
export const cibSchema = /*#__PURE__*/ bindSchema(CIB);
/** @deprecated Use cibSchema. Será removido em uma versão futura. */
export const cbiSinterSchema = cibSchema;
export const cnhSchema = /*#__PURE__*/ bindSchema(CNH);
export const cnpjSchema = /*#__PURE__*/ bindSchema(CNPJ);
export const cpfSchema = /*#__PURE__*/ bindSchema(CPF);
export const emailSchema = /*#__PURE__*/ bindSchema(Email);
export const judicialProcessSchema = /*#__PURE__*/ bindSchema(JudicialProcess);
export const nup17Schema = /*#__PURE__*/ bindSchema(NUP17);
export const phoneSchema = /*#__PURE__*/ bindSchema(Phone);
export const pisSchema = /*#__PURE__*/ bindSchema(PIS);
export const pixSchema = /*#__PURE__*/ bindSchema(Pix);
/** @deprecated Use pixSchema. Será removido em uma versão futura. */
export const pixCopyPasteSchema = /*#__PURE__*/ bindSchema(PixCopyPaste);
export const pixKeySchema = /*#__PURE__*/ bindSchema(PixKey);
export const postalTrackCodeSchema = /*#__PURE__*/ bindSchema(PostalTrackCode);
export const renavamSchema = /*#__PURE__*/ bindSchema(Renavam);
export const tituloEleitorSchema = /*#__PURE__*/ bindSchema(TituloEleitor);
export const ufSchema = /*#__PURE__*/ bindSchema(UF);
export const uuidSchema = /*#__PURE__*/ bindSchema(UUID);
