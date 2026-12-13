import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TrackingCode } from '../../src/domain';
import { DEMO_CODES, SAMPLE_CODES } from '../../src/domain/constants/demo-tracking.constant';

test('TC-06.01.05 public examples use distinct, valid demo orders', (): void => {
  const seeded: Set<string> = new Set(Object.values(DEMO_CODES));
  assert.equal(seeded.size, Object.keys(DEMO_CODES).length);
  assert.ok(SAMPLE_CODES.length > 0);
  assert.equal(new Set(SAMPLE_CODES).size, SAMPLE_CODES.length);
  for (const code of SAMPLE_CODES) {
    assert.ok(seeded.has(code));
    assert.equal(new TrackingCode(code).getValue(), code);
  }
});
