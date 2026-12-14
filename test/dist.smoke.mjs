import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { describe, it } from 'node:test';

const require = createRequire(import.meta.url);

const SAMPLE_INPUT = {
  banco: 'bradesco',
  dataEmissao: '15/05/2026',
  dataVencimento: '25/05/2026',
  valorDocumento: 99900,
  nossoNumero: '12345678901',
  agencia: '1229',
  codigoCedente: '0000469',
  carteira: '25',
};

describe('Smoke › dist (ESM, CJS & CLI)', () => {
  it('deve importar e executar gerarBoleto, BANCOS e validadores via ESM e CJS', async () => {
    const esm = await import('../dist/index.js');
    const cjs = require('../dist/index.cjs');

    assert.equal(typeof esm.gerarBoleto, 'function');
    assert.equal(typeof cjs.gerarBoleto, 'function');
    assert.deepEqual(esm.BANCOS, cjs.BANCOS);

    const outEsm = esm.gerarBoleto(SAMPLE_INPUT, { seed: 'smoke' });
    const outCjs = cjs.gerarBoleto(SAMPLE_INPUT, { seed: 'smoke' });

    assert.match(outEsm.codigoBarras, /^\d{44}$/);
    assert.equal(outEsm.linhaDigitavel.length, 54);
    assert.deepEqual(outEsm, outCjs);
    assert.equal(esm.validarCodigoBarras(outEsm.codigoBarras), true);
    assert.equal(cjs.validarLinhaDigitavel(outCjs.linhaDigitavel), true);
  });

  it('deve executar a CLI compilada em dist/cli.js', () => {
    const stdout = execFileSync(
      process.execPath,
      ['dist/cli.js', '--banco', 'itau', '--seed', 'smoke-cli'],
      { encoding: 'utf8' },
    );
    const parsed = JSON.parse(stdout);
    assert.equal(parsed.banco, 'itau');
    assert.match(parsed.codigoBarras, /^\d{44}$/);
  });
});
