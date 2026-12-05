import { CIB } from '../src/cib';
import { CBISinter } from '../src/cbi_sinter';
import { isCBISinter, isCIB } from '../src/index';
import { cbiSinterSchema, cibSchema } from '../src/standard-schema';

// Nomes antigos publicados até a 2.2.0. Continuam funcionando como apelidos depreciados.
describe('Apelidos depreciados do CIB', () => {
  const valid = CIB.generate().value;

  test('CBISinter é a própria classe CIB', () => {
    expect(CBISinter).toBe(CIB);
    expect(new CBISinter(valid)).toBeInstanceOf(CIB);
    expect(CBISinter.isValid(valid)).toBe(true);
  });

  test('isCBISinter() responde igual a isCIB()', () => {
    expect(isCBISinter(valid)).toBe(true);
    expect(isCBISinter(` ${valid}`)).toBe(isCIB(` ${valid}`));
  });

  test('cbiSinterSchema é o cibSchema', () => {
    expect(cbiSinterSchema).toBe(cibSchema);
  });
});
