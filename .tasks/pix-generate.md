# Trazer a pixjs para a lib como classe `Pix`

Origem: `../pixjs` (fora da lib, com `.git` próprio). Destino: `src/pix.ts` na branch `pix`.
A `Pix` substitui o `PixCopyPaste` e usa o `CRC` e a `PixKey` da lib.
Ela segue o mesmo padrão do CIB: o construtor valida, há `Pix.isValid()`, `Pix.checksum()`,
`Pix.generate()` e `Pix.parse()`, e não há `Pix.fake()`.

## Decisões (04/12/2026)

- **B1.** A `Key` da pixjs não vem para a lib. A chave é tratada pela `PixKey`.
- **B2 / D1.** O txId é opcional na entrada do `generate()`. Quando não é informado, a geração usa `***`, e o campo `62-05` sempre sai no código. Teste feito nos bancos em 05/12/2026 (ver "Teste do txId nos bancos").
- **B3.** A geração usa só ASCII: tira os acentos e o que não for ASCII visível, e só isso. Espaços e maiúsculas/minúsculas ficam como vieram (`João da Conceição` vira `Joao da Conceicao`). Trocar espaço por `_` e pôr tudo em maiúsculas, como o BB faz, é exagero (decidido pelo usuário em 05/12/2026). Os Pix reais mostram que os bancos aceitam espaço e minúsculas (ver abaixo).
- **B4.** O `Fields` é a fonte da verdade e deve ser mantido atualizado. Regra que é uma função complexa fica fora da lista, como `txId`. Regra simples fica inline. Valor: no máximo 13 caracteres, e entrada vazia ou só com espaços faz o campo ser omitido. O cálculo do valor (`toFixed(2)`) continua exatamente como está.
- **B5.** O limite de 77 caracteres vale para qualquer chave, e quem aplica é o `Fields`. A descrição ocupa o espaço que sobrar dos 99 do campo 26.
- **B6.** O início (`000201`) e o final (`6304` + CRC) são obrigatórios. A ordem dos campos do meio foi testada nos bancos (ver "Teste de ordem dos campos").
- **B7.** O construtor valida, no mesmo padrão do CIB.
- **B8.** Os erros passam a ser exceções da lib (`ValidationBRError`), e as mensagens precisam ser melhoradas.
- **B9.** O CEP usa a classe `CEP` da lib.
- **B10.** A lista de campos não ganha marcação de entrada. A interface do `generate()` é escrita à mão, seguindo o `Fields`.
- **D2.** O `Pix.checksum(value)` recebe o código sem os 4 caracteres do CRC (terminando em `6304`) e devolve o CRC. O pattern base confere esse formato.
- **D3.** O `PixCopyPaste` fica `@deprecated` por enquanto e será removido depois.
- **D4.** Pix dinâmico (`26-25`, com URL) só é lido, validado e decodificado pelo `parse()`. Ele não é gerado.

## Pix reais de referência (`../pixjs/examples`, conferidos em 05/12/2026)

São códigos gerados em bancos e apps e validados pelo usuário no app do banco: BB (estático e
dinâmico), Cosern (estático e dinâmico do Itaú), Nubank e PicPay. Os 6 passam na validação da
pixjs, e as 4 chaves dos estáticos são reconhecidas pela `PixKey` com o mesmo `value`. Devem virar
casos de teste da `Pix` na lib.

- Os textos estão todos em ASCII, o que confirma a B3. Cada um trata o espaço de um jeito: o BB troca por `_` e põe tudo em maiúsculas, o PicPay remove (`SaoPaulo`), e o Nubank e a Cosern mantêm o espaço e o `-`.
- Todo estático tem txId com letras e números, de 7 a 24 caracteres. O `***` só aparece nos dinâmicos. Nenhum exemplo confirma um estático sem txId, então o teste da B2 continua pendente.
- O campo `62-50` (system) só aparece no estático da Cosern. Ele é opcional.
- O campo `01` só aparece nos dinâmicos, com o valor `12`.
- O GUI vem em minúsculas em 5 dos 6, então a leitura precisa aceitar maiúsculas e minúsculas.
- O único CEP (Nubank, `05409000`) tem 8 dígitos e é compatível com a classe `CEP`.
- Todos começam em `000201` e seguem a ordem padrão dos campos.

