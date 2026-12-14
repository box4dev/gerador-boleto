import type { BankId, BankModule } from '../types.ts';
import { bradesco } from './bradesco.ts';
import { caixa } from './caixa.ts';
import { itau } from './itau.ts';
import { santander } from './santander.ts';

export const banks: Record<BankId, BankModule> = {
  bradesco,
  santander,
  caixa,
  itau,
};

export function getBank(id: string): BankModule | undefined {
  return Object.hasOwn(banks, id) ? banks[id as BankId] : undefined;
}
