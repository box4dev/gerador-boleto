import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { runCli } from '../../src/cli.ts';

describe('Unit › CLI', () => {
  it('deve exibir ajuda com --help', () => {
    const res = runCli(['--help']);
    assert.equal(res.exitCode, 0);
    assert.match(res.stdout, /Uso: gerador-boleto/);
    assert.equal(res.stderr, '');
  });

  it('deve gerar boleto determinístico com --banco, --seed e campos opcionais', () => {
    const args = [
      '--banco',
      'bradesco',
      '--valor',
      '15990',
      '--emissao',
      '15/05/2026',
      '--vencimento',
      '25/05/2026',
      '--nosso-numero',
      '12345678901',
      '--agencia',
      '1229',
      '--cedente',
      '0000469',
      '--carteira',
      '25',
      '--seed',
      'cli-test',
    ];

    const res = runCli(args);
    assert.equal(res.exitCode, 0);
    assert.equal(res.stderr, '');

    const json = JSON.parse(res.stdout);
    assert.equal(json.banco, 'bradesco');
    assert.equal(json.valorDocumento, '15990');
    assert.equal(json.dataEmissao, '2026-05-15T00:00:00.000Z');
    assert.equal(json.dataVencimento, '2026-05-25T00:00:00.000Z');
    assert.match(json.codigoBarras, /^\d{44}$/);

    const validBarras = runCli(['--validar-barras', json.codigoBarras]);
    assert.equal(validBarras.exitCode, 0);
    assert.equal(validBarras.stdout, 'true\n');

    const validLinha = runCli(['--validar-linha', json.linhaDigitavel]);
    assert.equal(validLinha.exitCode, 0);
    assert.equal(validLinha.stdout, 'true\n');
  });

  it('deve retornar exitCode 1 para validações falsas ou erros de argumento', () => {
    const badBarras = runCli(['--validar-barras', '123']);
    assert.equal(badBarras.exitCode, 1);
    assert.equal(badBarras.stdout, 'false\n');

    const badLinha = runCli(['--validar-linha', '123']);
    assert.equal(badLinha.exitCode, 1);
    assert.equal(badLinha.stdout, 'false\n');

    const badBank = runCli(['--banco', 'inexistente']);
    assert.equal(badBank.exitCode, 1);
    assert.match(badBank.stderr, /Banco inválido/);

    const badFlag = runCli(['--flag-desconhecida']);
    assert.equal(badFlag.exitCode, 1);
    assert.match(badFlag.stderr, /Erro:/);
  });
});
