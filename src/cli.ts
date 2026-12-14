#!/usr/bin/env node
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { gerarBoleto } from './generator.ts';
import { BANCOS, type BankId, type BoletoInput, type GerarBoletoOptions } from './types.ts';
import { validarCodigoBarras, validarLinhaDigitavel } from './validator.ts';

export interface CliResult {
  exitCode: number;
  stdout: string;
  stderr: string;
}

const HELP_TEXT = `Uso: gerador-boleto [opções]

Geração de boletos FEBRABAN:
  -b, --banco <banco>           Banco (${BANCOS.join(' | ')})
  -v, --valor <centavos>        Valor do documento em centavos (ex.: 15990)
      --emissao <data>          Data de emissão (YYYY-MM-DD ou DD/MM/YYYY)
      --vencimento <data>       Data de vencimento (YYYY-MM-DD ou DD/MM/YYYY)
      --nosso-numero <valor>    Nosso número
      --agencia <valor>         Agência
      --cedente <valor>         Código do cedente / conta
      --carteira <valor>        Carteira
  -s, --seed <valor>            Semente determinística para campos aleatórios

Validação FEBRABAN:
      --validar-barras <valor>  Valida código de barras (44 dígitos)
      --validar-linha <valor>   Valida linha digitável (47 dígitos)

Geral:
  -h, --help                    Exibe esta ajuda
`;

const CLI_OPTIONS = {
  banco: { type: 'string', short: 'b' },
  valor: { type: 'string', short: 'v' },
  emissao: { type: 'string' },
  vencimento: { type: 'string' },
  'nosso-numero': { type: 'string' },
  agencia: { type: 'string' },
  cedente: { type: 'string' },
  carteira: { type: 'string' },
  seed: { type: 'string', short: 's' },
  'validar-barras': { type: 'string' },
  'validar-linha': { type: 'string' },
  help: { type: 'boolean', short: 'h', default: false },
} as const;

type CliValues = ReturnType<typeof parseArgs<{ options: typeof CLI_OPTIONS }>>['values'];

function buildInput(values: CliValues): Partial<BoletoInput> {
  const input: Partial<BoletoInput> = {};
  const entries: Array<[keyof BoletoInput, string | undefined]> = [
    ['banco', values.banco],
    ['valorDocumento', values.valor],
    ['dataEmissao', values.emissao],
    ['dataVencimento', values.vencimento],
    ['nossoNumero', values['nosso-numero']],
    ['agencia', values.agencia],
    ['codigoCedente', values.cedente],
    ['carteira', values.carteira],
  ];
  for (const [key, val] of entries) {
    if (val !== undefined) {
      input[key] = val as BankId;
    }
  }
  return input;
}

export function runCli(argv: string[]): CliResult {
  try {
    const { values } = parseArgs({
      args: argv,
      strict: true,
      allowPositionals: false,
      options: CLI_OPTIONS,
    });

    if (values.help) {
      return { exitCode: 0, stdout: HELP_TEXT, stderr: '' };
    }

    if (values['validar-barras'] !== undefined) {
      const ok = validarCodigoBarras(values['validar-barras']);
      return { exitCode: ok ? 0 : 1, stdout: `${ok}\n`, stderr: '' };
    }

    if (values['validar-linha'] !== undefined) {
      const ok = validarLinhaDigitavel(values['validar-linha']);
      return { exitCode: ok ? 0 : 1, stdout: `${ok}\n`, stderr: '' };
    }

    const input = buildInput(values);
    const options: GerarBoletoOptions | undefined =
      values.seed !== undefined ? { seed: values.seed } : undefined;

    const boleto = gerarBoleto(input, options);
    return {
      exitCode: 0,
      stdout: `${JSON.stringify(boleto, null, 2)}\n`,
      stderr: '',
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return { exitCode: 1, stdout: '', stderr: `Erro: ${message}\n` };
  }
}

/* node:coverage disable */
const isDirectExecution =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isDirectExecution) {
  const result = runCli(process.argv.slice(2));
  if (result.stdout) {
    process.stdout.write(result.stdout);
  }
  if (result.stderr) {
    process.stderr.write(result.stderr);
  }
  process.exitCode = result.exitCode;
}
/* node:coverage enable */
