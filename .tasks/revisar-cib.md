# Revisar o validador do CIB (antigo `CBISinter`)

## Contexto

O validador do Cadastro Imobiliário Brasileiro nasceu com o nome errado. `CBISinter` mistura duas coisas:

- **CBI**: inversão de letras. A sigla oficial é **CIB**.
- **Sinter**: é o sistema que gera e mantém o código (SINTER, Sistema Nacional de Gestão de Informações Territoriais), não o nome do documento. Nenhum outro validador da lib leva o nome do sistema emissor (`CPF`, `CNPJ`, `CNH`...).

Base: [INVESTIGACAO_CIB.md](../INVESTIGACAO_CIB.md) (pesquisa feita fora do ambiente, **nenhum item conferido no texto integral das normas**; confiança Alta/Média/Baixa conforme a seção 2 do briefing).

> **Decisão tomada:** o nome certo é **CIB** ("CBI" é o erro). Esta task usa **CIB** em tudo.

## Estado (04/12/2026)

- **Feito na lib:** classe `CIB` (`src/cib.ts`) com os dois ramos do dígito verificador, regex de formato, `generate()` e `fake()` deprecated, e 221 testes. `CBISinter`, seu teste e todas as referências foram removidos (índice, schema, `package.json`, testes, readme e changelog). O estático público que devolve boolean sem lançar erro se chama **`CIB.isValid()`** (decisão do usuário, 04/12/2026, para não colidir com o `validate()` de instância); `isCIB` usa esse método, sem `try/catch`.
- **Ajustes do usuário em 04/12/2026 (conferidos):** os passos privados do `CIB` ganharam prefixo `_` (`_matches`, `_normalize`, `_check`, `_checksumNumeric`, `_checksumCrockford`); o `CIB` não tem mais `normalize()` e `validate()` de instância, e o construtor chama os passos estáticos direto; na `Base` foram removidos os `normalize()` e `validate()` abstratos, então nenhuma classe é mais obrigada a implementá-los (as outras 20 ainda os implementam). Testes 1347 verdes, cobertura de `cib.ts` 100%, `tsc` e `eslint` limpos.
- **Sobras do `src/cib.ts`: corrigidas pelo usuário (conferido em 04/12/2026, não citar de novo).** O bloco `validate()` comentado saiu, e o JSDoc usa os nomes com `_`. A nota sobre as flags `g`/`y` não voltou; a regex só usa a flag `i`, então não há risco hoje. A regra segue valendo em "Cuidados que seguem valendo".
- **Mudanças só de comentário (usuário, 04/12/2026):** `src/email.ts` ganhou o JSDoc de `isEmail`; `src/_helpers/utils.ts` perdeu o exemplo errado de `sumElementsByMultipliers` que passava string como multiplicador. Sem efeito no código.
- **Pendente:** repositório `docs` (o site consome a lib pelo pacote **publicado**, `validation-br-v2: npm:validation-br@^2.0.0`; renomear lá só depois de publicar, senão exemplos e demonstração ao vivo apontam para API que ainda não existe no npm). O rebuild do `dist` foi feito em 04/12/2026.
- **Prazo de implementação** (informado pelo usuário): 2027; os estados já se preparam. O texto do art. 266 da LC 214 segue sem leitura direta.

## Pesquisa confirmada (01/12/2026)

Legenda: **[P]** = li o texto da fonte primária; **[S]** = só resumo de busca ou de modelo, conferir antes de publicar.

### O que é o CIB

- **[P]** Decreto 11.208/2022, art. 1º: dispõe sobre o Sinter e sobre o "Cadastro Imobiliário Brasileiro - CIB". Art. 4º, caput: "O CIB é um banco de dados integrante do Sinter, no qual serão inscritas as unidades imobiliárias e os BICE". Parágrafo único: o código é um identificador unívoco atribuído pelo Sinter a cada imóvel, válido no território nacional, com sete caracteres alfanuméricos e um dígito verificador, no formato `AAAAAAA-D`. Art. 6º, IX: compete à Receita "administrar o CIB". Art. 12: "Fica revogado o Decreto nº 8.764, de 10 de maio de 2016." <https://www.planalto.gov.br/ccivil_03/_ato2019-2022/2022/decreto/d11208.htm>
- **[P]** LC 214/2025, art. 59, § 1º, III: "de imóveis rurais e urbanos, o Cadastro Imobiliário Brasileiro (CIB)." Sem nota de alteração nesse dispositivo. <https://www.planalto.gov.br/ccivil_03/leis/lcp/lcp214.htm>
- **[P]** O Sinter é "um sistema de gestão pública que integra os dados cadastrais, geoespaciais, fiscais e jurídicos" de imóveis (Decreto 11.208, art. 2º, mesma URL).
- **[S]** IN RFB 2.030/2021, art. 4º, citado pelo IRIB: "código identificador unívoco, denominado código CIB", com "a estrutura 'AAAAAAA-D'". O IRIB diz ainda que o art. 5º afasta qualquer direito de propriedade/posse e que o art. 18 faz o código CIB substituir o NIRF. Texto integral no DOU: <https://www.in.gov.br/en/web/dou/-/instrucao-normativa-rfb-n-2.030-de-24-de-junho-de-2021-328221269> (não aberto). Fonte do IRIB: <https://www.irib.org.br/instrucao-normativa-rfb-n-2-030-de-24-de-junho-de-2021/>
- **[S]** O Sijut (normas.receita.fazenda.gov.br) só devolve JavaScript, então a vigência da IN 2.030 não foi conferida.

