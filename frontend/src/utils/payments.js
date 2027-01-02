export function escapeCsvCell(value) {
  const str = String(value ?? '');
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function sortPayments(payments, sortBy = 'newest') {
  const sorted = [...payments];
  sorted.sort((a, b) => {
    if (sortBy === 'oldest') return new Date(a.date) - new Date(b.date);
    if (sortBy === 'highest') return Number(b.amount || 0) - Number(a.amount || 0);
    if (sortBy === 'lowest') return Number(a.amount || 0) - Number(b.amount || 0);
    return new Date(b.date) - new Date(a.date);
  });
  return sorted;
}

export function buildPaymentsCsv(payments) {
  const headers = ['Date', 'Type', 'Vehicle', 'Registration', 'Amount (INR)', 'Status', 'Transaction ID', 'Note'];
  const rows = payments.map((p) => {
    const carLabel = p.car ? `${p.car.brand || p.car.make || ''} ${p.car.model || ''}`.trim() : '';
    const dateStr = p.date ? new Date(p.date).toISOString().split('T')[0] : '';
    return [
      dateStr,
      p.paymentType || '',
      carLabel,
      p.car?.registrationNumber || '',
      Number(p.amount || 0),
      p.status || '',
      p.transactionId || '',
      p.note || '',
    ]
      .map(escapeCsvCell)
      .join(',');
  });
  return [headers.map(escapeCsvCell).join(','), ...rows].join('\r\n');
}
