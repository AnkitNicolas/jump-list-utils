/**
 * A sorted linked list augmented with skip pointers.
 *
 * The structure is a two-level hierarchy: a bottom-level singly linked list
 * holds every element in sorted order, and a top-level list holds a subset of
 * the nodes as "skip" nodes. Each skip node has a `down` pointer to the same
 * node in the bottom list, and a `next` pointer to the next skip node.
 *
 * Why two levels? A full skip list with probabilistic levels is more complex
 * to reason about and to test deterministically. A two-level jump list gives
 * logarithmic search and insertion when the number of skip nodes is about the
 * square root of the total number of nodes, which is simple to maintain and
 * easy to verify. The trade-off is that insertion and deletion may rebuild the
 * skip index, costing O(n) in the worst case, but this keeps the code small
 * and the invariants obvious.
 */

class Node {
  /**
   * @param {*} value
   * @param {Node|null} next
   * @param {Node|null} down
   */
  constructor(value, next = null, down = null) {
    this.value = value;
    this.next = next;
    this.down = down;
  }
}

export class JumpList {
  /**
   * @param {(a: *, b: *) => number} compare
   *   Comparator returning a negative number if a < b, zero if equal, positive if a > b.
   *   The list is kept sorted according to this comparator.
   */
  constructor(compare) {
    if (typeof compare !== 'function') {
      throw new TypeError('compare must be a function');
    }
    this._compare = compare;
    this._head = null; // bottom-level head
    this._skipHead = null; // top-level head
    this._size = 0;
  }

  /**
   * Number of elements in the list.
   * @returns {number}
   */
  get size() {
    return this._size;
  }

  /**
   * Rebuilds the skip index from the bottom list.
   *
   * The skip stride is chosen as the integer square root of the size, rounded
   * up, with a minimum of 2. This keeps the number of skip nodes close to the
   * square root of the total, which balances the cost of traversing the skip
   * list and the bottom list during search.
   */
  _rebuildSkipIndex() {
    const stride = Math.max(2, Math.ceil(Math.sqrt(this._size)));
    let skipHead = null;
    let skipTail = null;
    let current = this._head;
    let index = 0;
    while (current !== null) {
      if (index % stride === 0) {
        const skipNode = new Node(current.value, null, current);
        if (skipTail === null) {
          skipHead = skipNode;
        } else {
          skipTail.next = skipNode;
        }
        skipTail = skipNode;
      }
      current = current.next;
      index += 1;
    }
    this._skipHead = skipHead;
  }

  /**
   * Inserts a value into the list, keeping it sorted.
   *
   * @param {*} value
   * @returns {boolean} true if the value was inserted, false if an equal value already exists.
   */
  insert(value) {
    if (this._head === null) {
      this._head = new Node(value);
      this._size = 1;
      this._rebuildSkipIndex();
      return true;
    }

    const cmp = this._compare;

    // Use skip pointers to find the predecessor at the bottom level.
    let prevSkip = null;
    let skip = this._skipHead;
    while (skip !== null && cmp(skip.value, value) < 0) {
      prevSkip = skip;
      skip = skip.next;
    }

    // Start from the bottom node corresponding to prevSkip, or the head.
    let current = prevSkip === null ? this._head : prevSkip.down;
    let prev = null;
    while (current !== null && cmp(current.value, value) < 0) {
      prev = current;
      current = current.next;
    }

    // If we found an equal element, do not insert a duplicate.
    if (current !== null && cmp(current.value, value) === 0) {
      return false;
    }

    const newNode = new Node(value, current);
    if (prev === null) {
      this._head = newNode;
    } else {
      prev.next = newNode;
    }
    this._size += 1;
    this._rebuildSkipIndex();
    return true;
  }

  /**
   * Checks whether a value is present in the list.
   *
   * @param {*} value
   * @returns {boolean}
   */
  contains(value) {
    let current = this._find(value);
    return current !== null && this._compare(current.value, value) === 0;
  }

  /**
   * Finds the first node with a value not less than the given value.
   *
   * @param {*} value
   * @returns {Node|null}
   */
  _find(value) {
    const cmp = this._compare;
    let prevSkip = null;
    let skip = this._skipHead;
    while (skip !== null && cmp(skip.value, value) < 0) {
      prevSkip = skip;
      skip = skip.next;
    }
    let current = prevSkip === null ? this._head : prevSkip.down;
    while (current !== null && cmp(current.value, value) < 0) {
      current = current.next;
    }
    return current;
  }

  /**
   * Returns the values in sorted order as an array.
   *
   * @returns {Array<*>}
   */
  toArray() {
    const result = [];
    let current = this._head;
    while (current !== null) {
      result.push(current.value);
      current = current.next;
    }
    return result;
  }
}
