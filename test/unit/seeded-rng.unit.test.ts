import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { BANCOS, createSeededRng, gerarBoleto } from '../../src/index.ts';

describe('Unit › Seeded RNG & BANCOS', () => {
  it('deve exportar a lista de bancos suportados em tempo de execução', () => {
    assert.deepEqual(BANCOS, ['bradesco', 'santander', 'caixa', 'itau']);
  });

  it('deve gerar boletos idênticos para a mesma seed numérica', () => {
    const a = gerarBoleto(
      { dataEmissao: '2026-05-15', dataVencimento: '2026-05-20' },
      { seed: 12345 },
    );
    const b = gerarBoleto(
      { dataEmissao: '2026-05-15', dataVencimento: '2026-05-20' },
      { seed: 12345 },
    );

    assert.deepEqual(a, b);
    assert.equal('seed' in a, false);
  });

  it('deve gerar boletos idênticos para a mesma seed string e distintos para seeds diferentes', () => {
    const base = { dataEmissao: '15/05/2026', dataVencimento: '20/05/2026' };
    const a = gerarBoleto(base, { seed: 'suite-pagamento-1' });
    const b = gerarBoleto(base, { seed: 'suite-pagamento-1' });
    const c = gerarBoleto(base, { seed: 'suite-pagamento-2' });

    assert.deepEqual(a, b);
    assert.notEqual(a.codigoBarras, c.codigoBarras);
  });

  it('deve aceitar rng customizado com precedência sobre seed', () => {
    const base = {
      banco: 'caixa' as const,
      dataEmissao: '2026-05-15',
      dataVencimento: '2026-05-20',
    };
    const a = gerarBoleto(base, { rng: createSeededRng(99), seed: 1 });
    const b = gerarBoleto(base, { rng: createSeededRng(99), seed: 2 });

    assert.deepEqual(a, b);
  });
});
