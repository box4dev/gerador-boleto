# Contribuindo para o Gerador-Boleto

Primeiramente, obrigado por se interessar em contribuir! O `gerador-boleto` é um projeto de código aberto e adoraríamos receber sua ajuda.

## Como posso contribuir?

### Reportando Bugs
Se você encontrar um erro na validação ou no comportamento da biblioteca, por favor abra uma **Issue**. Inclua detalhes como:
- O valor que causou o erro.
- O comportamento esperado vs. o comportamento atual.
- Versão da biblioteca e do Node.js.

### Sugerindo Melhorias
Ideias para novos bancos ou melhorias de performance são sempre bem-vindas! Abra uma Issue para discutirmos a proposta.

### Pull Requests
1. Faça um **Fork** do repositório.
2. Crie uma branch para sua alteração: `git checkout -b feature/novo-banco`.
3. Instale as dependências: `pnpm install`.
4. Faça suas alterações.
5. **Garanta que lint, tipos, testes e build passem**:
   ```bash
   pnpm run biome:ci
   pnpm run typecheck
   pnpm run test
   pnpm run build
   pnpm run test:dist
   ```
6. Se adicionou algo novo, adicione testes correspondentes em `test/unit/` e/ou `test/e2e/`.
7. Envie o Pull Request!

## Padrão de Commits

Para manter o histórico do projeto organizado, utilizamos o padrão de [Conventional Commits](https://www.conventionalcommits.org/pt-br/v1.0.0/). Suas mensagens de commit devem seguir este formato:

`tipo(escopo): descrição curta`

### Tipos Comuns:
- **feat**: Uma nova funcionalidade.
- **fix**: Correção de um bug.
- **docs**: Alterações apenas na documentação.
- **style**: Alterações que não afetam o sentido do código (espaços em branco, formatação, ponto e vírgula, etc).
- **refactor**: Uma alteração de código que não corrige um bug nem adiciona uma funcionalidade.
- **test**: Adição de testes ausentes ou correção de testes existentes.
- **chore**: Alterações no processo de build ou ferramentas auxiliares.

**Exemplo:** `feat(banco): adiciona gerador para novo banco`

## Padrões de Desenvolvimento

- **Zero dependências de runtime**: não adicione pacotes em `dependencies` sem discussão prévia.
- **Node.js `>=22` com TypeScript nativo**: os testes rodam direto no Node (`node --test`) sem `tsx` nem transpiladores externos.
  - Use extensão `.ts` explícita em imports relativos (`import { ... } from './arquivo.ts'`).
  - Use apenas sintaxe apagável (`erasableSyntaxOnly` + `verbatimModuleSyntax`): evite `enum`, `namespace` e *parameter properties* em construtores.
- **Qualidade e estilo**: seguimos as regras do [Biome](../biome.json) (`pnpm run biome:check` para formatar/corrigir).
- **Organização**: todos os geradores de bancos residem em `src/bank/` e são registrados em `src/bank/registry.ts` e `BANCOS` (`src/types.ts`).
- **Cobertura**: `pnpm run test` exige no mínimo **95% de linhas**, **85% de branches** e **95% de funções** em `src/**`.

## Configuração do Ambiente

Recomenda-se [pnpm](https://pnpm.io/) (versão gerenciada via `devEngines.packageManager` no `package.json`) e Node.js `>=22` (desenvolvimento principal em Node 26).

```bash
# Clone o repositório
git clone https://github.com/box4dev/gerador-boleto.git
cd gerador-boleto

# Instale as dependências
pnpm install

# Verificação completa
pnpm run biome:ci
pnpm run typecheck
pnpm run test
pnpm run build
pnpm run test:dist

# Modo watch durante o desenvolvimento
pnpm run test:watch
```

Scripts de exemplo (após `pnpm run build`):

```bash
pnpm run sample:vazio
pnpm run sample:bancos
pnpm run sample:bradesco
pnpm run sample:caixa
pnpm run sample:itau
pnpm run sample:santander
pnpm run sample:stdin
```

Agradecemos sua colaboração!
