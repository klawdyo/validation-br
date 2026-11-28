# Suporte a mais validadores externos (ecossistema TypeScript)

## Contexto

Atualmente a `validation-br` já possui exemplos funcionais de integração na pasta [`examples/`](../examples/readme.md) (e listados no [`readme.md`](../readme.md)) para cinco bibliotecas de validação externas:

- **Joi**
- **Yup**
- **Class-Validator**
- **Indicative**
- **Vuelidate**

O objetivo desta task é expandir a lista oficial de integrações documentadas e testadas na `validation-br` para validadores modernos e amplamente adotados no ecossistema TypeScript.

## Proposta original (texto literal de outro agente)

> Com isso, vários validadores modernos e muito populares no ecossistema TypeScript ficam de fora dessa lista oficial:
>
> - [Zod](https://zod.dev/): Hoje é o líder absoluto em TypeScript por gerar inferência estática de tipos a partir do schema (`z.infer`), mas curiosamente não possui um exemplo dedicado na pasta `examples` da lib (embora funcione facilmente via `.refine(isCPF)` ou `z.instanceof(CPF)`). [[1](https://www.pkgpulse.com/guides/zod-vs-yup-vs-joi-schema-validation-2026)]
> - [Valibot](https://valibot.dev/): Alternativa modular e ultraleve ao Zod, muito popular em projetos modernos de front-end e edge computing pela preocupação com bundle size. [[1](https://liu-111.medium.com/top-10-typescript-libraries-da12b17766f3)]
> - [ArkType](https://arktype.io/): Validador de runtime com sintaxe idêntica à tipagem nativa do TypeScript e foco extremo em performance.
> - [TypeBox](https://github.com/sinclairzx81/typebox): Muito usado no back-end (especialmente integrado ao Fastify e ElysiaJS) para gerar JSON Schemas compatíveis com OpenAPI e inferência de tipos em TypeScript. [[1](https://www.bitovi.com/blog/comparing-schema-validation-libraries-ajv-joi-yup-and-zod)]
> - [AJV](https://ajv.js.org/): O validador de JSON Schema mais rápido e baixado no Node.js corporativo, frequentemente combinado com TypeScript. [[1](https://npm-compare.com/ajv,class-validator,joi,yup,zod), [2](https://www.bitovi.com/blog/comparing-schema-validation-libraries-ajv-joi-yup-and-zod)]
> - [Superstruct](https://docs.superstructjs.org/): Conhecido pela API declarativa e mensagens de erro customizáveis para validação de dados em runtime.
> - [Effect Schema (`@effect/schema` / `effect`)](https://effect.website/docs/schema/introduction/): Muito adotado em arquiteturas funcionais avançadas em TypeScript para parseamento bidirecional (ideal para transformar strings direto em Value Objects). [[1](https://liu-111.medium.com/top-10-typescript-libraries-da12b17766f3)]

## Decisões definidas

- **Nível de suporte:** Apenas projetos de exemplo independentes em `examples/<biblioteca>` + documentação em `examples/readme.md` e `readme.md`, mantendo o núcleo da `validation-br` 100% zero-dependency.
- **Bibliotecas incluídas (8):**
  1. **Zod** (`examples/zod`)
  2. **Valibot** (`examples/valibot`)
  3. **AJV** (`examples/ajv`)
  4. **TypeBox** (`examples/typebox`)
  5. **ArkType** (`examples/arktype`)
  6. **Effect Schema** (`examples/effect-schema`)
  7. **Superstruct** (`examples/superstruct`)
  8. **VineJS** (`examples/vinejs`) — sucessor do Indicative no AdonisJS v6
- **Formato dos exemplos:**
  - Escritos em **TypeScript** (`index.ts`), em projetos Node independentes com `package.json`, `tsconfig.json` e `validation-br` apontando para `file:../..`.
  - Demonstrar validação com `isCPF` e, onde a biblioteca suportar nativamente, **transformação para o Value Object `CPF`** (ex.: `.transform` no Zod/Valibot, `.pipe` no ArkType, `Schema.transform` no Effect Schema, `coerce` no Superstruct, etc.).
- **Validação e manutenção:**
  - Executar cada projeto manualmente (`npm install && npm start`), conferir o resultado real e documentar os outputs nos comentários ao lado de cada `console.log`, seguindo exatamente o padrão dos exemplos existentes.

## Checklist de implementação

- [x] `examples/zod` — validação com `isCPF` + `.transform((v) => new CPF(v))`
- [x] `examples/valibot` — validação com `v.check(isCPF)` + `v.transform((v) => new CPF(v))`
- [x] `examples/ajv` — formato customizado com `isCPF` + tipagem TypeScript (`JSONSchemaType`)
- [x] `examples/typebox` — `FormatRegistry.Set('cpf', isCPF)` + `Type.Transform` para `CPF`
- [x] `examples/arktype` — `type.string.narrow(isCPF).pipe((v) => new CPF(v))`
- [x] `examples/effect-schema` — `Schema.String.pipe(Schema.filter(isCPF))` + transformação bidirecional para `CPF`
- [x] `examples/superstruct` — `refine(string(), 'cpf', isCPF)` + `coerce` para `CPF`
- [x] `examples/vinejs` — regra customizada `vine.createRule` com `isCPF` + `.transform((v) => new CPF(v))`
- [x] `examples/vee-validate` — regra global `defineRule('cpf', ...)` com `isCPF` + `validate()`
- [x] `examples/vest` — extensão `enforce.extend({ isCPF })` + suíte declarativa `create` / `test`
- [x] `examples/tanstack-form` — validação headless via `@tanstack/form-core` (`FormApi` / `FieldApi` com `onChange`)
- [x] Atualizar `examples/readme.md` com a tabela completa das 16 integrações
- [x] Atualizar `readme.md` (seção de exemplos de uso com validadores externos)
