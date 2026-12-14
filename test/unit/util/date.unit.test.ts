import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { normalizeDate, utcToday } from '../../../src/util/date.ts';

describe('Unit › Util › normalizeDate', () => {
  it('deve aceitar objeto Date válido', () => {
    const result = normalizeDate(new Date('2026-05-17T15:30:00.000Z'));
    assert.ok(result instanceof Date);
    assert.equal(result.getUTCFullYear(), 2026);
    assert.equal(result.getUTCMonth(), 4);
    assert.equal(result.getUTCDate(), 17);
  });

  it('deve aceitar string ISO completa', () => {
    const result = normalizeDate('2026-05-17T00:00:00.000Z');
    assert.equal(result.getUTCDate(), 17);
  });

  it('deve aceitar string curta YYYY-MM-DD', () => {
    const result = normalizeDate('2026-05-17');
    assert.equal(result.getUTCDate(), 17);
  });

  it('deve aceitar string no formato brasileiro DD/MM/YYYY', () => {
    const result = normalizeDate('17/05/2026');
    assert.equal(result.getUTCFullYear(), 2026);
    assert.equal(result.getUTCMonth(), 4);
    assert.equal(result.getUTCDate(), 17);
    assert.equal(result.toISOString(), '2026-05-17T00:00:00.000Z');
  });

  it('deve aceitar ano bissexto em DD/MM/YYYY e rejeitar datas inexistentes', () => {
    assert.equal(normalizeDate('29/02/2024').toISOString(), '2024-02-29T00:00:00.000Z');
    assert.throws(() => normalizeDate('29/02/2025'), /Data inválida/);
    assert.throws(() => normalizeDate('31/02/2026'), /Data inválida/);
    assert.throws(() => normalizeDate('32/01/2026'), /Data inválida/);
    assert.throws(() => normalizeDate('15/13/2026'), /Data inválida/);
  });

  it('deve normalizar para meia-noite UTC', () => {
    const result = normalizeDate(new Date('2026-05-17T15:30:45.123Z'));
    assert.equal(result.getUTCHours(), 0);
    assert.equal(result.getUTCMinutes(), 0);
    assert.equal(result.getUTCSeconds(), 0);
    assert.equal(result.getUTCMilliseconds(), 0);
  });

  it('deve retornar nova instância', () => {
    const input = new Date('2026-05-17T00:00:00.000Z');
    assert.notEqual(normalizeDate(input), input);
  });

  it('deve produzir mesmo resultado para Date e string', () => {
    const a = normalizeDate(new Date('2026-05-17T00:00:00.000Z'));
    const b = normalizeDate('2026-05-17T00:00:00.000Z');
    assert.equal(a.getTime(), b.getTime());
  });

  it('deve lançar erro para string inválida', () => {
    assert.throws(() => normalizeDate('xyz'), /Data inválida/);
  });

  it('deve lançar erro para string vazia', () => {
    assert.throws(() => normalizeDate(''), /Data inválida/);
  });

  it('deve lançar erro para Date inválida (NaN)', () => {
    assert.throws(() => normalizeDate(new Date('not-a-date')), /Data inválida/);
  });

  it('deve incluir o valor inválido na mensagem de erro', () => {
    assert.throws(
      () => normalizeDate('xyz-invalid'),
      (err) => {
        assert.ok(err instanceof Error);
        assert.ok(err.message.includes('xyz-invalid'));
        return true;
      },
    );
  });
});

describe('Unit › Util › utcToday', () => {
  it('deve retornar uma instância de Date', () => {
    assert.ok(utcToday() instanceof Date);
  });

  it('deve retornar data de hoje (UTC)', () => {
    const result = utcToday();
    const now = new Date();
    assert.equal(result.getUTCFullYear(), now.getUTCFullYear());
    assert.equal(result.getUTCMonth(), now.getUTCMonth());
    assert.equal(result.getUTCDate(), now.getUTCDate());
  });

  it('deve retornar meia-noite UTC', () => {
    const result = utcToday();
    assert.equal(result.getUTCHours(), 0);
    assert.equal(result.getUTCMinutes(), 0);
    assert.equal(result.getUTCSeconds(), 0);
  });

  it('deve retornar instâncias diferentes a cada chamada', () => {
    const a = utcToday();
    const b = utcToday();
    assert.notEqual(a, b);
    assert.equal(a.getTime(), b.getTime());
  });
});
