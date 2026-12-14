import type { Rng } from './util/random.ts';

/** Lista de bancos suportados em tempo de execução */
export const BANCOS = ['bradesco', 'santander', 'caixa', 'itau'] as const;

/** IDs dos bancos com implementação emissor disponível */
export type BankId = (typeof BANCOS)[number];

/** Opções de controle da geração (não aparecem no JSON de saída) */
export interface GerarBoletoOptions {
  /** Semente para geração determinística (número ou string) */
  seed?: number | string;
  /** Gerador pseudoaleatório customizado (tem precedência sobre seed) */
  rng?: Rng;
}

/** Payload mínimo compartilhado + campos específicos por banco */
export interface BoletoInputBase {
  banco: BankId;
  dataEmissao?: Date | string;
  dataVencimento?: Date | string;
  valorDocumento: number | string;
  nossoNumero: number | string;
  agencia: number | string;
  codigoCedente: number | string;
  carteira: number | string;
  localPagamento?: string;
  instrucoesPagamento?: string;
  identificadorEmissao?: number | string;
  numeroDocumento?: number | string;
  cedente?: string;
  cedenteCnpj?: string;
  [key: string]: unknown;
}

export type BoletoInput = BoletoInputBase;

/** Instância mutável usada nos cálculos (datas como Date no objeto vivo) */
export type BoletoRuntime = BoletoInputBase & {
  dataEmissao: Date;
  dataVencimento: Date;
};

/** Saída JSON-serializável (datas ISO) */
export interface BoletoJsonOutput {
  banco: BankId;
  codigoBanco: string;
  codigoBarras: string;
  linhaDigitavel: string;
  dataEmissao: string;
  dataVencimento: string;
  valorDocumento: number | string;
  nossoNumero: number | string;
  nossoNumeroDv: number;
  agencia: number | string;
  codigoCedente: number | string;
  carteira: number | string;
  localPagamento: string;
  instrucoesPagamento: string;
  [key: string]: string | number | boolean | null | undefined;
}

export interface BankOptions {
  codigo: string;
  carteiras: readonly number[];
  digitosCarteira: number;
  digitosNossoNumero: { readonly min: number; readonly max: number };
}

export interface BankModule {
  options: BankOptions;
  codBarras: (boleto: BoletoRuntime) => string;
  linhaDigitavel: (codBarras: string) => string;
}
