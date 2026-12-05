export default class ValidationBRError extends Error {
  constructor(message: string){
    super(message)
  }
}

export class InvalidChecksumException extends ValidationBRError {
  constructor(){
    super('Dígito verificador inválido');
  }
}

export class InvalidFormatException extends ValidationBRError {
  constructor(){
    super('Formato inválido');
  }
}

export class EmptyValueException extends ValidationBRError {
  constructor(){
    super('Valor não preenchido');
  }
}

export class TooLongException extends ValidationBRError {
  constructor(){
    super('Número de caracteres excedido');
  }
}

export class TooShortException extends ValidationBRError {
  constructor(){
    super('Número de caracteres muito curto');
  }
}

export class RepeatedSequenceException extends ValidationBRError {
  constructor(){
    super('Sequência de números repetidos não permitida');
  }
}

export class NoChecksumException extends ValidationBRError {
  constructor(){
    super('Este objeto não possui dígito verificador');
  }
}

//
// Exceções de campos: dizem qual campo falhou.
// Estendem as exceções gerais, então `instanceof EmptyValueException` (por exemplo)
// continua funcionando.
//

/** Um campo obrigatório está ausente ou vazio */
export class RequiredFieldException extends EmptyValueException {
  constructor(field: string) {
    super();
    this.message = `Campo obrigatório não preenchido: ${field}`;
  }
}

/** Um campo passa do número máximo de caracteres */
export class FieldTooLongException extends TooLongException {
  constructor(field: string, max: number) {
    super();
    this.message = `${field} não pode ter mais de ${max} caracteres`;
  }
}

/** Um campo está mal formado ou tem um valor não aceito */
export class InvalidFieldException extends InvalidFormatException {
  constructor(field: string, reason: string) {
    super();
    this.message = `${field}: ${reason}`;
  }
}
