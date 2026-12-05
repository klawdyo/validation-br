# Standard Schema (v1) na `validation-br`

A `validation-br` oferece suporte nativo à especificação [Standard Schema v1](https://standardschema.dev/) através do subpath dedicado `validation-br/standard-schema`, mantendo **zero dependências de runtime** e compatibilidade total com **ESM**, **CommonJS** e **TypeScript**.

Qualquer biblioteca ou framework compatível com Standard Schema v1 — como **TanStack Form**, **TanStack Router**, **React Hook Form** (`@hookform/resolvers/standard-schema`), **VeeValidate**, **tRPC**, **Hono** (`@hono/standard-validator`), **ElysiaJS**, **oRPC**, **Next Safe Action**, entre outros — pode consumir os schemas diretamente, sem precisar de *adapters* nem envolver a validação em outra biblioteca apenas para validar documentos brasileiros.

---

## Importação

```ts
// ES Modules
import { cpfSchema, cnpjSchema } from 'validation-br/standard-schema'

// CommonJS
const { cpfSchema, cnpjSchema } = require('validation-br/standard-schema')
```

---

## Uso básico

Cada documento da biblioteca possui uma função *factory* que retorna um schema pronto para ser passado diretamente ao validador da ferramenta que você estiver usando.

### Exemplo com TanStack Form

```tsx
import { useForm } from '@tanstack/react-form'
import { cpfSchema, cnpjSchema } from 'validation-br/standard-schema'

// Inicializa o formulário com os valores iniciais como string
const form = useForm({
  defaultValues: { cpf: '', cnpj: '' },
})

// Valida o CPF a cada alteração usando a mensagem padrão da ValidationBRError
<form.Field
  name="cpf"
  validators={{ onChange: cpfSchema() }}
/>

// Valida o CNPJ com mensagem de erro customizada
<form.Field
  name="cnpj"
  validators={{ onChange: cnpjSchema({ message: 'CNPJ inválido' }) }}
/>
```

### Exemplo com tRPC

```ts
import { initTRPC } from '@trpc/server'
import { cpfSchema } from 'validation-br/standard-schema'

const t = initTRPC.create()

export const appRouter = t.router({
  // Usa output: 'object' para receber o Value Object CPF já validado no handler
  findByCpf: t.procedure
    .input(cpfSchema({ output: 'object' }))
    .query(({ input }) => {
      // `input` é tipado automaticamente como instância de CPF
      return {
        normalized: input.value, // ex.: '90625966651'
        masked: input.mask(), // ex.: '906.259.666-51'
        redacted: input.redact(), // ex.: '***.259.666-**'
      }
    }),
})
```

### Exemplo com Hono (`@hono/standard-validator`)

```ts
import { Hono } from 'hono'
import { sValidator } from '@hono/standard-validator'
import { cepSchema } from 'validation-br/standard-schema'

const app = new Hono()

// Valida o corpo JSON usando o padrão output: 'value' (string normalizada sem hífen)
app.post('/enderecos', sValidator('json', cepSchema()), (c) => {
  const cep = c.req.valid('json') // ex.: '59066090'
  return c.json({ cep })
})
```

---

## Opções (`SchemaOptions`)

Todos os schemas aceitam um objeto opcional de configuração:

```ts
interface SchemaOptions {
  output?: 'value' | 'masked' | 'object'
  message?: string | ((error: ValidationBRError) => string)
}
```

### 1. Formato de saída (`output`)

Define o tipo e formato do valor entregue ao seu código quando a validação passa:

- **`'value'` (padrão):** entrega a `string` normalizada (`instance.value`, ex.: `'90625966651'`). Ideal para formulários, URLs, JSON e persistência em banco de dados.
- **`'masked'`:** entrega a `string` formatada com máscara (`instance.mask()`, ex.: `'906.259.666-51'`). Quando o documento não possui máscara (ex.: `Email`, `UF`), devolve `instance.value`.
- **`'object'`:** entrega a instância do **Value Object** (`CPF`, `CNPJ`, `Boleto`, etc.), com inferência automática de tipo (`StandardSchemaV1<string, CPF>`). Ideal para APIs, tRPC, Hono e arquiteturas orientadas a domínio (DDD).

```ts
import { cpfSchema } from 'validation-br/standard-schema'

// Padrão: string normalizada (.value) -> '90625966651'
const normalized = cpfSchema()

// String formatada com máscara (.mask()) -> '906.259.666-51'
const masked = cpfSchema({ output: 'masked' })

// Instância do Value Object -> CPF { value: '90625966651' }
const asObject = cpfSchema({ output: 'object' })
```

### 2. Mensagem de erro (`message`)

Por padrão, quando a validação falha, o schema retorna a mensagem original da exceção `ValidationBRError` lançada pelo documento (ex.: `'Formato inválido'`, `'Dígito verificador inválido'`). Vazio, espaço nas pontas e separador fora do lugar são `'Formato inválido'`.

Você pode sobrescrever a mensagem passando uma `string` fixa ou uma função que recebe o `ValidationBRError`:

```ts
import { InvalidChecksumException } from 'validation-br/_exceptions/ValidationBRError'
import { cpfSchema } from 'validation-br/standard-schema'

// Mensagem fixa
const fixedMessage = cpfSchema({ message: 'Informe um CPF válido' })

// Mensagem dinâmica por tipo de erro
const dynamicMessage = cpfSchema({
  message: (error) =>
    error instanceof InvalidChecksumException
      ? 'Confira os dígitos do CPF'
      : `CPF inválido (${error.message})`,
})
```

> Inputs que não são `string` (como `null`, `undefined`, números ou objetos) são tratados com segurança sem lançar exceção, retornando o erro correspondente a `InvalidFormatException` (ou a `message` customizada).

---

## `createSchema`: criando schemas a partir de qualquer classe `Base`

Todos os 21 schemas prontos são construídos sobre `createSchema(DocumentClass, options?)`, que também é exportado caso você queira gerar schemas dinamicamente ou adicionar suporte ao Standard Schema a uma classe própria que estenda `Base`:

```ts
import { Base } from 'validation-br/base'
import { CPF } from 'validation-br/cpf'
import { createSchema } from 'validation-br/standard-schema'

// Cria um schema explicitamente a partir de uma classe da própria validation-br
const cpf = createSchema(CPF, { output: 'object', message: 'CPF inválido' })

// Ou a partir de uma subclasse customizada de Base do seu domínio
class Matricula extends Base {
  protected _mask = '0000-0'
  // Implemente normalize(), validate() e redact() conforme sua regra de negócio
}

// Ganha suporte completo ao Standard Schema v1 sem escrever boilerplate
const matriculaSchema = createSchema(Matricula)
```

---

## Schemas disponíveis

Todos os 21 documentos da `validation-br` possuem seu respectivo schema em `validation-br/standard-schema`:

| Schema | Documento / Classe |
| --- | --- |
| `boletoSchema` | `Boleto` (linha digitável e código de barras) |
| `caepfSchema` | `CAEPF` |
| `carPlateSchema` | `CarPlate` (placa antiga e Mercosul) |
| `cibSchema` | `CIB` (Cadastro Imobiliário Brasileiro) |
| `cepSchema` | `CEP` |
| `certidaoSchema` | `Certidao` (matrícula CNJ) |
| `cnhSchema` | `CNH` |
| `cnpjSchema` | `CNPJ` (numérico e alfanumérico) |
| `cpfSchema` | `CPF` |
| `emailSchema` | `Email` |
| `judicialProcessSchema` | `JudicialProcess` (processo judicial CNJ) |
| `nup17Schema` | `NUP17` (protocolo federal) |
| `phoneSchema` | `Phone` (telefone brasileiro) |
| `pisSchema` | `PIS` (PIS, PASEP, NIS e NIT) |
| `pixSchema` | `Pix` (Pix copia e cola / BR Code) |
| `pixCopyPasteSchema` | `PixCopyPaste` (depreciado, use `pixSchema`) |
| `pixKeySchema` | `PixKey` (CPF, CNPJ, e-mail, telefone ou EVP) |
| `postalTrackCodeSchema` | `PostalTrackCode` (rastreamento dos Correios) |
| `renavamSchema` | `Renavam` |
| `tituloEleitorSchema` | `TituloEleitor` |
| `ufSchema` | `UF` (Unidade Federativa) |
| `uuidSchema` | `UUID` (UUID v4) |

---

## Tipos exportados

O subpath `validation-br/standard-schema` também exporta todos os tipos TypeScript relacionados, sem exigir a instalação de `@standard-schema/spec`:

- `StandardSchemaV1`
- `StandardSchemaV1Props`
- `StandardSchemaV1Result`
- `StandardSchemaV1SuccessResult`
- `StandardSchemaV1FailureResult`
- `StandardSchemaV1Issue`
- `StandardSchemaV1PathSegment`
- `StandardSchemaV1Types`
- `DocumentConstructor`
- `SchemaFactory`
- `SchemaOptions`
- `SchemaOutputMode`
- `SchemaMessageResolver`
