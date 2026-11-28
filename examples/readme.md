# Exemplos de integração com outras bibliotecas de validação

Cada pasta é um projeto Node independente (com seu próprio `package.json`) que instala a biblioteca de validação de terceiros junto com o `validation-br` (via `file:../..`, apontando para este repositório) e mostra, em um único arquivo, como reaproveitar uma função `isX` do validation-br como regra customizada dessa biblioteca.

Todos os exemplos abaixo foram executados e o resultado de cada `console.log` está documentado no comentário ao lado da linha, no próprio arquivo.

| Biblioteca | Pasta | Onde é usada |
| --- | --- | --- |
| [Zod](https://zod.dev/) | [zod/index.ts](zod/index.ts) | Validação de schemas com inferência estática de tipos em TypeScript (`z.infer`) e transformação para Value Object (`CPF`). |
| [Valibot](https://valibot.dev/) | [valibot/index.ts](valibot/index.ts) | Alternativa modular e ultraleve ao Zod, focada em bundle size reduzido e inferência de tipos. |
| [ArkType](https://arktype.io/) | [arktype/index.ts](arktype/index.ts) | Validador de runtime com sintaxe inspirada na tipagem nativa do TypeScript e foco em performance. |
| [TypeBox](https://github.com/sinclairzx81/typebox) | [typebox/index.ts](typebox/index.ts) | Geração de JSON Schemas compatíveis com OpenAPI e inferência de tipos (Fastify, ElysiaJS etc.). |
| [AJV](https://ajv.js.org/) | [ajv/index.ts](ajv/index.ts) | Validador de JSON Schema de alta performance muito utilizado em APIs Node.js corporativas. |
| [Superstruct](https://docs.superstructjs.org/) | [superstruct/index.ts](superstruct/index.ts) | Validação declarativa de dados em runtime com coerção para Value Object (`CPF`). |
| [Effect Schema](https://effect.website/docs/schema/introduction/) | [effect-schema/index.ts](effect-schema/index.ts) | Validação e parseamento bidirecional (`decode`/`encode`) no ecossistema funcional Effect. |
| [VineJS](https://vinejs.dev/) | [vinejs/index.ts](vinejs/index.ts) | Biblioteca oficial de validação do AdonisJS v6 (sucessora do Indicative), com foco em performance e TypeScript. |
| [TanStack Form](https://tanstack.com/form) | [tanstack-form/index.ts](tanstack-form/index.ts) | Gerenciador de formulários headless para React, Vue, Solid e Angular (usa `@tanstack/form-core`). |
| [Vest](https://vestjs.dev/) | [vest/index.ts](vest/index.ts) | Validação declarativa inspirada em testes unitários, muito usada em formulários React e agnóstica de framework. |
| [Joi](https://github.com/hapijs/joi) | [joi/index.js](joi/index.js) | Validação de esquemas em aplicações Node, React, Vue etc. |
| [Yup](https://github.com/jquense/yup) | [yup/index.js](yup/index.js) | Validação de estado em aplicações React (Formik, react-hook-form etc). |
| [Class-Validator](https://github.com/typestack/class-validator) | [class-validator/index.ts](class-validator/index.ts) | NestJS, TypeORM e outros frameworks baseados em decorators. |
| [Indicative](https://github.com/poppinss/indicative) | [indicative/index.js](indicative/index.js) | Biblioteca padrão de validação do AdonisJS (versões legadas). |
| [VeeValidate](https://vee-validate.logaretm.com/) | [vee-validate/index.ts](vee-validate/index.ts) | Validação de formulários no Vue.js com regras customizadas ou schemas (Zod, Valibot, Yup). |
| [Vuelidate](https://github.com/vuelidate/vuelidate) | [vuelidate/index.js](vuelidate/index.js) | Validação de estado em aplicações Vue.js. |

## Rodando um exemplo

```sh
cd examples/<biblioteca>
npm install
npm start
```
