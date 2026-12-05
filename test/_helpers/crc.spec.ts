import { CRC } from '../../src/_helpers/crc';

describe('CRC', () => {
  test('Converte string para o formato CRC16', () => {
    expect(new CRC('12345678').calculate()).toBe('A12B');
    expect(new CRC('12345678').calculate(true)).toBe('2BA1');
    expect(
      new CRC(
        // Dados fictícios; o CRC esperado foi calculado por uma implementação bit a bit independente
        '00020101021226400014BR.GOV.BCB.PIX0118fulano@exemplo.com52040000530398654041.005802BR5924Fulano Beltrano da Silva6006AssuRN61085965000062180514PEDIDO-18/20216304'
      ).calculate()
    ).toBe('3581');
  });
  test('value', () => {

    const crc = new CRC('1234')
    expect(crc.value).toBe('1234');
  });

  test('numToHex', () => {
    expect(CRC.numToHex(1, 4)).toBe('0001');
    expect(CRC.numToHex(1)).toBe('0001');
    expect(CRC.numToHex(18)).toBe('0012');
  });
});
