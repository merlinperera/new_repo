import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculateTotal, GROUP_DISCOUNT_MIN } from '../../src/pricing.js';

test('one passenger pays the unit price', () => {
  assert.equal(calculateTotal(25, 1), 25);
});

test('three passengers pay full price (no group discount yet)', () => {
  assert.equal(calculateTotal(25, 3), 75);
});

test('four passengers get the 10% group discount', () => {
  assert.equal(GROUP_DISCOUNT_MIN, 4);
  assert.equal(calculateTotal(25, 4), 90);
});

test('group discount is rounded to cents', () => {
  assert.equal(calculateTotal(12.5, 5), 56.25);
  assert.equal(calculateTotal(9.5, 4), 34.2);
});
