import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { getBank } from '../../src/bank/registry.ts';
import { gerarBoleto } from '../../src/index.ts';
import type { BankId } from '../../src/types.ts';
import { BRADESCO_COMPLETO } from '../fixtures/boleto-fixtures.ts';

describe('Unit › Segurança & Integridade', () => {
  describe('Proteção contra prototype lookup no registro de bancos', () => {
    for (const maliciousId of [
      'toString',
      'constructor',
      '__proto__',
      'valueOf',
      'hasOwnProperty',
    ]) {
      it(`deve rejeitar banco="${maliciousId}" com "Banco inválido."`, () => {
        assert.equal(getBank(maliciousId), undefined);
        assert.throws(
          () => gerarBoleto({ banco: maliciousId as BankId }),
          (err) => err instanceof Error && err.message === 'Banco inválido.',
        );
      });
    }
  });

  describe('Proteção contra sobrescrita de propriedades internas', () => {
    it('deve ignorar tentativa de sobrescrever "bank" e "_calculate" via input', () => {
      const fakeBank = {
        options: { codigo: '999' },
        codBarras: () => '0'.repeat(44),
        linhaDigitavel: () => 'hacked',
      };

      const out = gerarBoleto({
        ...BRADESCO_COMPLETO.input,
        bank: fakeBank,
        _calculate: () => {
          throw new Error('hijacked');
        },
      });

      assert.equal(out.codigoBarras, BRADESCO_COMPLETO.expected.codigoBarras);
      assert.equal(out.linhaDigitavel, BRADESCO_COMPLETO.expected.linhaDigitavel);
      assert.equal(out.bank, undefined);
      assert.equal(out._calculate, undefined);
    });
  });

  describe('Validação de campos numéricos', () => {
    it('deve rejeitar valorDocumento negativo', () => {
      assert.throws(
        () => gerarBoleto({ ...BRADESCO_COMPLETO.input, valorDocumento: -100 }),
        /Campo "valorDocumento" inválido/,
      );
    });

    it('deve rejeitar valorDocumento não inteiro ou NaN/Infinity', () => {
      for (const badValue of [10.5, Number.NaN, Number.POSITIVE_INFINITY]) {
        assert.throws(
          () => gerarBoleto({ ...BRADESCO_COMPLETO.input, valorDocumento: badValue }),
          /Campo "valorDocumento" inválido/,
        );
      }
    });

    it('deve rejeitar valorDocumento acima de 10 dígitos', () => {
      assert.throws(
        () => gerarBoleto({ ...BRADESCO_COMPLETO.input, valorDocumento: 10_000_000_000 }),
        /excede o máximo de 10 dígitos/,
      );
    });

    it('deve rejeitar strings não numéricas em campos numéricos', () => {
      assert.throws(
        () => gerarBoleto({ ...BRADESCO_COMPLETO.input, agencia: '12ab' }),
        /Campo "agencia" inválido/,
      );
      assert.throws(
        () => gerarBoleto({ ...BRADESCO_COMPLETO.input, nossoNumero: '' }),
        /Campo "nossoNumero" inválido/,
      );
    });

    it('deve sanitizar espaços nas bordas de strings numéricas em todos os bancos', () => {
      const out = gerarBoleto({
        ...BRADESCO_COMPLETO.input,
        agencia: `  ${BRADESCO_COMPLETO.input.agencia}  `,
        codigoCedente: ` ${BRADESCO_COMPLETO.input.codigoCedente} `,
        nossoNumero: ` ${BRADESCO_COMPLETO.input.nossoNumero} `,
        carteira: ` ${BRADESCO_COMPLETO.input.carteira} `,
      });

      assert.equal(out.codigoBarras, BRADESCO_COMPLETO.expected.codigoBarras);
      assert.equal(out.linhaDigitavel, BRADESCO_COMPLETO.expected.linhaDigitavel);
      assert.equal(out.agencia, String(BRADESCO_COMPLETO.input.agencia));
    });
  });

  describe('Invariante do código de barras (44 dígitos)', () => {
    it('deve lançar erro se algum campo causar estouro além de 44 dígitos', () => {
      assert.throws(
        () => gerarBoleto({ ...BRADESCO_COMPLETO.input, agencia: '99999' }),
        /Código de barras inválido: esperado 44 dígitos/,
      );
    });
  });

  describe('Precisão de nossoNumero na Caixa (15–17 dígitos)', () => {
    it('deve gerar nossoNumero como string numérica válida sem perda de precisão', () => {
      for (let i = 0; i < 50; i++) {
        const out = gerarBoleto({ banco: 'caixa' });
        assert.equal(typeof out.nossoNumero, 'string');
        assert.match(String(out.nossoNumero), /^[1-9]\d{14,16}$/);
        assert.match(String(out.codigoBarras), /^\d{44}$/);
      }
    });
  });
});