Conclusão: o nome é **Cadastro** Imobiliário Brasileiro, o CIB é o banco de dados, e o identificador de cada imóvel é o **código CIB**. Nenhuma norma lida diz "Código Imobiliário Brasileiro".

### Algoritmo do dígito verificador [P]

Fonte: manual da DOI, seção 4 "Regra de formação e cálculo do dígito verificador do código CIB", págs. 35-36 (li as páginas do PDF). <https://www.gov.br/receitafederal/pt-br/centrais-de-conteudo/publicacoes/manuais/doi/doi-importacao.pdf>

- "O Código CIB é composto por sete caracteres alfanuméricos acrescido de um dígito verificador (DV) também alfanumérico. O código utiliza a base 32 proposta por Douglas Crockford, com a exclusão dos caracteres I, i, L, l, O, o, U e u." (**o manual cita Crockford**, ao contrário do que o briefing dizia)
- Decode: aceita maiúsculas e minúsculas; `I`/`L` valem 1, `O` vale 0, `U` e caracteres especiais não são aceitos. Encode: só maiúsculas. O hífen só particiona o código e é ignorado no decode. A tabela de valores é a de Crockford (`0-9`, `A=10` ... `Z=31`, sem I, L, O, U), igual à da lib.
- "O cálculo do dígito verificador será diferente a depender dos caracteres originais serem exclusivamente numéricos ou não."
- **Só numéricos:** "o mesmo algoritmo utilizado para o Nirf, segundo a regra do Módulo 11. Cada caractere é multiplicado pela sequência de fatores 8, 7, 6, 5, 4, 3 e 2, considerando a posição da esquerda para a direita. A soma dos produtos é dividida por 11 e o DV será a diferença entre 11 e o resto da divisão. Observa-se que, quando o resto da divisão for 0 ou 1, o DV calculado é 0."
- **Não numéricos:** pesos `4, 3, 9, 5, 7, 1, 8` da esquerda para a direita, soma dividida por 31, e o resto é o valor do caractere do DV (módulo 31, como a lib já faz).

**Divergência com a lib:** `CBISinter.checksum` aplica o módulo 31 a todo código. Para códigos só numéricos o resultado está errado (conferido com script):

| Base | Manual (módulo 11) | Lib atual (módulo 31) |
|---|---|---|
| `9999999` | `4` | `Q` |
| `0000001` | `9` | `8` |
| `1234567` | `9` | `Y` |

Além de errar o valor, a lib devolve **letra** onde o DV numérico do NIRF é sempre um dígito. O restante (alfabeto, normalização, módulo 31 e pesos para códigos mistos) está correto: `A3N8Z4F` dá `Y` e `41DNR43` dá `3`.

### Casos de teste para `test/cib.spec.ts`

| Base | DV | Fonte |
|---|---|---|
| `A3N8Z4F` | `Y` | manual DOI, pág. 36 (soma 619, resto 30) [P] |
| `J7DNF01` | `S` | manual DOI, pág. 34: "Preenchimento correto: J7DNF01S" (conferi: soma 428, resto 25) [P] |
| `9999999` | `4` | último NIRF numérico "9.999.999-4" (CAFIR [S]; o cálculo do módulo 11 confere) |
| `0000001` | `9` | primeiro NIRF "0.000.001-9" (CAFIR [S]; o cálculo confere) |
| `41DNR43` | `3` | exemplo atual da lib, módulo 31 confere |

Adicionar também casos negativos: `A3N8Z4F-Y` com `-` e em minúsculas (`a3n8z4f-y`, **aceito**, vira `A3N8Z4FY`), `I`/`L`/`O`/`U` **rejeitados** (em maiúscula e minúscula), entradas com ponto, espaço, hífen duplo ou quebra de linha **rejeitadas**, e um código numérico com o DV calculado pelo módulo 31 (deve falhar).

