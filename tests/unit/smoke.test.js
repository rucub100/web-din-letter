// @ts-check
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

describe('unit test harness', () => {
  it('runs native ESM tests with node:test', () => {
    assert.strictEqual(1 + 1, 2);
  });
});
