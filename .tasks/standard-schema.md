# Suporte ao Standard Schema (v1) sem breaking changes

## Contexto

O [Standard Schema](https://standardschema.dev/) é uma especificação aberta criada em conjunto pelos autores do **Zod**, **Valibot** e **ArkType** para padronizar como bibliotecas de validação expõem schemas no ecossistema TypeScript.

Frameworks e bibliotecas modernas (TanStack Form, TanStack Router, tRPC, Hono, VeeValidate, React Hook Form via `standardSchemaResolver`, etc.) aceitam nativamente qualquer objeto que implemente o contrato `'~standard'` (v1), dispensando *adapters* específicos por biblioteca.

## Decisões definidas

- **Zero breaking changes e zero dependências de runtime:** a interface `StandardSchemaV1` é definida localmente em TypeScript (compatibilidade estrutural com `@standard-schema/spec`).
- **Isolamento arquitetural (Opção B):** `Base` e as 21 classes de Value Object permanecem intocadas — o Standard Schema é um adaptador de fronteira e vive isolado no subpath `validation-br/standard-schema` (`src/standard-schema/`).
- **Motor único (`createSchema`):** toda a lógica do contrato v1, tratamento de erros (`ValidationBRError` e inputs não-string) e modos de saída fica centralizada em `createSchema(DocumentClass, options?)`. Os 21 exports (`cpfSchema`, `cnpjSchema`, ...) apenas vinculam cada classe ao motor via `bindSchema`.
- **Formato de saída (`output`):**
  - `'value'` (**padrão**): retorna a `string` normalizada (`instance.value`), baseado no levantamento das libs em `examples/` e consumidores reais de Standard Schema (formulários, roteadores, serialização JSON).
  - `'masked'`: retorna a `string` formatada (`instance.mask()`).
  - `'object'`: retorna a instância do Value Object (`CPF`, `CNPJ`, etc.) com inferência de tipo `StandardSchemaV1<string, T>`.
- **Mensagens (`message`):** aceita `string` fixa ou função `(error: ValidationBRError) => string`, com fallback para a mensagem original da `ValidationBRError`.
- **Documentação:** documentação completa em `src/standard-schema/readme.md` e seção resumida com exemplo (`cpfSchema` e `cnpjSchema`) no `readme.md` raiz.

## Checklist da lib

- [x] Criar branch `feat/standard-schema`
- [x] Implementar `src/standard-schema/types.ts`, `create-schema.ts` e `index.ts` (com `createSchema` + todos os 21 schemas)
- [x] Configurar `./standard-schema` em `exports` e `typesVersions` no `package.json`
- [x] Adicionar testes unitários em `test/standard-schema.spec.ts` (30 testes)
- [x] Adicionar smoke tests de dual-build (ESM e CJS) em `test/dual-build/`
- [x] Criar documentação completa em `src/standard-schema/readme.md`
- [x] Adicionar seção resumida com links no `readme.md` principal
- [x] Validar compatibilidade de tipos em tempo de compilação contra `@standard-schema/spec` (verificado via `satisfies` e `expectTypeOf` em `test/standard-schema.spec.ts`)

## Próximos passos / Pendências (Site e GitHub Pages)

Movidos para a task dedicada: [docs-site-improvements.md](docs-site-improvements.md).