## Teste do txId nos bancos (05/12/2026)

Dois Pix estáticos, os dois com uma chave CPF real (não registrada aqui) e sem valor:

- **A**: `62-05` = `***` (mais o `62-50` system).
- **B**: sem o campo 62.

| App | A (`***`) | B (sem 62) |
|---|---|---|
| Banco do Brasil | leu | leu |
| Nubank | leu | leu |
| InfinitePay | leu | leu |
| Mercado Pago | leu | rejeitou ("não é possível pagar com esse QR code") |
| Inter | leu | rejeitou ("QR code não é válido") |
| PicPay | leu | rejeitou |
| PagBank | leu | rejeitou |
| Efí | leu | rejeitou |

Conclusão: o A foi aceito pelos 8 apps, e o B foi rejeitado por 5 dos 8. Na prática, o `62-05` é obrigatório. Por isso a geração sempre escreve `***` quando o txId não é informado e nunca omite o campo 62.

Leitura (`parse()`/`isValid()`): decidido em 05/12/2026 que um código sem `62-05` (ou sem o campo 62) continua válido. A lib segue o manual, e não o banco mais rígido. A obrigatoriedade prática vale só para a geração.

## Teste de ordem dos campos (05/12/2026)

- Códigos de controle E (começa no 26, antes do `000201`) e G (`6304`+CRC antes do 62): o Nubank rejeitou os dois. Isso confirma que o início e o final são obrigatórios.
- Para o usuário não fazer Pix para si mesmo, os testes de ordem usaram a chave CPF de outra pessoa (não registrada aqui): C3, D3 e F3. Em `test/pix.spec.ts`, os mesmos formatos são remontados com dados fictícios.

| App | C3 (52 a 60 embaralhados) | D3 (26 depois de 59/60) | F3 (62: 50 antes do 05) |
|---|---|---|---|
| Banco do Brasil | leu | rejeitou | leu |
| Nubank | leu | leu | leu |
| Mercado Pago | leu | rejeitou | leu |
| Inter | leu | leu | leu |
| PicPay | leu | leu | leu |
| InfinitePay | leu | leu | erro de segurança (provável limite de leituras, inconclusivo) |
| Efí | leu | leu | leu |

Conclusão: os campos do meio podem estar em qualquer ordem, inclusive dentro do 62, com uma exceção prática: o 26 (conta) depois de nome e cidade foi rejeitado por 2 dos 7 apps. A geração sempre segue a ordem da `Fields.LIST`, que é a ordem padrão.

Decidido em 05/12/2026:

- A leitura aceita os campos do meio em qualquer ordem.
- Sem `trim()`: um código com espaço antes ou depois é rejeitado, assim como no CIB (`CIB.isValid(' A3N8Z4F-Y')` é `false`). A `Pix` segue o padrão estrito adotado a partir do CIB.
- O código não é normalizado. O `value` fica exatamente como foi recebido, e não existe getter `normalized`. Reordenar exigiria recalcular o CRC e criaria um código que o emissor nunca gerou. Quem comparasse os dois veria um código diferente e poderia suspeitar de fraude. A versão organizada já é o retorno do `parse()`, com os campos separados.

## Privacidade (decidido em 05/12/2026)

- Nenhuma chave, nome, CPF, telefone ou e-mail usado nos testes manuais pode aparecer no repositório: nem em código, nem em teste, nem em task. Nos testes, use `fulano@exemplo.com` e dados fictícios (`123.456.789-09`, `11.222.333/0001-81`, `+55 (11) 9 8765-4321`, `Fulano de Tal`).
- Por isso, os Pix reais do BB (que tinham a chave e o nome do usuário) não entraram nos testes. Os de empresas (Cosern, Nubank, PicPay e Stone) entraram.
- O histórico do git anterior a esta mudança ainda tem o e-mail do usuário em testes antigos. O histórico não foi reescrito.

## Chave aleatória (EVP)

- A chave aleatória do Pix é um UUID v4. Isso foi conferido pelo usuário na documentação do Pix. A classe `UUID` também só aceita v4.

## CPF ou telefone? (registrado em 05/12/2026)