### Pontos abertos do algoritmo

- **O teste "só números" olha a base de 7 caracteres, nunca o código com DV.** O manual usa "caracteres originais" 5 vezes (págs. 35-36) e a pág. 35 fixa o sentido: "particionar o código entre os caracteres originais e o dígito verificador". Um código misto pode ter DV numérico (`41DNR433`); testar a string inteira aplicaria o módulo 11 por engano. Cobrir isso em teste.
- **Decisão (usuário, 02/12/2026): `I`, `L`, `O` e `U` são REJEITADOS, em maiúscula ou minúscula.** O manual (pág. 35) manda *tratar* `I`/`L` como `1` e `O` como `0` no decode ("serão tratadas como numeral 1", "será tratada como o numeral 0") e só recusa o `U`; a lib escolhe ser mais estrita que o decode do manual, porque o Sinter só emite o alfabeto de saída (encode) e um validador que aceita `O` dá falso positivo e deixa o dado sujo ir para o banco. Segundo o usuário, a conversão do manual é uma tolerância para quem lê um código escrito à mão (cadastros antigos do NIRF eram preenchidos a lápis); isso é interpretação dele, o manual só diz que a exclusão evita a confusão com 0 e 1. A página do Cafir (Receita) repete a frase "O código utiliza a base 32 proposta por Douglas Crockford, com a exclusão dos caracteres I, i, L, l, O, o, U e u". Implementação de referência de terceiros que rejeita: <https://cafir.com.br/validar-cib/?cib=OOO1234-3> → "O número tem um caractere que não existe no CIB. As letras I, L, O e U não são usadas." (site de terceiros, não oficial; não aberto por mim, mensagem transcrita pelo usuário). **Efeito:** o caso `OOO1234` deixa de existir (nenhuma letra proibida chega ao `checksum`), então não há dúvida sobre "decidir antes ou depois do decode". `checksum()` público deve lançar `InvalidFormatException` para `I`/`L`/`O`/`U`, em vez de convertê-los; `Crockford.charToInt` e `Crockford.normalize` deixam de converter `I`/`L`/`O`. Testes: `OOO1234-3` rejeitado, `OOO1234-Q` rejeitado, `CIB.checksum('OOO1234')` lança erro. O que `normalize()` ainda aceita está decidido na seção "Validação estrita e regex do CIB".
- O DV de código numérico é sempre dígito `0-9` (a fórmula `11 − resto` com resto 2..10 dá 1..9, e resto 0/1 dá 0). Já o DV de código misto pode ser qualquer um dos 31 símbolos até `Y`, nunca `Z`.
- **Prioridade do ramo numérico, que a lib não implementa.** (O módulo 11 está certo; falta a classe usá-lo.) Segundo a página do Cafir **[S]**, os NIRF numéricos passaram a valer como CIB e a emissão alfanumérica só começa depois do último numérico (`9.999.999-4`). Ou seja, hoje só circulam códigos numéricos, e é exatamente o caso em que a lib calcula o dígito errado. Os casos de teste numéricos (`9999999-4`, `0000001-9`) são os mais importantes da lib.
- Os quadros "CIB 1" e "CIB 2" do CAFIR são imagens e não foram lidos; o manual da DOI já traz a tabela completa.

### Prazos e implantação (referências para o site) [S]

Nada abaixo foi lido na fonte primária. Só usar no site depois de conferir:

- LC 214/2025, art. 265 (inscrição de imóveis urbanos e rurais no CIB) e art. 266 (prazos de 12 meses para capitais e DF e de 24 meses para demais municípios e órgãos estaduais). O servidor do Planalto cortou o texto antes desses artigos. Pistas: <https://www.legjur.com/legislacao/art/lec_00002142025-266>, <https://cbic.org.br/reforma-tributaria-entenda-o-cadastro-imobiliario-brasileiro-cib-e-os-impactos-para-a-construcao/>
- Há divergência de datas entre fontes secundárias (jan/2026 e jan/2027; 31/12/2025 e 31/12/2026 numa nota da AMM; ago/2027 no Migalhas). **Não publicar data de prazo sem o texto do art. 266.**
- IN RFB 2.275, de 15/08/2025 (DOU de 18/08): regulamenta o CIB e o compartilhamento de dados pelo Sinter; obriga cartórios a integrar o Sinter e enviar dados logo após cada ato; descumprimento pode ser comunicado ao CNJ. Texto: <https://www.normaslegais.com.br/legislacao/instrucao-normativa-rfb-2275-2025.htm> (agregador; ler o DOU). Análise: <https://www.migalhas.com.br/depeso/441583/reforma-tributaria-47-cib-e-a-instrucao-normativa-rfb-2-275-25>
- A LC 227/2026 altera outros dispositivos da LC 214 (nota "Redação dada pela LC 227/2026", art. 174). **Não há indício de que ela mude o art. 59**; a multa de 10 UPF segue sem confirmação.

