<p align="center">
  <a href="https://validation-br.js.org">
    <img src="https://validation-br.js.org/logo-transparent.png" alt="validation-br" width="160" />
  </a>
</p>

<h1 align="center">validation-br</h1>

<p align="center">
  Validação de documentos brasileiros em JavaScript e TypeScript, sem dependências.
</p>

<p align="center">
  <a href="https://validation-br.js.org/v2/install"><img src="https://img.shields.io/badge/docs-v2%20(atual)-2ea44f?style=flat-square" alt="Documentação v2 (atual)" /></a>
  <a href="https://validation-br.js.org/v1"><img src="https://img.shields.io/badge/docs-v1%20(legada)-lightgrey?style=flat-square" alt="Documentação v1 (legada)" /></a>
</p>

<p align="center">
  <a href="#instalação">Instalação</a> ·
  <a href="#uso">Uso</a> ·
  <a href="#documentos">Documentos</a> ·
  <a href="#standard-schema">Standard Schema</a> ·
  <a href="#exemplos-de-integração">Exemplos de integração</a> ·
  <a href="#decisões-da-lib">Decisões da lib</a> ·
  <a href="#referências">Referências</a>
</p>

<p align="center">
  <a href="https://validation-br.js.org/v2/cpf">CPF</a> ·
  <a href="https://validation-br.js.org/v2/cnpj">CNPJ</a> ·
  <a href="https://validation-br.js.org/v2/cnh">CNH</a> ·
  <a href="https://validation-br.js.org/v2/caepf">CAEPF</a> ·
  <a href="https://validation-br.js.org/v2/pis-pasep">PIS/PASEP</a> ·
  <a href="https://validation-br.js.org/v2/renavam">Renavam</a> ·
  <a href="https://validation-br.js.org/v2/tituloEleitor">Título de eleitor</a> ·
  <a href="https://validation-br.js.org/v2/nup17">NUP17</a> ·
  <a href="https://validation-br.js.org/v2/judicial-process">Processo judicial</a> ·
  <a href="https://validation-br.js.org/v2/certidao">Certidão</a> ·
  <a href="https://validation-br.js.org/v2/cib">CIB</a> ·
  <a href="https://validation-br.js.org/v2/carplate">Placa</a> ·
  <a href="https://validation-br.js.org/v2/cep">CEP</a> ·
  <a href="https://validation-br.js.org/v2/uf">UF</a> ·
  <a href="https://validation-br.js.org/v2/postal-track-code">Rastreio dos Correios</a> ·
  <a href="https://validation-br.js.org/v2/boleto">Boleto</a> ·
  <a href="https://validation-br.js.org/v2/pix-key">Chave Pix</a> ·
  <a href="#pix">Pix Copia e Cola</a> ·
  <a href="https://validation-br.js.org/v2/email">E-mail</a> ·
  <a href="https://validation-br.js.org/v2/phone">Telefone</a> ·
  <a href="https://validation-br.js.org/v2/uuid">UUID</a>
</p>

# Instalação

```sh
npm install validation-br
```

