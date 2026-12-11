import test from 'node:test';
import assert from 'node:assert/strict';
import { parseOffer } from '../src/parse.ts';
import { compareOffers, formatMoney } from '../src/compare.ts';

test('parses grams into kilograms', () => {
  const offer = parseOffer('500g:2.49');
  assert.equal(offer.baseQuantity, 0.5);
  assert.ok(Math.abs(offer.unitPrice - 4.98) < 1e-9);
});

test('parses kilograms', () => {
  const offer = parseOffer('1kg:4.20');
  assert.equal(offer.baseUnit, 'kg');
  assert.equal(offer.unitPrice, 4.2);
});

test('rejects missing price', () => {
  assert.throws(() => parseOffer('500g'), /Expected quantity:price/);
});

test('rejects unknown units', () => {
  assert.throws(() => parseOffer('500stone:2.49'), /Unsupported unit/);
});

test('rejects zero quantity', () => {
  assert.throws(() => parseOffer('0g:1.00'), /greater than zero/);
});

test('sorts offers by unit price', () => {
  const comparison = compareOffers([parseOffer('500g:2.49'), parseOffer('1kg:4.20')]);
  assert.equal(comparison.best.label, '1kg:4.20');
  assert.ok(Math.abs(comparison.savingsPerBase - 0.78) < 1e-9);
});

test('rejects mixed mass and volume', () => {
  assert.throws(
    () => compareOffers([parseOffer('1kg:4.20'), parseOffer('1l:2.00')]),
    /Cannot compare mass and volume/,
  );
});

test('formats money with a prefix', () => {
  assert.equal(formatMoney(4.2), '$4.20');
  assert.equal(formatMoney(4.2, 'USD '), 'USD 4.20');
});