### Referências sugeridas para o site e o post

1. Manual da DOI, seção 4 (algoritmo): link acima. Fonte principal da página técnica.
2. Decreto 11.208/2022, arts. 1º, 2º, 4º e 6º: definição de Sinter, CIB e código CIB.
3. LC 214/2025, art. 59, § 1º, III: base legal da obrigatoriedade.
4. Identificador do Cafir (Receita): histórico NIRF → CIB. <https://www.gov.br/receitafederal/pt-br/assuntos/orientacao-tributaria/cadastros/imoveis-rurais/identificador-do-cafir>
5. IN RFB 2.030/2021 (DOU): citar só depois de ler o texto integral.
6. Implementação de terceiros para comparar resultados (não oficial, indicada pelo usuário): <https://cafir.com.br/validar-cib/?cib=OOO1234-3>. Rejeita `I`, `L`, `O` e `U`. Usar como segunda opinião nos casos de teste, nunca como fonte da regra.

### O que ainda não foi confirmado

- Texto literal dos arts. 1º e 4º da IN RFB 2.030/2021 e sua vigência (Sijut é JavaScript; DOU não aberto).
- Arts. 265 e 266 da LC 214/2025 e os prazos exatos.
- Texto da IN RFB 2.275/2025 (só agregadores e análises).
- Existência de serviço público de consulta do CIB (portal ou API), painel de adesão por município e situação das 27 capitais.
- Outras implementações públicas do cálculo para comparar com o manual.

## Validação estrita e regex do CIB

Discussão em andamento, conduzida dentro da task do CIB. Motivo: hoje o `is*` aceita lixo e o valor sujo pode ir para o banco. Conferido na lib: `isCPF` devolve `true` para `   74384681003   `, `743/846/810/03`, `.74384681003.` e para o CPF cercado de tab e quebra de linha, porque `normalize()` descarta espaço, `/`, `.` e `-` antes de validar. O `.value` da instância sai limpo, mas o `is*` só devolve booleano.

### Princípio

Estrito quer dizer **barrar caracteres errados**, não impor um jeito de escrever. Maiúscula e minúscula são a mesma letra, então a diferença de caixa não é sujeira. O que se barra é espaço, ponto solto, barra, hífen duplo, quebra de linha e letra fora do alfabeto.

### Decisões (usuário, 02/12/2026)

1. **Minúsculas são aceitas** (regex com a flag `i`). `a3n8z4f-y` passa e o objeto guarda `A3N8Z4FY`. Isso substitui a minha sugestão inicial de rejeitar.
2. **O `Z` no DV fica com o `checksum`.** A regex aceita `Z` na posição do DV (o resto máximo do módulo 31 é 30, então um DV `Z` nunca bate) e o cálculo recusa depois. Não usar `[…-Y]` no último caractere.
3. **A regex do CPF proposta precisa de correção** (ver abaixo), e o mesmo cuidado vale para qualquer classe com máscara.
4. `I`, `L`, `O` e `U` rejeitados (decisão da seção anterior).

### Regex do CIB

```ts
// Alfabeto de saída (encode) do manual da DOI: Crockford sem I, L, O e U
const C = '[0-9A-HJKMNP-TV-Z]'
const CIB_PATTERN = new RegExp(`^${C}{7}-?${C}$`, 'i')
```

Alternativa que não deixa a regex divergir do alfabeto: montar a classe com `Crockford.getAlphabet()`, que já exclui `I`, `L`, `O` e `U`: `new RegExp(`^[${A}]{7}-?[${A}]$`, 'i')`. As duas formas foram comparadas nos 36 caracteres `A-Z` e `0-9` e são equivalentes.

Comportamento conferido (sem a flag `i`; com ela, o que é minúscula passa):

| Entrada | Passa |
|---|---|
| `A3N8Z4F-Y`, `A3N8Z4FY`, `41DNR433`, `9999999-4` | sim |
| `OOO1234-3`, `A3N8Z4U-Y` | não |
| `A3N8Z4F--Y`, `A3N8Z4F-`, `A3N8Z4F-YY` | não |
| ` A3N8Z4F-Y`, `A3N8Z4F-Y` + quebra de linha, `A3N8Z4F Y`, `A3N8-Z4FY` | não |

