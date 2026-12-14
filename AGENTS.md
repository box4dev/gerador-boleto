# AGENTS.md — Guia para Agentes de IA

Instruções operacionais e restrições arquiteturais para trabalhar no repositório `@box4dev/gerador-boleto`.

## Visão Geral

- Biblioteca TypeScript publicada no npm (`@box4dev/gerador-boleto`) com **zero dependências de runtime**.
- Gera e valida boletos no padrão **FEBRABAN** (código de barras de 44 dígitos e linha digitável de 47 dígitos / 54 caracteres formatados) para `bradesco`, `santander`, `caixa` e `itau`, além de fornecer uma CLI zero-dependência (`dist/cli.js`).
- **Runtime**: Node.js `>=22` (CI em matrix `[22, 24, 26]`, release em Node `26.x`).
- **Gerenciador de pacotes**: `pnpm` (`devEngines.packageManager`).

## Restrições Técnicas Obrigatórias

1. **Zero dependências de runtime**: nunca adicione pacotes em `"dependencies"` no `package.json`. A CLI deve usar apenas APIs nativas do Node (`node:util`, `node:url`, etc.).
2. **TypeScript nativo do Node (sem `tsx` / `esbuild`)**:
   - Os testes rodam diretamente com `node --test` usando *type stripping* nativo.
   - **Sempre use extensão `.ts` explícita** em imports relativos dentro de `src/` e `test/` (ex.: `import { Boleto } from './boleto.ts';`).
   - Respeite `erasableSyntaxOnly` e `verbatimModuleSyntax` (`tsconfig.json`): **não use** `enum`, `namespace`, *parameter properties* (`constructor(private x: number)`) e sempre use `import type` para tipos.
3. **Integridade e segurança**:
   - Mantenha a proteção contra *prototype lookup* no registro de bancos (`Object.hasOwn` em `src/bank/registry.ts`).
   - Mantenha `RESERVED_KEYS` e campos privados reais (`#bank`, `#calculate`) em `src/boleto.ts` para impedir sobrescrita via input e vazamento no JSON serializado.
   - Campos numéricos string devem ser validados e sanitizados (`.trim()`) antes do cálculo em `src/boleto.ts`.
   - O código de barras final **sempre** deve passar na invariante `/^\d{44}$/`.
   - Opções de controle da geração (`seed`, `rng`) devem ir no 2º parâmetro (`options?: GerarBoletoOptions`) e **nunca** vazar para o JSON de saída.
4. **Regra FEBRABAN v2**:
   - O fator de vencimento reinicia em `1000` a partir de `22/02/2025` (`src/algorithm/febraban.ts`). Não altere esta regra sem referência normativa explícita.
5. **Qualidade e complexidade**:
   - O Biome está configurado com `noExcessiveCognitiveComplexity: "warn"` (limite 15) em `src/`. Prefira funções pequenas e puras para manter **0 warnings**.

## Mapa de Arquivos

- `src/index.ts` — API pública (`gerarBoleto`, `BANCOS`, `validarCodigoBarras`, `validarLinhaDigitavel`, `createSeededRng` e tipos).
- `src/types.ts` — `BANCOS`, `BankId`, `BoletoInputBase`, `BoletoRuntime`, `BoletoJsonOutput`, `GerarBoletoOptions`, `BankModule`.
- `src/generator.ts` — normalização de input, defaults aleatórios (com suporte a `seed`/`rng`) e orquestração.
- `src/boleto.ts` — validação/sanitização numérica, cálculo de `codigoBanco`, `nossoNumeroDv`, `codigoBarras` e `linhaDigitavel`.
- `src/serializer.ts` — converte instância `Boleto` em objeto JSON plano (datas em ISO string).
- `src/validator.ts` — validadores FEBRABAN públicos (`validarCodigoBarras`, `validarLinhaDigitavel`).
- `src/cli.ts` — CLI zero-dependência (`runCli` testável + guarda de execução direta).
- `src/bank/` — implementações por banco (`bradesco.ts`, `caixa.ts`, `itau.ts`, `santander.ts`) e `registry.ts`.
- `src/algorithm/` — `checksum.ts` (`mod10`, `mod11`) e `febraban.ts` (`dvBarraModulo11`, `linhaDigitavelPadrao`, `fatorVencimento`).
- `src/util/` — `date.ts` (ISO + `DD/MM/YYYY`), `random.ts` (`Rng`, `createSeededRng`, `randomInt`), `string.ts`.
- `test/unit/` e `test/e2e/` — suites unitárias e E2E (Golden Master + validação independente em `test/helpers/febraban-validator.ts`).
- `test/dist.smoke.mjs` — smoke test do artefato compilado (ESM, CJS e `dist/cli.js`).

## Checklist para Adicionar um Novo Banco

1. Criar `src/bank/<banco>.ts` implementando `BankModule`.
2. Incluir o identificador em `BANCOS` (`src/types.ts`) e registrar em `src/bank/registry.ts`.
3. Criar `test/unit/bank/<banco>.unit.test.ts` e `test/e2e/<banco>.e2e.test.ts` (incluindo Golden Master e validação FEBRABAN independente).
4. Atualizar `README.md` e `doc/arquitetura.md`.

## Verificação Obrigatória Antes de Concluir

Execute sempre todos os comandos abaixo e garanta saída limpa (0 erros e 0 warnings):

```bash
pnpm run biome:ci
pnpm run typecheck
pnpm run test
pnpm run build
pnpm run test:dist
```

- `pnpm run test` exige cobertura mínima nativa em `src/**`: **95% linhas**, **85% branches** e **95% funções**.
- Mensagens de commit seguem **Conventional Commits** em português (`feat:`, `fix:`, `chore:`, `docs:`, `refactor:`, `test:`).
