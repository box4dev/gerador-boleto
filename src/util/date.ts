const BR_DATE_REGEX = /^(\d{2})\/(\d{2})\/(\d{4})$/;

export function utcToday(): Date {
  const now = new Date();
  return normalizeDate(now);
}

export function normalizeDate(value: Date | string): Date {
  if (typeof value === 'string') {
    const match = BR_DATE_REGEX.exec(value.trim());
    if (match) {
      const day = Number(match[1]);
      const month = Number(match[2]);
      const year = Number(match[3]);
      const parsed = new Date(Date.UTC(year, month - 1, day));
      if (
        parsed.getUTCFullYear() !== year ||
        parsed.getUTCMonth() !== month - 1 ||
        parsed.getUTCDate() !== day
      ) {
        throw new Error(`Data inválida: ${value}`);
      }
      return parsed;
    }
  }

  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) {
    throw new Error(`Data inválida: ${value}`);
  }
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
}
