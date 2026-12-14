import { mod10 } from './algorithm/checksum.ts';
import { dvBarraModulo11 } from './algorithm/febraban.ts';
import { onlyDigits } from './util/string.ts';

/**
 * Valida um código de barras FEBRABAN de 44 dígitos (formato e DV geral módulo 11).
 */
export function validarCodigoBarras(codigoBarras: string): boolean {
  const trimmed = codigoBarras.trim();
  if (!/^\d{44}$/.test(trimmed)) {
    return false;
  }

  const semDv = trimmed.substring(0, 4) + trimmed.substring(5);
  const dvInformado = Number(trimmed[4]);
  return dvInformado === dvBarraModulo11(semDv);
}

/**
 * Valida uma linha digitável FEBRABAN (formatada com pontos/espaços ou apenas 47 dígitos),
 * conferindo o módulo 10 dos 3 campos e o DV geral módulo 11 do código de barras reconstruído.
 */
export function validarLinhaDigitavel(linhaDigitavel: string): boolean {
  if (!/^[\d.\s]+$/.test(linhaDigitavel)) {
    return false;
  }

  const digits = onlyDigits(linhaDigitavel);
  if (digits.length !== 47) {
    return false;
  }

  const dv1Ok = Number(digits[9]) === mod10(digits.substring(0, 9));
  const dv2Ok = Number(digits[20]) === mod10(digits.substring(10, 20));
  const dv3Ok = Number(digits[31]) === mod10(digits.substring(21, 31));
  if (!dv1Ok || !dv2Ok || !dv3Ok) {
    return false;
  }

  const barcode =
    digits.substring(0, 3) +
    digits.substring(3, 4) +
    digits.substring(32, 33) +
    digits.substring(33, 47) +
    digits.substring(4, 9) +
    digits.substring(10, 20) +
    digits.substring(21, 31);

  return validarCodigoBarras(barcode);
}
