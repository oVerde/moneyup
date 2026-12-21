const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const HTML_ESCAPE_MAP = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

export function formatMoney(amount) {
  return `${Number(amount || 0).toFixed(2).replace('.', ',')}€`;
}

export function formatTransactionPrice(amount) {
  const numericAmount = Number(amount || 0);
  const formattedText = formatMoney(Math.abs(numericAmount));

  if (numericAmount < 0) {
    return { text: `+${formattedText}`, isMoneyReceived: true };
  }
  return { text: formattedText, isMoneyReceived: false };
}

export function formatShortDate(isoDateString) {
  const date = new Date(isoDateString);
  if (Number.isNaN(date.getTime())) {
    return '—';
  }

  const day = String(date.getDate()).padStart(2, '0');
  const month = MONTH_NAMES[date.getMonth()];
  const year = date.getFullYear();
  return `${day} ${month} ${year}`;
}

export function getInitials(text) {
  const words = String(text || '')
    .trim()
    .split(/\s+/)
    .map((word) => word.replace(/[^a-zA-Z0-9À-ÿ]/g, ''))
    .filter(Boolean);

  if (words.length === 0) {
    return 'MU';
  }
  if (words.length === 1) {
    return words[0].slice(0, 2).toUpperCase();
  }
  return (words[0][0] + words[1][0]).toUpperCase();
}

export function escapeHtml(text) {
  if (text === null || text === undefined) {
    return '';
  }

  return String(text).replace(/[&<>"']/g, (character) => HTML_ESCAPE_MAP[character]);
}
