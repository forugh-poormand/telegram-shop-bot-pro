const test = require('node:test');
const assert = require('node:assert/strict');
const {
  yes,
  splitList,
  num,
  safeText,
  cartTotal,
  cartText,
} = require('../src/helpers');

test('yes detects Persian and English truthy values', () => {
  assert.equal(yes('بله'), true);
  assert.equal(yes('YES'), true);
  assert.equal(yes('خیر'), false);
});

test('splitList supports comma, Persian comma, and pipe separators', () => {
  assert.deepEqual(splitList('S, M، L | XL'), ['S', 'M', 'L', 'XL']);
});

test('num extracts numeric value from formatted price text', () => {
  assert.equal(num('1,250,000 تومان'), 1250000);
});

test('safeText escapes HTML-sensitive characters', () => {
  assert.equal(safeText('<b>A&B</b>'), '&lt;b&gt;A&amp;B&lt;/b&gt;');
});

test('cartTotal calculates total price using quantity', () => {
  const items = [
    { unit_price: 100000, qty: 2 },
    { unit_price: 50000, qty: 1 },
  ];
  assert.equal(cartTotal(items), 250000);
});

test('cartText returns empty cart message', () => {
  assert.equal(cartText([]), 'سبد خرید شما خالی است.');
});

test('cartText formats cart lines and total', () => {
  const text = cartText([
    { product_name: 'شومیز', size: 'M', color: 'آبی', qty: 2, unit_price: 300000 },
  ]);

  assert.match(text, /شومیز/);
  assert.match(text, /M/);
  assert.match(text, /آبی/);
  assert.match(text, /۶۰۰٬۰۰۰/);
});
