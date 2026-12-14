import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  BANCOS,
  gerarBoleto,
  validarCodigoBarras,
  validarLinhaDigitavel,
} from '../../src/index.ts';

function flipDigit(str: string, index: number): string {
  const next = (Number(str[index]) + 1) % 10;
  return `${str.slice(0, index)}${next}${str.slice(index + 1)}`;
}

describe('Unit › Validator', () => {
  it('deve validar código de barras e linha digitável gerados para todos os bancos', () => {
    for (const banco of BANCOS) {
      const boleto = gerarBoleto({ banco }, { seed: `validator-${banco}` });
      assert.equal(validarCodigoBarras(boleto.codigoBarras), true);
      assert.equal(validarLinhaDigitavel(boleto.linhaDigitavel), true);
      assert.equal(validarLinhaDigitavel(boleto.linhaDigitavel.replace(/\D/g, '')), true);
    }
  });

  it('deve rejeitar códigos de barras inválidos', () => {
    const { codigoBarras } = gerarBoleto({ banco: 'bradesco' }, { seed: 10 });
    assert.equal(validarCodigoBarras(''), false);
    assert.equal(validarCodigoBarras('123'), false);
    assert.equal(validarCodigoBarras(`${codigoBarras.slice(0, 43)}a`), false);
    assert.equal(validarCodigoBarras(flipDigit(codigoBarras, 4)), false);
  });

  it('deve rejeitar linhas digitáveis inválidas', () => {
    const { linhaDigitavel } = gerarBoleto({ banco: 'itau' }, { seed: 20 });
    const raw = linhaDigitavel.replace(/\D/g, '');

    assert.equal(validarLinhaDigitavel(''), false);
    assert.equal(validarLinhaDigitavel('abc'), false);
    assert.equal(validarLinhaDigitavel(raw.slice(0, 46)), false);
    assert.equal(validarLinhaDigitavel(flipDigit(raw, 9)), false); // DV campo 1
    assert.equal(validarLinhaDigitavel(flipDigit(raw, 20)), false); // DV campo 2
    assert.equal(validarLinhaDigitavel(flipDigit(raw, 31)), false); // DV campo 3
    assert.equal(validarLinhaDigitavel(flipDigit(raw, 32)), false); // DV geral
  });
});
