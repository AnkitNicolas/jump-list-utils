# jump-list-utils

A sorted linked list with skip pointers for logarithmic search and insertion.

```js
import { JumpList } from 'jump-list-utils';

const list = new JumpList((a, b) => a - b);
list.insert(5);
list.insert(1);
list.insert(3);

console.log(list.toArray()); // [1, 3, 5]
console.log(list.contains(3)); // true
console.log(list.contains(4)); // false
console.log(list.size); // 3
```

## Why this exists

A plain sorted linked list gives O(n) search because you must walk from the head.
A balanced tree gives O(log n) but needs rotations and more code. This library
uses a two-level jump list: the bottom list holds every element, and a top list
holds roughly every sqrt(n) element as a skip node. Searching first walks the
skip list, then drops into the bottom list near the target. The trade-off is
that insertion and deletion rebuild the skip index in O(n), which keeps the
implementation small and the invariants easy to test. If your workload is
search-heavy and insert-light, this is a good fit.

## API

### `new JumpList(compare)`

Creates an empty list. `compare` must be a function `(a, b) => number` that
returns a negative number when `a < b`, zero when equal, and a positive number
when `a > b`. Throws `TypeError` if `compare` is not a function.

### `list.insert(value)`

Inserts `value` in sorted order. Returns `true` if inserted, `false` if an
equal value already exists. Duplicates are not stored.

### `list.contains(value)`

Returns `true` if `value` is in the list, `false` otherwise.

### `list.toArray()`

Returns a new array of all values in sorted order.

### `list.size`

Number of elements currently in the list.

## Edge case

The skip index is rebuilt on every insertion. For large lists this makes
insertion O(n), so the logarithmic search benefit is only realized when
insertions are infrequent relative to searches. The stride is
`max(2, ceil(sqrt(size)))`, which keeps the skip list short enough to be
useful even for small lists.

## Design notes

The window stores values eagerly rather than keeping running aggregates. Running
sums drift with floating point over long streams, and recomputing from a small
buffer is cheap enough that the drift is not worth the speed.

