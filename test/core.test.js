import { test } from 'node:test';
import assert from 'node:assert/strict';
import { JumpList } from '../src/index.js';

function numberCompare(a, b) {
  return a - b;
}

test('empty list has size 0 and contains nothing', () => {
  const list = new JumpList(numberCompare);
  assert.equal(list.size, 0);
  assert.equal(list.contains(5), false);
  assert.deepEqual(list.toArray(), []);
});

test('insert keeps the list sorted', () => {
  const list = new JumpList(numberCompare);
  assert.equal(list.insert(5), true);
  assert.equal(list.insert(1), true);
  assert.equal(list.insert(3), true);
  assert.equal(list.insert(2), true);
  assert.equal(list.insert(4), true);
  assert.deepEqual(list.toArray(), [1, 2, 3, 4, 5]);
  assert.equal(list.size, 5);
});

test('insert rejects duplicates', () => {
  const list = new JumpList(numberCompare);
  assert.equal(list.insert(10), true);
  assert.equal(list.insert(10), false);
  assert.equal(list.size, 1);
  assert.deepEqual(list.toArray(), [10]);
});

test('contains finds existing and missing values', () => {
  const list = new JumpList(numberCompare);
  for (const v of [3, 1, 4, 1, 5, 9, 2, 6]) {
    list.insert(v);
  }
  assert.equal(list.contains(4), true);
  assert.equal(list.contains(7), false);
  assert.equal(list.contains(0), false);
  assert.equal(list.contains(10), false);
});

test('inserting at the beginning and end', () => {
  const list = new JumpList(numberCompare);
  list.insert(50);
  list.insert(10);
  list.insert(90);
  assert.deepEqual(list.toArray(), [10, 50, 90]);
  assert.equal(list.contains(10), true);
  assert.equal(list.contains(90), true);
});

test('works with custom comparator for strings', () => {
  const compare = (a, b) => a.localeCompare(b);
  const list = new JumpList(compare);
  list.insert('banana');
  list.insert('apple');
  list.insert('cherry');
  assert.deepEqual(list.toArray(), ['apple', 'banana', 'cherry']);
  assert.equal(list.contains('banana'), true);
  assert.equal(list.contains('date'), false);
});

test('handles many insertions and searches', () => {
  const list = new JumpList(numberCompare);
  const values = [];
  for (let i = 0; i < 100; i += 2) {
    values.push(i);
  }
  // Insert in reverse order to exercise the skip index rebuild.
  for (let i = values.length - 1; i >= 0; i--) {
    list.insert(values[i]);
  }
  assert.equal(list.size, 50);
  for (const v of values) {
    assert.equal(list.contains(v), true);
  }
  assert.equal(list.contains(1), false);
  assert.equal(list.contains(99), false);
  assert.deepEqual(list.toArray(), values);
});

test('constructor rejects non-function comparator', () => {
  assert.throws(() => new JumpList(null), TypeError);
  assert.throws(() => new JumpList(42), TypeError);
});
