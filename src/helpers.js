function norm(value) {
  return String(value ?? '').trim();
}

function yes(value) {
  return ['بله', 'yes', 'true', '1', 'y'].includes(norm(value).toLowerCase());
}

function splitList(value) {
  return norm(value)
    .split(/[,،|]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function num(value) {
  const match = String(value ?? '').replace(/,/g, '').match(/[0-9]+(\.[0-9]+)?/);
  return match ? Number(match[0]) : 0;
}

function safeText(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function money(value, locale = 'fa-IR') {
  return Number(value || 0).toLocaleString(locale);
}

function cartTotal(items) {
  return items.reduce(
    (sum, item) => sum + Number(item.unit_price || 0) * Number(item.qty || 1),
    0,
  );
}

function cartText(items, options = {}) {
  const currency = options.currency || 'تومان';
  const reservationMinutes = options.reservationMinutes || 30;

  if (!items.length) {
    return 'سبد خرید شما خالی است.';
  }

  const lines = items.map((item, index) => {
    const size = item.size ? ` / ${safeText(item.size)}` : '';
    const color = item.color ? ` / ${safeText(item.color)}` : '';
    return `${index + 1}. ${safeText(item.product_name)}${size}${color} × ${item.qty} — ${money(item.unit_price)}`;
  });

  return `🧺 سبد خرید شما:\n\n${lines.join('\n')}\n\nجمع: ${money(cartTotal(items))} ${currency}\n⏳ رزرو پس از ثبت سفارش ${reservationMinutes} دقیقه اعتبار دارد.`;
}

module.exports = {
  norm,
  yes,
  splitList,
  num,
  safeText,
  money,
  cartTotal,
  cartText,
};
