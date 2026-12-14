import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { describe, it } from 'node:test';

const require = createRequire(import.meta.url);

const SAMPLE_INPUT = {
  banco: 'bradesco',
  dataEmissao: '2026-05-15',
  dataVencimento: '2026-05-25',
  valorDocumento: 99900,
  nossoNumero: '12345678901',
  agencia: '1229',
  codigoCedente: '0000469',
  carteira: '25',
};

describe('Smoke › dist (ESM & CJS)', () => {
  it('deve importar e executar gerarBoleto via ESM e CJS com resultados idênticos', async () => {
    const esm = await import('../dist/index.js');
    const cjs = require('../dist/index.cjs');

    assert.equal(typeof esm.gerarBoleto, 'function');
    assert.equal(typeof cjs.gerarBoleto, 'function');

    const outEsm = esm.gerarBoleto(SAMPLE_INPUT);
    const outCjs = cjs.gerarBoleto(SAMPLE_INPUT);

    assert.match(outEsm.codigoBarras, /^\d{44}$/);
    assert.equal(outEsm.linhaDigitavel.length, 54);
    assert.deepEqual(outEsm, outCjs);
  });
});
