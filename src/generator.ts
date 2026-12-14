import { banks as banksRegistry, getBank } from './bank/registry.ts';
import { Boleto } from './boleto.ts';
import { serializeBoleto } from './serializer.ts';
import type {
  BankId,
  BankOptions,
  BoletoInput,
  BoletoJsonOutput,
  BoletoRuntime,
  GerarBoletoOptions,
} from './types.ts';
import { normalizeDate, utcToday } from './util/date.ts';
import { createSeededRng, mathRandom, type Rng, randomInt } from './util/random.ts';
import { capitalize, zeroPad } from './util/string.ts';

/**
 * Normaliza o input bruto do usuário para o formato de runtime.
 * Centraliza a definição de valores padrão e textos informativos.
 */
function prepararInput(input: Partial<BoletoInput>): BoletoRuntime {
  const banco = input.banco || (Object.keys(banksRegistry)[0] as BankId);

  const emissao = input.dataEmissao ? normalizeDate(input.dataEmissao) : utcToday();
  let vencimento: Date;

  if (input.dataVencimento) {
    vencimento = normalizeDate(input.dataVencimento);
  } else {
    vencimento = new Date(emissao.getTime());
    vencimento.setUTCDate(vencimento.getUTCDate() + 5);
  }

  // Lógica de textos padrão: movida para o gerador por ser uma regra de negócio visual,
  // não afetando o cálculo matemático do código de barras.
  const instrucoes =
    input.instrucoesPagamento ||
    'Sr. Caixa, cobrar multa de 2% após o vencimento. Receber até 10 dias após o vencimento.';

  const local =
    input.localPagamento ||
    `Até o vencimento, preferencialmente no Banco ${capitalize(String(banco))}`;

  return {
    ...input, // Preserva campos customizados (ex: cedente, cnpj, identificadores)
    banco,
    dataEmissao: emissao,
    dataVencimento: vencimento,
    valorDocumento: input.valorDocumento ?? 0,
    nossoNumero: input.nossoNumero ?? 0,
    agencia: input.agencia ?? 0,
    codigoCedente: input.codigoCedente ?? 0,
    carteira: input.carteira ?? 0,
    localPagamento: local,
    instrucoesPagamento: instrucoes,
  } as BoletoRuntime;
}

/**
 * Cria uma instância de Boleto e a converte para um formato serializável.
 */
export function criarBoleto(input: Partial<BoletoInput>): BoletoJsonOutput {
  const runtimeInput = prepararInput(input);
  return serializeBoleto(new Boleto(runtimeInput));
}

/**
 * Seleciona e formata uma carteira aleatória válida conforme as opções do banco.
 */
function gerarCarteira(options: BankOptions, rng: Rng): string {
  const index = randomInt(0, options.carteiras.length - 1, rng);
  return zeroPad(options.carteiras[index]!, options.digitosCarteira);
}

/**
 * Gera um Nosso Número como string com a quantidade de dígitos especificada pelo banco.
 */
function gerarNossoNumero(options: BankOptions, rng: Rng): string {
  const { min, max } = options.digitosNossoNumero;
  const digitos = min === max ? min : randomInt(min, max, rng);
  let resultado = String(randomInt(1, 9, rng));
  for (let i = 1; i < digitos; i++) {
    resultado += String(randomInt(0, 9, rng));
  }
  return resultado;
}

function resolveRng(options?: GerarBoletoOptions): Rng {
  if (options?.rng) {
    return options.rng;
  }
  if (options?.seed !== undefined) {
    return createSeededRng(options.seed);
  }
  return mathRandom;
}

/**
 * Gera um boleto com dados aleatórios para campos não preenchidos.
 */
export function gerarBoletoAleatorio(
  input?: Partial<BoletoInput>,
  options?: GerarBoletoOptions,
): BoletoJsonOutput {
  const rng = resolveRng(options);
  const bankIds = Object.keys(banksRegistry) as BankId[];
  const chooseBank = (): BankId => bankIds[randomInt(0, bankIds.length - 1, rng)]!;

  const provided: Partial<BoletoInput> = input ?? {};
  const banco = provided.banco ?? chooseBank();

  // Valida se o banco informado existe no registro
  const bank = getBank(banco);
  if (!bank) {
    throw new Error('Banco inválido.');
  }

  const defaults: Partial<BoletoInput> = {
    banco,
    valorDocumento: randomInt(1, 99_999, rng),
    nossoNumero: gerarNossoNumero(bank.options, rng),
    agencia: randomInt(1, 9_999, rng),
    codigoCedente: randomInt(1, 9_999_999, rng),
  };

  const merged = { ...defaults, ...provided };

  // Regra de negócio específica: carteiras variam conforme o banco
  if (merged.carteira == null) {
    merged.carteira = gerarCarteira(bank.options, rng);
  }

  return criarBoleto(merged);
}

/**
 * Função principal exportada para o utilizador final.
 */
export function gerarBoleto(
  input?: Partial<BoletoInput>,
  options?: GerarBoletoOptions,
): BoletoJsonOutput {
  return gerarBoletoAleatorio(input, options);
}