Notas: em JavaScript o `$` não casa antes de uma quebra de linha final, então ela é rejeitada sem `\z`; os quantificadores são fixos, sem risco de backtracking caro.

### Regex do CPF (correção da proposta)

A proposta `/^\d{3}\.?\d{3}\.?\d{3}\.?\d{2}$/` tem dois problemas, ambos conferidos:

- o último separador deve ser `-`, não `.`: `123.456.789-09` **não** passa nela;
- cada `\.?` é opcional por conta própria, então a máscara pela metade `123456.789.09` passa.

Forma tudo-ou-nada: `/^(\d{11}|\d{3}\.\d{3}\.\d{3}-\d{2})$/` (aceita `12345678909` e `123.456.789-09`, rejeita `123456.789-09`). O CIB não tem o problema, porque só tem um separador opcional.

### Decisões de arquitetura (usuário, 02/12/2026)

Valem para os 21 documentos. O CIB é o piloto, mas só se implementa depois da discussão.

- **E1. Tudo estrito, sem parâmetro `strict`.** A lib funciona como validador: `"  0987654321   "` não é aceito. Pode virar parâmetro no futuro se aparecer necessidade; hoje não é necessário.
- **E2. O value object também é estrito.** O construtor só aceita o valor limpo (sem pontuação) ou o valor com a máscara padrão. Quem precisa de tolerância limpa o dado antes (front, importação).
- **E3. Erro de formato: mantém `InvalidFormatException`** (já existe, mensagem fixa `'Formato inválido'`). Não se cria `InvalidPatternException`. Se a mensagem passa a citar a máscara (`O valor precisa seguir o formato ${mask}`) ou continua fixa: ver P2.
- **E4 (revisto). `Base.matches()` existe** e é o passo padrão de formato: testa o valor contra o `_pattern` do documento e lança `InvalidFormatException`. Voltou porque, sem o `clearValue` aplicando a regex (E12 cancelado), todos os 21 documentos passam pelo mesmo caminho. Documento com caso especial sobrescreve o método (como `mask()` quando `_mask` é nula). O documento declara o seu `_pattern` (E7).
- **E5 (substituído por E14).** A ideia de `normalize()` chamar o `clearValue` foi trocada pelo `normalize()` padrão da `Base`.
- **E6. `Base.check()`: descartado por enquanto.** O construtor do documento chama `matches()`, `normalize()` e `validate()` em sequência. Se a repetição incomodar, a ideia volta.

- **E7. Cada documento declara o seu `_pattern` explícito, escrito uma vez.** Não se deriva da `_mask`: a regex nunca muda, então não se gasta cálculo para gerá-la, e `_mask` e `_pattern` ficam independentes.
- **E8. Mensagem do erro de formato continua `Formato inválido`** (a `InvalidFormatException` não muda).
- **E9. A regex vem antes de qualquer limpeza e continua necessária.** São coisas diferentes: a regex olha o formato da string original; limpar e calcular o dígito vêm depois. O erro antigo era limpar antes de validar o formato.
- **E10. `.value` do CIB sai em maiúsculas e sem hífen** (`A3N8Z4FY`), e `.mask()` devolve `AAAAAAA-D`. O `normalize()` segue esse padrão.
- **E11. Posts do blog podem ser editados direto**, sem nota de errata.

- **E12 (cancelado por E14).** O `clearValue` com segundo overload para receber a regex não será usado. Ele fica só para o `Mask` (`fillZerosAtLeft`, `trimAtRight`).

- **E13. Valor vazio no modo regex cai em `InvalidFormatException`**, sem checagem especial de vazio. Quem escolhe o modo regex aceita que o erro muda; ajustam-se os testes. As mensagens `TooLong`/`TooShort` só existem no modo de opções.
- **E14. Forma (i): três passos separados.** `matches()` (Base, usa `_pattern`, lança `InvalidFormatException`), `normalize()` (Base, concreto, remove os separadores; o filho estende com `super.normalize()` e acerta a caixa, ex.: o CIB passa para maiúsculas) e `validate()` (só o dígito verificador, mais `checkRepeatedSequence` onde o documento precisa). O construtor do documento chama os três nessa ordem. O `validate()` não limpa o valor e não lança erro de formato. `Base.check()` segue descartado (E6).
- **E15. Os passos são detalhe privado de cada documento; a `Base` não obriga `normalize()` nem `validate()` (decisão do usuário, 04/12/2026).** Não faz sentido obrigar métodos `protected` que ninguém chama de fora. **E4 e E14 ficam superados** para o CIB (que usa passos estáticos privados). As outras 20 classes mantêm os seus `normalize()`/`validate()` até serem migradas. A garantia de comportamento (formato antes do dígito, valor sujo rejeitado) fica nos testes, não no tipo.

