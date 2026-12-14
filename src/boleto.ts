import { mod11 } from './algorithm/checksum.ts';
import { getBank } from './bank/registry.ts';
import type { BankModule, BoletoRuntime } from './types.ts';

const RESERVED_KEYS = new Set(['bank', '_calculate', '__proto__', 'prototype', 'constructor']);

function sanitizeNumericField(
  name: string,
  value: number | string,
  maxDigits?: number,
): number | string {
  if (typeof value === 'number') {
    if (!Number.isFinite(value) || !Number.isInteger(value) || value < 0) {
      throw new Error(`Campo "${name}" inválido: esperado inteiro não negativo.`);
    }
    if (maxDigits !== undefined && String(value).length > maxDigits) {
      throw new Error(`Campo "${name}" excede o máximo de ${maxDigits} dígitos.`);
    }
    return value;
  }

  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (trimmed.length === 0 || !/^\d+$/.test(trimmed)) {
      throw new Error(`Campo "${name}" inválido: esperado apenas dígitos.`);
    }
    if (maxDigits !== undefined && trimmed.length > maxDigits) {
      throw new Error(`Campo "${name}" excede o máximo de ${maxDigits} dígitos.`);
    }
    return trimmed;
  }

  throw new Error(`Campo "${name}" inválido.`);
}

export class Boleto {
  #bank: BankModule;

  codigoBarras!: string;
  linhaDigitavel!: string;

  banco!: BoletoRuntime['banco'];
  codigoBanco!: string;
  dataEmissao!: Date;
  dataVencimento!: Date;
  valorDocumento!: BoletoRuntime['valorDocumento'];
  nossoNumero!: BoletoRuntime['nossoNumero'];
  nossoNumeroDv!: number;
  agencia!: BoletoRuntime['agencia'];
  codigoCedente!: BoletoRuntime['codigoCedente'];
  carteira!: BoletoRuntime['carteira'];

  // Permite que campos extras (instrucoesPagamento, localPagamento, etc)
  // existam na raiz da instância para serialização automática.
  [key: string]: unknown;

  constructor(input: BoletoRuntime) {
    const bank = getBank(input.banco);
    if (!bank) {
      throw new Error('Banco inválido.');
    }

    const valorDocumento = sanitizeNumericField('valorDocumento', input.valorDocumento, 10);
    const nossoNumero = sanitizeNumericField('nossoNumero', input.nossoNumero);
    const agencia = sanitizeNumericField('agencia', input.agencia);
    const codigoCedente = sanitizeNumericField('codigoCedente', input.codigoCedente);
    const carteira = sanitizeNumericField('carteira', input.carteira);

    /**
     * Mescla apenas propriedades próprias e não reservadas do input na instância.
     * Evita sobrescrita de membros internos (bank, _calculate) e prototype pollution.
     */
    for (const key of Object.keys(input)) {
      if (!RESERVED_KEYS.has(key)) {
        this[key] = input[key];
      }
    }

    this.valorDocumento = valorDocumento;
    this.nossoNumero = nossoNumero;
    this.agencia = agencia;
    this.codigoCedente = codigoCedente;
    this.carteira = carteira;

    this.#bank = bank;

    this.#calculate();
  }

  #calculate(): void {
    const codigo = this.#bank.options.codigo;
    this.codigoBanco = `${codigo}-${mod11(codigo)}`;
    this.nossoNumeroDv = mod11(String(this.nossoNumero));

    // A instância atual agora contém todos os dados necessários para o cálculo do banco
    this.codigoBarras = this.#bank.codBarras(this as unknown as BoletoRuntime);
    if (!/^\d{44}$/.test(this.codigoBarras)) {
      throw new Error(
        `Código de barras inválido: esperado 44 dígitos, obtido "${this.codigoBarras}".`,
      );
    }

    this.linhaDigitavel = this.#bank.linhaDigitavel(this.codigoBarras);
  }
}
