# Histórico de Alterações (Changelog)

Todas as alterações notáveis neste projeto serão documentadas neste arquivo.

O formato é baseado no [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
e este projeto adere ao [Versionamento Semântico](https://semver.org/spec/v2.0.0.html).


## [2.1.0] - 2026-12-14

### Adicionado
- **Validadores FEBRABAN públicos**: exportadas as funções `validarCodigoBarras` e `validarLinhaDigitavel` em `src/validator.ts`.
- **Geração determinística (`seed` / `rng`)**: exportada `createSeededRng` (Mulberry32 + FNV-1a) e adicionado o segundo parâmetro opcional `gerarBoleto(input?, { seed, rng })` para massa de testes reproduzível sem vazar opções no JSON de saída.
- **Lista de bancos em tempo de execução**: exportada a constante `BANCOS` (`['bradesco', 'santander', 'caixa', 'itau'] as const`).
- **Suporte a datas no formato brasileiro (`DD/MM/YYYY`)**: `normalizeDate` agora aceita `DD/MM/YYYY` com validação estrita de calendário (incluindo anos bissextos).
- **CLI zero-dependência**: adicionada a CLI `gerador-boleto` (`dist/cli.js` via `bin` no `package.json`) usando `node:util` (`parseArgs`), com suporte a geração, `--seed`, `--validar-barras` e `--validar-linha`.
- **Tipagem de campos opcionais conhecidos** em `BoletoInputBase` (`localPagamento`, `instrucoesPagamento`, `identificadorEmissao`, `numeroDocumento`, `cedente`, `cedenteCnpj`).
- **Smoke test do pacote compilado** (`test/dist.smoke.mjs` via `pnpm run test:dist`) validando ESM, CJS e CLI.
- **Guia para agentes de IA** em `AGENTS.md`.

### Alterado
- **TypeScript nativo no Node (22+/24/26)**: migrados os imports relativos para `.ts` e removidos `tsx` e `esbuild` (`pnpm-workspace.yaml`); testes executados diretamente com `node --test` e thresholds nativos de cobertura (≥ 95% linhas, ≥ 85% branches, ≥ 95% funções).
- `tsconfig.json` atualizado para `ES2024` com `allowImportingTsExtensions`, `verbatimModuleSyntax` e `erasableSyntaxOnly`.
- Encapsulados `#bank` e `#calculate` como membros privados reais em `src/boleto.ts` e simplificada a implementação de `src/bank/caixa.ts`.
- CI atualizado para matrix em Node `[22, 24, 26]` e Release atualizado para Node `26.x`, ambos executando `pnpm run test:dist`.
- Escopo do Biome expandido para incluir `tsdown.config.ts`, `test/**/*.mjs` e `sample/**/*.{js,mjs}`; dependências de desenvolvimento atualizadas (`@biomejs/biome` 2.6.11, `@types/node` 26.6.12, `tsdown` 0.23.10, `pnpm` ^12.29.0).

### Corrigido
- Espaços nas bordas de campos numéricos string (ex.: `' 1229 '`) agora são sanitizados antes do cálculo em todos os bancos (corrigindo falha em Bradesco e Santander).
- Corrigidos JSDoc duplicado e extensão de import em `src/index.ts`, além de limpeza em `sample/validador.js` e documentação (`doc/arquitetura.md`, `.github/CONTRIBUTING.md`).

**Full Changelog**: https://github.com/box4dev/gerador-boleto/compare/v2.0.0...v2.1.0

## [2.0.0] - 2026-12-07

### Breaking Changes
- Requisito mínimo de runtime atualizado para **Node.js >= 22** (Node 18 e 20 em EOL).
- Validação estrita em campos numéricos (`valorDocumento`, `nossoNumero`, `agencia`, `codigoCedente` e `carteira`): valores negativos, não numéricos ou acima dos limites FEBRABAN agora lançam erro explícito, assim como qualquer código de barras fora do padrão de 44 dígitos.
- A geração aleatória de `nossoNumero` agora retorna `string` para evitar perda de precisão em números de 17 dígitos (Caixa).

### Segurança
- Proteção contra prototype lookup no registro de bancos (`Object.hasOwn`).
- Bloqueio de sobrescrita de propriedades internas (`bank`, `_calculate`, `__proto__`, `constructor`, `prototype`) via input do `Boleto`.
- Permissões explícitas de menor privilégio (`contents: read`) no workflow de CI.

### Alterado
- Tipagem forte para todos os campos garantidos de `BoletoJsonOutput` (mantendo suporte a metadados customizados).
- Metadados de carteira e `nossoNumero` colocados em cada módulo de banco (`BankModule.options`).
- `exports` do `package.json` separado com tipos dedicados para ESM (`.d.ts`) e CJS (`.d.cts`).
- Migração do bundler de `tsup` para `tsdown`, atualização para TypeScript 7, Biome 2.6, pnpm 12 e CI em Node 24.

### Corrigido
- Scripts `sample:*` no `package.json` corrigidos para apontar para `sample/`.
- Exemplos de data no JSDoc ajustados para formato ISO (`YYYY-MM-DD`).

**Full Changelog**: https://github.com/box4dev/gerador-boleto/compare/v1.0.1...v2.0.0

## [1.0.1] - 2026-05-15

### Adicionado

Esta versão corrige a estrutura de publicação do pacote no npm, garantindo que o README e os arquivos de distribuição (CJS, ESM e Types) sejam incluídos corretamente.

- **Correções Técnicas**
  - Adicionado o campo `files` no `package.json` para incluir a pasta `dist`.
  - Configurado o campo `exports` para suporte híbrido (CommonJS e ES Modules).
  - Vinculado o `README.md` explicitamente para exibição no registro do npm.
  - Adicionado selo de **Provenance** na publicação via GitHub Actions.

**Full Changelog**: https://github.com/box4dev/gerador-boleto/compare/v1.0.0...v1.0.1

## [1.0.0] - 2026-05-14

### Adicionado
- **Lançamento Inicial**
  - Primeira versão pública do pacote `@box4dev/gerador-boleto`.
  - Implementação de geradores de boleto para Bradesco, Caixa, Itaú e Santander.
  - Suporte completo a TypeScript, incluindo geração automática de tipos.
  - Disponibilidade de builds em múltiplos formatos (ESM, CJS) para ampla compatibilidade.
  - Configuração de pipeline de Integração Contínua (CI) com GitHub Actions.
  - Documentação básica e guias para contribuição.
  - Implementação de testes unitários.
  - Implementação de testes E2E.