### Pendências

- **P7 (decidido: `CIB.isValid()`).** Passos como funções estáticas puras (variante do usuário). `matches(v): boolean`, `normalize(v): string` e `check(v): boolean` estáticos em cada documento, e `CIB.validate(v)` público, que devolve `boolean` sem lançar erro (tira o `try/catch` do `isCIB`). Na `Base`, um `static validate()` implementado uma vez, usando `this` como a classe filha, no mesmo padrão dos stubs `static checksum()` e `static fake()` ("Should implement on child"). O construtor do documento chama os mesmos três passos. Correções do exemplo dado: `super(...)` antes de `this`; `value` é getter sem setter (usar `_value`); passar o valor **normalizado** ao `check`; encadear `matches(v) && check(normalize(v))`. Custo: os 21 `normalize()`/`validate()` de instância viram estáticos; telefone (`parse()`) e chave Pix (estado) pedem cuidado. Proposta: piloto só no CIB. **Decidido em 04/12/2026: o público se chama `isValid`.**

Restam também as da fase 3 e 4 abaixo.

Não bloqueiam e ficam para as fases 3 e 4: a leitura do DOU para fechar a IN 2.030 e os arts. 265 e 266 da LC 214. Posts do blog: o rename aparece em quatro posts (`validation-br-2-0-lancamento`, `validadores-documentos-brasileiros-javascript`, `redact-ocultar-cpf-lgpd` e o próprio post do CIB). O usuário não vê preocupação: ninguém usa o CIB ainda, e o NIRF numérico é o que circula. Editar o nome direto.

Erros no exemplo de regex do CPF dado na conversa (`pattern: /\d{11}|\d{3}.\d{3}.\d{3}-\d{2}./`), a corrigir ao implementar:

- faltam `^` e `$`, e sem eles `abc12345678901xyz` casa;
- sem parênteses em volta da alternância, `^` e `$` valeriam só para um dos lados;
- os `.` sem barra casam qualquer caractere;
- o `.` solto no fim exigiria um caractere a mais;
- forma certa: `/^(\d{11}|\d{3}\.\d{3}\.\d{3}-\d{2})$/`.

Cuidados que seguem valendo: nunca usar as flags `g` ou `y` numa regex compartilhada; ao implementar, rodar a suíte inteira, porque testes que passam entrada suja vão quebrar; changelog com exemplos do antes e do depois.

## Fase 1 — Remover todos os vestígios de `CBISinter` (sem retrocompatibilidade)

Sem alias, sem re-export, sem aviso de depreciação. Decisão do usuário (04/12/2026): é correção de erro e mudança interna, **não cabe nova versão maior**; quem usa o nome errado corrige no próprio código. O nome errado não fica por causa de poucos usuários (o CIB ainda está em validação no país).

### Mapa de renomeação

| Antes | Depois |
|---|---|
| classe `CBISinter` | `CIB` |
| função `isCBISinter` | `isCIB` |
| arquivo `src/cbi_sinter.ts` | `src/cib.ts` |
| subcaminho `validation-br/cbi_sinter` | `validation-br/cib` |
| schema `cbiSinterSchema` | `cibSchema` |
| `test/cbi_sinter.spec.ts` | `test/cib.spec.ts` |

### Checklist (repositório `lib`)

