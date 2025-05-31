
export function formatCurrency(amount: number): string {
  if (Math.abs(amount) >= 1000000) {
    return `${(amount / 1000000).toFixed(1)}M DH`;
  } else if (Math.abs(amount) >= 1000) {
    return `${(amount / 1000).toFixed(1)}K DH`;
  } else {
    return `${amount.toFixed(0)} DH`;
  }
}

export function formatNumber(num: number): string {
  return num.toLocaleString('fr-FR');
}

export function formatPercentage(value: number): string {
  return `${(value * 100).toFixed(1)}%`;
}

export function formatYears(years: number): string {
  return `${years} ${years === 1 ? 'année' : 'années'}`;
}