- Um texto de 11 dígitos pode ser, ao mesmo tempo, um CPF válido e um celular sem `+55` (DDD + 9 dígitos). O usuário estima que existam mais de 6 milhões de casos assim. A `PixKey` testa o CPF primeiro, então quem tem um celular nessa situação e digita a chave sem `+55` receberia na chave errada.
- A `PixKey` não muda. Para gerar sem ambiguidade, o `Pix.generate()` já aceita a instância do tipo certo (`new Phone(...)`, `new CPF(...)`). A página da documentação pergunta o tipo da chave e cria a instância correspondente, em vez de adivinhar.
- Pendente: descobrir como o BC trata essa ambiguidade no DICT.

## Página da documentação (pedido de 05/12/2026)

- A página do Pix na documentação (`validation-br/docs`) é diferente das outras: mostra logo de cara um formulário para a pessoa criar o próprio Pix estático.
- As 2 abas existentes continuam, mas a principal é a de gerar. A outra valida um código colado.
- O formulário tem: tipo da chave (CPF, CNPJ, e-mail, telefone ou chave aleatória), chave, nome, cidade, CEP, valor, descrição, txId e uso único. Na pixjs não havia txId (era gerado um número aleatório); aqui ele é um campo do formulário.
- Ao gerar, mostra ao lado o QR code e o código copia e cola, com um botão de copiar.
- O texto da página usa palavras-chave como "gere seu Pix estático grátis", "Pix gratuitamente", "crie um Pix para usar na sua loja" e "receba com Pix sem pagar".
- A página tem uma imagem que mostra como o código é montado (ID + tamanho + valor, campos do exemplo e cálculo do CRC): `public/diagrams/pix-brcode-structure.svg`. O código de exemplo usa `fulano@exemplo.com`.
- A última seção é `## Referências`, com links oficiais (BC, manual do BR Code, API Pix, EMVCo). Isso vale como padrão para todas as páginas da documentação (pedido de 05/12/2026).
- Enquanto a versão com `Pix` não é publicada no npm, a documentação usa a lib local só no `npm run dev` (alias do Vite). O build da Vercel continua usando o npm.

## Implementação (05/12/2026, branch `pix`)

- `src/pix.ts`: classe `Pix` (construtor estrito, `isValid`, `parse` estático e de instância, `checksum`, `generate`, `redact`) e os tipos `PixGenerateInput` e `PixParsed`.
- `src/_helpers/pix-fields.ts`: `PixFields` (a `Fields` da pixjs), com a lista de campos, a geração e a leitura. Os nomes dos campos estão em português e com o id, por exemplo `Nome do recebedor (59)`.
- `src/_exceptions/ValidationBRError.ts`: `RequiredFieldException`, `FieldTooLongException` e `InvalidFieldException`. Estendem `EmptyValueException`, `TooLongException` e `InvalidFormatException`, respectivamente.
- `isPix`, `pixSchema` e o subcaminho `validation-br/pix`. `PixCopyPaste`, `isPixCopyPaste` e `pixCopyPasteSchema` ficaram `@deprecated`.
- Testes: `test/pix.spec.ts` (Pix reais de empresas, testes de ordem, leitor e CRC independentes) e `test/fixtures/pix-payloads.ts` (as 86 referências da pixjs, menos 1, com os dados pessoais trocados por fictícios; as mudanças de comportamento estão marcadas com `LIB:`).
- Decisões da lib, documentadas no readme (seção "Decisões da lib"):
  - txId opcional: sem ele, a geração usa `***`; um `***` informado explicitamente tem o mesmo efeito;
  - valor zero (número ou texto, `"0"` ou `"0.00"`) é omitido, e o pagador informa quanto pagar;
  - CEP só como texto ou instância de `CEP`; como número é rejeitado, porque o número apaga o zero à esquerda (decidido pelo usuário);
  - a chave não passa pela conversão para ASCII, porque mudar uma letra mudaria o recebedor (todos os tipos da `PixKey` já são ASCII);
  - o UUID v1 da referência pixjs foi trocado por um v4.

## Mudanças de comportamento em relação à pixjs

- Com a `PixKey`, uma chave e-mail ou EVP em maiúsculas sai em minúsculas. Os casos da pixjs que esperam `FINANCEIRO@EMPRESA.COM` e um UUID em maiúsculas precisam ser atualizados.
- Uma chave inválida (por exemplo `abc` ou o CPF `111.111.111-11`) passa a gerar erro.