- [x] `git mv src/cbi_sinter.ts src/cib.ts` e renomear a classe, o JSDoc e o `@doc` ("Código Imobiliário Brasileiro" vira "Cadastro Imobiliário Brasileiro"; tirar "no padrão SINTER" do título)
- [x] [src/index.ts](../src/index.ts): import (linha 20) e atalho `isCBISinter` (linha 54) viram `CIB` / `isCIB`; conferir se há re-export de classe
- [x] [src/standard-schema/index.ts](../src/standard-schema/index.ts): import (linha 4) e `cbiSinterSchema` (linha 44) viram `cibSchema`
- [x] [src/standard-schema/readme.md](../src/standard-schema/readme.md) linha 181: tabela de schemas
- [x] [package.json](../package.json) linha 42: chave `typesVersions` `cbi_sinter` vira `cib`; conferir também o campo `exports`, se houver entrada por subcaminho
- [x] ~~[src/_helpers/crockford.ts]~~ Mantido como está (decisão do usuário, 04/12/2026): o helper pode servir a outros usos; as mensagens "CIB/SINTER" ficam.
- [x] `git mv test/cbi_sinter.spec.ts test/cib.spec.ts` e renomear dentro; ajustar [test/index.spec.ts](../test/index.spec.ts) (linhas 19, 27, 149-151) e [test/standard-schema.spec.ts](../test/standard-schema.spec.ts) (linhas 12, 31, 309-312)
- [x] [readme.md](../readme.md): linha 5 (descrição), 169 (índice), 734-757 (seção), 908 e 922 (changelog; **não reescrever o histórico**, só acrescentar nota na nova versão)
- [x] Rebuild (`dist/` é gerado, não editar à mão) e conferir que `dist/**/cbi_sinter*` sumiu (04/12/2026: `npm run test:dual-build` OK em CJS e ESM; `dist` tem `cib.js` e `cib.d.ts`, e nenhum arquivo ou texto `cbi_sinter`/`CBISinter`)
- [x] Verificação final: sobraram só 3 linhas no changelog do readme (histórico, mantido de propósito) e a linha nova do changelog de 04/12/2026
- [x] Testes verdes (35 arquivos, 1347 testes); `tsc` cjs e esm sem erro. O `eslint` aponta 3 erros que já existiam e não são do CIB: `src/pix-key.ts` (linhas 150 e 160) e `test/standard-schema.spec.ts` (linha 231)

### Checklist (repositório `docs`, é um git separado em `../docs`)

Mesma renomeação, sem redirecionamento da URL antiga:

- [x] (05/12/2026; 301 de `/v2/cbi_sinter` para `/v2/cib` no `vercel.json`) `src/v2/cbi_sinter.md` vira `src/v2/cib.md`; título "CBI/SINTER" vira "CIB"; corrigir `description`, texto do componente e `placeholder`
- [ ] `src/v2/.vitepress/v2.config.ts` linha 36: item do menu "CBI Sinter" vira "CIB", link `/v2/cib`
- [x] (05/12/2026; e criado `cib-numeric-check-digits.svg`, módulo 11) `src/public/diagrams/cbi-sinter-check-digits.svg` vira `cib-check-digits.svg` (e atualizar a referência em `cib.md`). O diagrama muda de novo se o algoritmo mudar na fase 2, então renomear já e regenerar depois
- [ ] `src/index.md` linhas ~451-469: card da home (`id`, `tag`, `title`, `details`, `href` e os trechos de código)
- [ ] `src/v2/fake.md`: referência ao `CBISinter.fake()`
- [ ] Posts do blog: `validadores-documentos-brasileiros-javascript.md` (linha 83), `validation-br-2-0-lancamento.md` (linhas 63, 71, 76), `redact-ocultar-cpf-lgpd.md` (linha 71). **Posts já publicados:** decidir se editam o trecho do código ou ganham nota de errata, já que descrevem a v2.0.0
- [ ] Post `cib-sinter-codigo-imobiliario-brasileiro.md` (+ capa `cib-sinter-...-cover.png`): renomear o slug para `cib-cadastro-imobiliario-brasileiro` só **depois** da fase 2, porque o conteúdo depende do algoritmo confirmado
- [ ] Ignorar `docs/.temp/` (rascunhos, não rastreado)

## Fase 2 — Revisar o algoritmo e a documentação (depende da pesquisa)

**Confirmado na seção "Pesquisa confirmada" acima:** o manual da DOI manda usar **módulo 11 (pesos 8..2)** quando os 7 caracteres são só números, e a lib aplica o módulo 31 sempre. É um bug real: a lib gera e aceita o DV errado em todo código numérico.

