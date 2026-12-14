import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { Boleto } from '../../src/boleto.ts';
import type { BoletoRuntime } from '../../src/types.ts';

describe('Unit › Boleto', () => {
  it('deve inicializar com dados corretos e calcular atributos (Bradesco)', () => {
    const input: BoletoRuntime = {
      banco: 'bradesco',
      dataEmissao: new Date('2026-05-10T00:00:00.000Z'),
      dataVencimento: new Date('2026-05-17T00:00:00.000Z'),
      valorDocumento: 15990,
      nossoNumero: '12345678901',
      agencia: '1229',
      codigoCedente: '0000469',
      carteira: '25',
    };

    const boleto = new Boleto(input);

    assert.equal(boleto.banco, 'bradesco');
    assert.equal(boleto.codigoBanco, '237-2');
    assert.equal(boleto.bank, undefined); // módulo do banco encapsulado em campo privado (#bank)
    assert.equal(boleto.codigoBarras.length, 44);
    assert.equal(boleto.linhaDigitavel.length, 54);
    assert.equal(boleto.nossoNumeroDv, 0); // O DV calculado para esse nossoNúmero é 0
    assert.equal(typeof boleto.nossoNumeroDv, 'number');
  });

  it('deve preservar propriedades customizadas no objeto resultante', () => {
    const input: BoletoRuntime = {
      banco: 'santander',
      dataEmissao: new Date('2026-05-10T00:00:00.000Z'),
      dataVencimento: new Date('2026-05-17T00:00:00.000Z'),
      valorDocumento: 1000,
      nossoNumero: '1234567',
      agencia: '1234',
      codigoCedente: '1234567',
      carteira: '101',
      meuCampoCustomizado: 'valor customizado',
    } as any;

    const boleto = new Boleto(input);

    assert.equal(boleto.meuCampoCustomizado, 'valor customizado');
  });

  it('deve lançar erro se o banco fornecido for inválido', () => {
    const input = {
      banco: 'banco-ficticio',
      dataEmissao: new Date(),
      dataVencimento: new Date(),
    } as any;

    assert.throws(
      () => new Boleto(input),
      (err) => {
        assert.ok(err instanceof Error);
        assert.equal(err.message, 'Banco inválido.');
        return true;
      },
    );
  });
});
