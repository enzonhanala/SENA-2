export function formatMT(value: number, options?: { showDecimals?: boolean; symbol?: string }): string {
  const showDecimals = options?.showDecimals ?? true;
  const symbol = options?.symbol ?? 'MT';
  const abs = Math.abs(value);

  const formatted = new Intl.NumberFormat('pt-PT', {
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  }).format(abs);

  // Ensure consistent dot thousand separators and comma decimal separator
  const normalized = formatted
    .replace(/\u00a0/g, '.')
    .replace(/\s/g, '.');

  return `${symbol} ${normalized}`;
}

export function formatMTSigned(value: number, type: 'entrada' | 'saida', symbol = 'MT'): string {
  const prefix = type === 'entrada' ? '+ ' : '– ';
  return `${prefix}${formatMT(value, { symbol })}`;
}

export function formatMTShort(value: number, symbol = 'MT'): string {
  if (Math.abs(value) >= 1000) {
    const k = (value / 1000).toFixed(1).replace('.', ',');
    return `${symbol} ${k}k`;
  }
  return formatMT(value, { showDecimals: false, symbol });
}

export function getInitials(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return 'E';
  const parts = trimmed.split(/\s+/);
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return parts[0].charAt(0).toUpperCase();
}

export function getCurrentTimeString(): string {
  const now = new Date();
  return now.toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' });
}

export function getTodayISODate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function exportToCSV(filename: string, headers: string[], rows: (string | number)[][]): void {
  const escapeCell = (cell: string | number) => {
    const str = String(cell ?? '');
    if (str.includes(';') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const csvContent = [
    headers.map(escapeCell).join(';'),
    ...rows.map((r) => r.map(escapeCell).join(';')),
  ].join('\n');

  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