- [ ] Em `checksum()`, ramificar (dois métodos privados: um módulo 11 e um Crockford/módulo 31; o ramo numérico pode reaproveitar `sumToDV` e `sumElementsByMultipliers` de `src/_helpers/utils.ts`, que já aplicam a regra "resto 0 ou 1 dá DV 0"): se a base (já normalizada) for só `0-9`, usar módulo 11 com pesos `8,7,6,5,4,3,2`, DV = `11 − resto` (resto 0 ou 1 → `0`); senão manter o módulo 31 atual
- [ ] Documentar no JSDoc que `I`, `L`, `O` e `U` são rejeitados (decisão acima) e que o teste "só números" olha a base de 7 caracteres
- [ ] Reescrever o JSDoc do arquivo com os dois cálculos e os exemplos do manual (`A3N8Z4F-Y`, `J7DNF01-S`, `9999999-4`)
- [ ] Os exemplos `41DNR433` e `41DNR43` do readme, do site e do blog são mistos e estão **corretos** pelo módulo 31. Manter, mas acrescentar um exemplo numérico (`9999999-4`) para mostrar a regra diferente
- [ ] Copiar a tabela "Casos de teste" da seção de pesquisa para `test/cib.spec.ts`, incluindo os negativos
- [ ] `normalize()` e `Crockford`: parar de converter `I`/`L` em `1` e `O` em `0` (decisão acima) e rejeitar essas letras e o `U`. Atualizar `test/_helpers/crokford.spec.ts`, que hoje espera a conversão (linhas 6-26 e 56-61). O restante (minúsculas, hífen, ponto, espaço) segue a regex da seção "Validação estrita e regex do CIB": a entrada é barrada pela regex antes de qualquer normalização
- [ ] Ajustar a doc inline: "o DV nunca pode ser Z" vale só para códigos mistos; em códigos numéricos o DV é sempre um dígito `0-9`
- [ ] `fake()` hoje sorteia 7 caracteres de todo o alfabeto, então quase nunca gera um código só numérico (chance de 10^7/32^7, cerca de 0,03%). Garantir que gere os dois tipos, para exercitar os dois ramos do cálculo
- [ ] Revisar a máscara: `_mask = "0000000-0"` e o `redact()` (`A3***4F-*`) fazem sentido para um código alfanumérico? O manual diz que o hífen só separa a base do DV
- [ ] Revisar os erros lançados: hoje o construtor lança `InvalidChecksumException` até para formato inválido (tamanho errado, caractere proibido). Verificar se não deveria separar formato de checksum, como os outros validadores

## Fase 3 — Corrigir fatos na documentação

Correções vindas da investigação (valem para readme, páginas e posts):

- [ ] "Código Imobiliário Brasileiro" vira **Cadastro Imobiliário Brasileiro** (IN RFB 2.030/2021, art. 1º; LC 214/2025, art. 59). Nenhuma fonte oficial usa "Código"
- [ ] O identificador de cada imóvel é o "código CIB"; o CIB é o cadastro. A doc mistura os dois
- [ ] Citar a base legal: Decreto 11.208/2022 (arts. 1º, 2º, 4º, 6º e 12) e LC 214/2025, art. 59, § 1º, III, **já lidos** (ver "Pesquisa confirmada"). IN RFB 2.030/2021 e IN RFB 2.275/2025 só depois de ler o texto no DOU; arts. 265 e 266 da LC 214 idem
- [ ] A doc diz que o manual "usa Crockford"? Está certo: o manual da DOI (seção 4) cita a base 32 de Crockford. Atribuir à **seção 4 do manual da DOI**, não à IN
- [ ] **Não** publicar o prazo de obrigatoriedade (capitais em 2026, demais municípios em 01/01/2027) nem a multa da LC 227/2026 sem fonte primária: estão com confiança Média e Baixa
- [ ] A notícia da CATVE (01/12/2026) chama o CIB de "Cadastro de Imóveis Brasileiros", o que contradiz as fontes oficiais. Usar só como gancho, nunca como fonte do nome
- [ ] Deixar claro na doc que a validação é local (confere formato e DV) e **não consulta o SINTER**; o CIB não substitui a matrícula do cartório

## Fase 4 — Versão e post

- [ ] ~~Decidir o número da versão~~ Sem nova versão maior (decisão do usuário). Só definir quando publicar a correção (patch/minor conforme o `package.json`, hoje 2.2.0).
- [ ] Changelog no readme: o que mudou de nome e, se houver, o que mudou no cálculo do DV (quem validou códigos numéricos com a versão antiga pode ter aprovado ou reprovado códigos errados)
- [ ] Post sobre o CIB (blog, TabNews, dev.to): só escrever depois das fases 2 e 3, com as citações literais da norma e do manual

## Fora do escopo

- Retrocompatibilidade com `CBISinter` / `isCBISinter` / `validation-br/cbi_sinter` (decisão do usuário: remover completamente)
- Consulta online ao SINTER (a investigação não encontrou serviço público de consulta confirmado)

## Crockford público (05/12/2026)

- [x] `Crockford` exportado pelo `index` (`import { Crockford } from 'validation-br'`); continua sendo helper em `src/_helpers/` (correção do usuário). Pedido do usuário: "se a classe existe é para ser usada".
- O CIB rejeita I, L, O e U porque essas letras não existem no alfabeto e nunca são emitidas, e não por preferência da lib. A conversão de cadastros antigos (I/L → 1, O → 0) é feita com `Crockford.normalize()` antes de validar.
- A docs usa a beta.1, que não exporta o `Crockford`: os exemplos da página do CIB só rodam depois de publicar a próxima beta.
