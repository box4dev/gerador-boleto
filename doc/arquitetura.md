# Arquitetura de Projeto — @box4dev/gerador-boleto

## Propósito

Biblioteca NPM (zero dependências de runtime) para **geração e validação de boletos bancários** (linha digitável e código de barras) seguindo o padrão **FEBRABAN**. Suporta 4 bancos: **Bradesco**, **Santander**, **Caixa** e **Itaú**, além de uma **CLI** nativa.

## Arquitetura

```mermaid
graph TD
    A["index.ts (Public API)"] --> B["generator.ts"]
    A --> V["validator.ts"]
    A --> M["util/random.ts"]
    A --> T["types.ts (BANCOS & tipos)"]
    CLI["cli.ts (CLI bin)"] --> B
    CLI --> V
    CLI --> T
    B --> C["boleto.ts (Classe Boleto)"]
    B --> D["serializer.ts"]
    B --> L["util/date.ts"]
    B --> M
    B --> N["util/string.ts"]
    C --> E["bank/registry.ts"]
    C --> F["algorithm/checksum.ts"]
    V --> F
    V --> G["algorithm/febraban.ts"]
    E --> H["bank/bradesco.ts"]
    E --> I["bank/santander.ts"]
    E --> J["bank/caixa.ts"]
    E --> K["bank/itau.ts"]
    H --> G
    I --> G
    J --> G
    K --> G
```

## Funcionalidades Principais

| Funcionalidade          | Descrição                                                                       |
| ----------------------- | ------------------------------------------------------------------------------- |
| Geração vazia           | `gerarBoleto()` — todos os campos aleatórios                                    |
| Geração parcial         | `gerarBoleto({ banco: 'bradesco' })` — preenche restante aleatoriamente         |
| Geração completa        | `gerarBoleto({ ...todos os campos })` — dados fixos, output determinístico      |
| Geração determinística  | `gerarBoleto(input, { seed })` / `createSeededRng` — reprodutível para testes   |
| Campos customizados     | Preserva campos extras no output JSON (metadados) sem vazar opções de controle  |
| Suporte a datas         | Aceita `Date`, ISO string (`YYYY-MM-DD`) e formato brasileiro (`DD/MM/YYYY`)    |
| Validação FEBRABAN      | `validarCodigoBarras` (44 dígitos, mod11) e `validarLinhaDigitavel` (47, mod10) |
| Lista de bancos runtime | Constante `BANCOS` (`readonly`) derivada como fonte única para `BankId`         |
| FEBRABAN v2             | Nova regra de fator de vencimento (reinício em 22/02/2025 a partir de `1000`)   |
| CLI zero-dependência    | `gerador-boleto` (`dist/cli.js`) via `node:util` (`parseArgs`)                  |

## Bancos Suportados

| Banco     | Código | Carteiras                   | NN Dígitos |
| --------- | ------ | --------------------------- | ---------- |
| Bradesco  | 237    | 9, 4, 6, 21, 22, 25, 26, 19 | 11         |
| Santander | 033    | 101, 102, 201, 104          | 12         |
| Caixa     | 104    | 14, 24, 2, 1, 11, 82        | 15-17      |
| Itaú      | 341    | 104, 109, 112, 175          | 8          |

## Runtime, Build e Testes

- **Runtime mínimo**: Node.js `>=22` (CI testado em matrix Node `22`, `24` e `26`).
- **TypeScript nativo**: execução direta via `node --test` com *type stripping* nativo (sem `tsx` ou `esbuild`). Imports relativos usam extensão `.ts` explícita e sintaxe exclusivamente apagável (`erasableSyntaxOnly`, `verbatimModuleSyntax`).
- **Build (`tsdown`)**: gera artefato dual ESM (`dist/index.js` + `.d.ts`), CJS (`dist/index.cjs` + `.d.cts`) e executável CLI (`dist/cli.js`).
- **Qualidade**: Biome (`biome:ci`), `tsc --noEmit`, cobertura mínima nativa no Node (`>=95%` linhas, `>=85%` branches, `>=95%` funções) e smoke test do pacote compilado (`pnpm run test:dist`).

## Como Adicionar um Novo Banco

1. Criar `src/bank/<banco>.ts` implementando `BankModule` (`options`, `codBarras`, `linhaDigitavel`).
2. Adicionar o ID em `BANCOS` em `src/types.ts` e registrar o módulo em `src/bank/registry.ts`.
3. Adicionar testes unitários em `test/unit/bank/<banco>.unit.test.ts` e E2E (Golden Master + validação FEBRABAN) em `test/e2e/<banco>.e2e.test.ts`.
4. Atualizar a tabela de bancos em `README.md` e `doc/arquitetura.md`.