Funciona com CommonJS e ES Modules. Quem vem da versão 1 deve ler o [guia de migração](https://validation-br.js.org/v2/migration).

# Uso

Para só saber se um valor é válido, use as funções do pacote principal, como `isCPF()` e `isCNPJ()`:

```js
import { isCPF, isCNPJ } from 'validation-br'

isCPF('906.259.666-51') // -> true
isCNPJ('55.585.709/0001-98') // -> true
```

Cada documento também tem uma classe, importada pelo seu submódulo:

```js
import { CPF } from 'validation-br/cpf'

CPF.isValid('906.259.666-51') // -> true, sem lançar exceção

const cpf = new CPF('906.259.666-51') // lança exceção se for inválido
cpf.value    // -> '90625966651'
cpf.mask()   // -> '906.259.666-51'
cpf.redact() // -> valor parcialmente oculto, para exibir com segurança

CPF.generate()          // -> um CPF válido aleatório
CPF.checksum('906259666') // -> '51'
```

Todas as classes seguem esse padrão. Mais detalhes em [objeto de valor](https://validation-br.js.org/v2/value-object), [redact](https://validation-br.js.org/v2/redact), [generate](https://validation-br.js.org/v2/generate) e [utilitários](https://validation-br.js.org/v2/utils).

# Documentos

| Documento | Função | Classe e submódulo | Documentação |
|---|---|---|---|
| CPF | `isCPF` | `CPF` de `validation-br/cpf` | [ver](https://validation-br.js.org/v2/cpf) |
| CNPJ (inclusive alfanumérico) | `isCNPJ` | `CNPJ` de `validation-br/cnpj` | [ver](https://validation-br.js.org/v2/cnpj) |
| CNH | `isCNH` | `CNH` de `validation-br/cnh` | [ver](https://validation-br.js.org/v2/cnh) |
| CAEPF | `isCAEPF` | `CAEPF` de `validation-br/caepf` | [ver](https://validation-br.js.org/v2/caepf) |
| PIS, PASEP, NIS e NIT | `isPIS` | `PIS` de `validation-br/pis-pasep` | [ver](https://validation-br.js.org/v2/pis-pasep) |
| Renavam | `isRenavam` | `Renavam` de `validation-br/renavam` | [ver](https://validation-br.js.org/v2/renavam) |
| Título de eleitor | `isTituloEleitor` | `TituloEleitor` de `validation-br/tituloEleitor` | [ver](https://validation-br.js.org/v2/tituloEleitor) |
| NUP17 (protocolo federal) | `isNUP17` | `NUP17` de `validation-br/nup17` | [ver](https://validation-br.js.org/v2/nup17) |
| Processo judicial | `isJudicialProcess` | `JudicialProcess` de `validation-br/judicial-process` | [ver](https://validation-br.js.org/v2/judicial-process) |
| Certidão (matrícula) | `isCertidao` | `Certidao` de `validation-br/certidao` | [ver](https://validation-br.js.org/v2/certidao) |
| CIB (Cadastro Imobiliário) | `isCIB` | `CIB` de `validation-br/cib` | [ver](https://validation-br.js.org/v2/cib) |
| Placa de veículo | `isCarPlate` | `CarPlate` de `validation-br/carplate` | [ver](https://validation-br.js.org/v2/carplate) |
| CEP | `isCEP` | `CEP` de `validation-br/cep` | [ver](https://validation-br.js.org/v2/cep) |
| UF | `isUF` | `UF` de `validation-br/uf` | [ver](https://validation-br.js.org/v2/uf) |
| Rastreio dos Correios | `isPostalTrackCode` | `PostalTrackCode` de `validation-br/postal-track-code` | [ver](https://validation-br.js.org/v2/postal-track-code) |
| Boleto | `isBoleto` | `Boleto` de `validation-br/boleto` | [ver](https://validation-br.js.org/v2/boleto) |
| Chave Pix | `isPixKey` | `PixKey` de `validation-br/pix-key` | [ver](https://validation-br.js.org/v2/pix-key) |
| Pix Copia e Cola | `isPix` | `Pix` de `validation-br/pix` | [ver abaixo](#pix) |
| E-mail | `isEmail` | `Email` de `validation-br/email` | [ver](https://validation-br.js.org/v2/email) |
| Telefone | `isPhone` | `Phone` de `validation-br/phone` | [ver](https://validation-br.js.org/v2/phone) |
| UUID | `isUUID` | `UUID` de `validation-br/uuid` | [ver](https://validation-br.js.org/v2/uuid) |

`isPixCopyPaste()` e a classe `PixCopyPaste` estão depreciadas: use `isPix()` e `Pix`.

## Pix

`Pix` valida, lê e gera o Pix Copia e Cola (BR Code).

```js
import { Pix } from 'validation-br/pix'

const pix = Pix.generate({
  key: 'fulano@exemplo.com',
  name: 'Fulano de Tal',
  city: 'Brasília',
  amount: 12.5, // opcional
})

pix.value // -> '000201...6304XXXX'
Pix.isValid(pix.value) // -> true
Pix.parse(pix.value).name // -> 'Fulano de Tal'
```

A geração cria só Pix estático. O Pix dinâmico (com URL) é lido e validado. Veja as [decisões da lib sobre o Pix](#decisões-sobre-o-pix).

# Standard Schema

O submódulo `validation-br/standard-schema` segue o [Standard Schema v1](https://standardschema.dev/). Os schemas funcionam direto em TanStack Form, VeeValidate, React Hook Form, Hono, tRPC e outras ferramentas compatíveis, sem adaptador.

```js
import { cpfSchema } from 'validation-br/standard-schema'

<form.Field name="cpf" validators={{ onChange: cpfSchema() }} />
```

Opções e lista de schemas na [documentação de Standard Schema](https://validation-br.js.org/v2/standard-schema).

# Exemplos de integração

A `validation-br` não depende de nenhuma biblioteca. Funções como `isCPF()` e `CPF.isValid()` servem de regra em qualquer biblioteca de validação. Há exemplos para [Zod](https://validation-br.js.org/v2/integrations/zod), [Valibot](https://validation-br.js.org/v2/integrations/valibot), [ArkType](https://validation-br.js.org/v2/integrations/arktype), [TypeBox](https://validation-br.js.org/v2/integrations/typebox), [AJV](https://validation-br.js.org/v2/integrations/ajv), [Superstruct](https://validation-br.js.org/v2/integrations/superstruct), [Effect Schema](https://validation-br.js.org/v2/integrations/effect-schema), [VineJS](https://validation-br.js.org/v2/integrations/vinejs), [TanStack Form](https://validation-br.js.org/v2/integrations/tanstack-form), [Vest](https://validation-br.js.org/v2/integrations/vest), [VeeValidate](https://validation-br.js.org/v2/integrations/vee-validate), [Vuelidate](https://validation-br.js.org/v2/integrations/vuelidate), [class-validator](https://validation-br.js.org/v2/integrations/class-validator), [Indicative](https://validation-br.js.org/v2/integrations/indicative), [Joi](https://validation-br.js.org/v2/integrations/joi) e [Yup](https://validation-br.js.org/v2/integrations/yup). Os projetos completos estão na pasta [examples](examples).

# Decisões da lib

Escolhas feitas onde a norma deixa espaço ou onde a prática difere dela.

## Formato estrito

- **Espaço nas pontas é inválido.** `isCPF(' 906.259.666-51')` é `false`. A lib não faz `trim()`; quem recebe o valor decide se limpa antes.
- **Separadores só onde o documento usa.** Um separador fora do lugar (`906/259/666-51`) torna o valor inválido.
- **O `value` sai limpo**, só com os caracteres do documento.
- **Erros:** formato errado lança `InvalidFormatException`, dígito errado lança `InvalidChecksumException` e sequência repetida (`111.111.111-11`) lança `RepeatedSequenceException`.
- **Telefone é a exceção:** parênteses, hífens e espaços entre os dígitos são removidos antes da conferência.

<details>
<summary>Formatos aceitos por documento</summary>

| Documento | Formatos aceitos |
|---|---|
| CPF | `000.000.000-00` (pontos e hífen opcionais) |
| CNPJ | `00.000.000/0000-00` (separadores opcionais; letras nos 12 primeiros) |
| CNH | `00000000000`, `000000000-00` ou `000.000.000-00` |
| CAEPF | `000.000.000/000-00` (separadores opcionais) |
| PIS/PASEP | `000.00000.00-0` (separadores opcionais) |
| Renavam | `0000000000-0` (hífen opcional) |
| NUP17 | `00000.000000/0000-00` (separadores opcionais) |
| Título de eleitor | `0000 0000 0000`, `0000.0000.0000` ou só números |
| Certidão | 32 dígitos; entre os grupos, um espaço, ponto ou hífen opcional |
| Processo judicial | `0000000-00.0000.0.00.0000` (separadores opcionais) |
| Placa | `AAA-0000` ou `AAA0A00` (hífen opcional, maiúsculas ou minúsculas) |
| CEP | `00000-000`, `00.000-000` ou `00000000` |
| Rastreio dos Correios | `AA000000000AA`, sem separadores |
| Boleto | código de barras com 44 dígitos, ou linha digitável `00000.00000 00000.000000 00000.000000 0 00000000000000` (pontos e espaços opcionais) |
| Telefone | parênteses, hífens e espaços livres entre os dígitos; o resto precisa ser `+55` (opcional), DDD e número |
| UUID | UUID v4, com ou sem hífens |
| UF | 2 letras |
| E-mail | sem espaços |

</details>

## Decisões sobre o Pix

- **txId:** sem txId, `Pix.generate()` grava `***`. O manual permite omitir o campo, mas 5 de 8 apps de bancos testados rejeitaram o código sem ele.
- **Leitura segue o manual:** `Pix.isValid()` e `Pix.parse()` aceitam código sem txId.
- **Valor zero é omitido:** sem o campo `54`, o pagador informa quanto pagar.
- **CEP só como texto:** como número, `05409000` vira `5409000`.
- **Só ASCII** em nome, cidade e descrição: acentos são removidos e o resto fora do ASCII visível é apagado. A chave nunca é alterada.
- **Chave no formato do DICT:** CPF e CNPJ sem pontuação, telefone com `+55`, e-mail e chave aleatória em minúsculas.
- **CPF ou telefone:** 11 dígitos são testados primeiro como CPF. Para forçar telefone, passe `key: new Phone('84999999999')`.
- **O código recebido nunca é alterado:** a lib não faz `trim()`, não reordena campos nem recalcula o CRC.

# Referências

- [Cálculo do DV do CPF](http://clubes.obmep.org.br/blog/a-matematica-nos-documentos-cpf/)
- [Cálculo do DV do CNPJ](http://www.macoratti.net/alg_cnpj.htm)
- [CNPJ alfanumérico: Nota Técnica COCAD/SUARA/RFB nº 49/2024](https://github.com/user-attachments/files/15851229/Nota.COCAD.SUARA.2024.05.49.CNPJ.Alfanumerico-1.pdf)
- [Cálculo do DV do Título Eleitoral](http://clubes.obmep.org.br/blog/a-matematica-nos-documentos-titulo-de-eleitor/)
- [Cálculo do PIS](http://www.macoratti.net/alg_pis.htm)
- [Numeração de processos judiciais (Resolução CNJ 65/2008)](https://juslaboris.tst.jus.br/bitstream/handle/20.500.12178/30318/2008_res0065_cnj_rep01.pdf?sequence=2)
- [Cálculos de DV](http://ghiorzi.org/DVnew.htm)
- [NUP17 (Portaria Interministerial nº 11/2019)](https://www.gov.br/compras/pt-br/acesso-a-informacao/legislacao/portarias/portaria-interministerial-no-11-de-25-de-novembro-de-2019)
- [CAEPF (Receita Federal)](https://www.gov.br/receitafederal/pt-br/assuntos/orientacao-tributaria/cadastros/caepf/legislacao)
- [Layout do código de barras de boleto (Febraban)](http://portalabbc.org.br/images/content/manual%20operacional.pdf)
- [Chave aleatória (EVP) do Pix: UUID v4](https://github.com/bacen/pix-api/issues/53)

# Licença

MIT
