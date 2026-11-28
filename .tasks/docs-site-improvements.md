# Melhorias no site de documentação (`/v2/`) e GitHub Pages

Arquivo para consolidar ideias e tarefas para a próxima etapa de evolução do site de documentação da `validation-br`.

## 1. Investigação da branch `gh-pages`

- [x] Verificar a branch `gh-pages` existente no repositório (era uma cópia antiga de set/2024 publicada em `https://klawdyo.github.io/validation-br/`).
- [x] Desativar o GitHub Pages do repositório e remover a branch remota `origin/gh-pages` (site oficial permanece na Vercel em `https://validation-br.js.org/`).

## 2. Tela inicial (`/`) — Grid de 8 cards (4 colunas × 2 linhas)

Expandir os cards de destaque da home principal (`/`) para fechar um grid simétrico de **8 cards** (4 colunas):

- [ ] **Standard Schema (v1):** card destacando o suporte nativo ao Standard Schema; ao clicar, leva para a página dedicada `/v2/standard-schema/`.
- [ ] **100% de cobertura de testes:** destacar a cobertura de testes da biblioteca.
- [ ] **100% TypeScript + Dual Build (ESM e CJS):** destacar tipagem completa em TypeScript e compilação dupla para ES Modules e CommonJS.
- [ ] **Ofuscação de documentos (LGPD / `.redact()`):** destacar que é a única biblioteca com ofuscação nativa de documentos para privacidade/exibição segura.
- [ ] **Value Objects imutáveis:** destacar que é a única biblioteca modelada como Value Objects imutáveis (validação no construtor, `.value`, `.mask()`, `.redact()`).
- [ ] *(Ajustar/combinar com os cards já existentes na home para fechar exatamente 8 cards bem balanceados em 2 linhas de 4 colunas.)*

### Ponto em aberto para discussão (rota `/v2` vs `/`)

- [ ] Avaliar se a rota `/v2` atual é uma rota morta (já que o fluxo principal já abre direto em `/v2/install`):
  - **Ideia a discutir:** fazer `/v2` redirecionar diretamente para `/v2/install` e migrar/aproveitar os cards que hoje estão em `/v2` para complementar os cards da home principal (`/`), onde hoje faltam alguns. *(Não é decisão final — discutir quando formos mexer no site.)*

## 3. Seção de bibliotecas de validação externas na home

- [ ] Criar uma seção/card reforçando o suporte às bibliotecas de validação mais famosas do ecossistema (Zod, Valibot, ArkType, TypeBox, AJV, Superstruct, Effect Schema, VineJS, TanStack Form, Vest, VeeValidate, Vuelidate, Class-Validator, Indicative, Joi, Yup).
- [ ] Incluir uma `div` (faixa/marquee) com as **logos das bibliotecas passando devagar**.
- [ ] Adicionar um link para **"ver todas"** as integrações.
- [ ] Cada logo deve ser clicável e levar diretamente para a página específica daquela biblioteca em `/v2/`.

## 4. Página dedicada de Standard Schema (`/v2/standard-schema/`)

> **Base de conteúdo:** o arquivo [src/standard-schema/readme.md](../src/standard-schema/readme.md) ficou ótimo e pode ser replicado quase integralmente na página dedicada do site, complementado pelos itens abaixo.

- [ ] Explicar o que é o Standard Schema v1 e por que ele combina com a `validation-br` (zero dependências, tipagem estrutural, integração direta sem *adapters*).
- [ ] Mostrar como funciona a importação (`validation-br/standard-schema`, ESM e CJS) e o uso básico.
- [ ] Documentar as opções: `output` (`'value' | 'masked' | 'object'`), `message` (`string` ou função com `ValidationBRError`) e `createSchema` para classes customizadas.
- [ ] Listar alguns dos principais schemas disponíveis com exemplos práticos (ex.: `cpfSchema`, `cnpjSchema`, `cepSchema`, `pixKeySchema`, `boletoSchema`).
- [ ] Listar **todos os 21 schemas separados por vírgula** para referência rápida e indexação.
- [ ] Escrever textos explicativos completos e naturais cobrindo todas as palavras-chave relevantes de Standard Schema (Standard Schema v1, `~standard`, validação de documentos brasileiros, TanStack Form, React Hook Form, VeeValidate, Hono, tRPC, TypeScript, Value Object, zero dependencies, etc.) para SEO.
