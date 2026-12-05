import { CNH, } from './cnh';
import { CNPJ } from './cnpj';
import { CPF, } from './cpf';
import { NUP17 } from './nup17';
import { PIS } from './pis-pasep';
import { Renavam } from './renavam';
import { CarPlate } from './carplate';
import { Phone } from './phone';
import { PixKey, PixKeys } from './pix-key';
import { PixCopyPaste } from './pix-copy-paste';
import { Pix } from './pix';
import { JudicialProcess } from './judicial-process';
import { PostalTrackCode } from './postal-track-code';
import { TituloEleitor } from './tituloEleitor';
import { UUID } from './uuid';
import { isEmail } from './email';
import { Boleto } from './boleto';
import { CAEPF } from './caepf';
import { CEP } from './cep';
import { Certidao, CertidaoTipoLivro, CertidaoServico } from './certidao';
import { CIB } from './cib';
import { UF } from './uf';

export { PixKeys, CertidaoTipoLivro, CertidaoServico };

// Base 32 de Crockford: converte códigos digitados à mão (I/L -> 1, O -> 0) antes de validar o CIB
export { Crockford } from './_helpers/crockford';


function validate(fn: () => void) {
  try {
    fn()
    return true
  } catch {
    return false
  }
}

export function isCNH(value: string) { return CNH.isValid(value) }
export function isCNPJ(value: string) { return CNPJ.isValid(value) }
export function isCPF(value: string) { return CPF.isValid(value) }
export function isCarPlate(value: string) { return CarPlate.isValid(value) }
export function isJudicialProcess(value: string) { return JudicialProcess.isValid(value) }
export function isNUP17(value: string) { return NUP17.isValid(value) }
export function isPhone(value: string) { return Phone.isValid(value) }
export function isPIS(value: string) { return PIS.isValid(value) }
export function isPixKey(value: string) { return PixKey.isValid(value) }
/** @deprecated Use isPix(). Será removido em uma versão futura. */
export function isPixCopyPaste(value: string) { return validate(() => new PixCopyPaste(value)) }
export function isPix(value: string) { return Pix.isValid(value) }
export function isPostalTrackCode(value: string) { return PostalTrackCode.isValid(value) }
export function isRenavam(value: string) { return Renavam.isValid(value) }
export function isTituloEleitor(value: string) { return TituloEleitor.isValid(value) }
export { isEmail };
export function isUUID(value: string) { return UUID.isValid(value) }
export function isBoleto(value: string) { return Boleto.isValid(value) }
export function isCAEPF(value: string) { return CAEPF.isValid(value) }
export function isCEP(value: string) { return CEP.isValid(value) }
export function isCertidao(value: string) { return Certidao.isValid(value) }
export function isCIB(value: string) { return CIB.isValid(value) }
/** @deprecated Use isCIB(). Será removido em uma versão futura. */
export function isCBISinter(value: string) { return CIB.isValid(value) }
export function isUF(value: string) { return UF.isValid(value) }

