# Levar o padrão do CIB para os outros documentos

Pedido de 05/12/2026. Branch `dev` (pasta principal da lib).

## O padrão do CIB

1. O construtor confere o formato no texto exatamente como chegou (`_matches`), depois limpa (`_normalize`) e por fim confere o dígito verificador ou a regra do documento (`_check`).
2. `_matches` só aceita texto e usa um regex estrito: separadores só nas posições aceitas e nada de `trim()`. Espaço antes ou depois do número torna o valor inválido.
3. Formato errado lança `InvalidFormatException`; dígito errado lança `InvalidChecksumException`.
4. `static isValid(value)` faz os mesmos passos sem lançar exceção. As funções `isX()` do index chamam `X.isValid()`.
5. `generate()` cria um valor válido aleatório; `fake()` fica `@deprecated` e chama `generate()`.

## Decisões do usuário (05/12/2026)

1. Aceito mudar o comportamento: uma classe de validação não aceita valor fora do padrão, e espaço antes ou depois de um número de documento não é válido. Os testes são ajustados.
2. Erros seguem o CIB: vazio, curto, longo e formato errado viram `InvalidFormatException` (antes eram `EmptyValueException`, `TooShortException` e `TooLongException`).
3. `Certidao.validate()` e `CarPlate.validate()` são públicos: ficam `@deprecated` e passam a chamar o `isValid()`.
4. `fake()` fica `@deprecated` em todas as classes. O padrão agora é `generate()`.
5. Formatos:
   1. CNH: aceita só números, só com hífen (`000000000-00`) ou com pontos (`000.000.000-00`). Falta confirmar o padrão oficial.
   2. Título de eleitor: o documento usa espaços; os pontos também são aceitos.
   3. Certidão: espaços, pontos e hífen entre os grupos.
   4. Boleto: a linha digitável da FEBRABAN tem ponto no meio dos campos 1, 2 e 3 (`23790.12345 60000.123456 ...`).
   5. Telefone: é o menos padronizado. Remove parênteses, hífen e espaços já no começo, sem exigir formato; se depois disso sobrar algo fora do padrão, rejeita.

## Commits e versões (decidido pelo usuário, não commitar até ele mandar)

- **2.4.0**: formatos estritos (`_matches`, `_normalize`, `_check` no construtor, `value` limpo).
- **2.5.0**: `isValid()` em todas as classes e as funções `isX()` usando `X.isValid()`; `validate()` público vira `@deprecated`.
- **2.6.0**: `generate()` em todas as classes; `fake()` vira `@deprecated`.
- O resto (testes, readme, docs) entra no commit da etapa a que pertence.
- Ao terminar, deixar o trabalho sem commit. Os patches de cada etapa ficam em `.temp/` para montar os 3 commits depois.

## Bug corrigido junto

Em CNH, CAEPF, PIS, Renavam, título de eleitor, NUP17, certidão e processo judicial, o `value` guardava caracteres que só eram removidos na conferência do dígito (`new CNH('771/03745603').value` era `'771/03745603'`). Com o padrão do CIB, o `value` sai sempre limpo.
