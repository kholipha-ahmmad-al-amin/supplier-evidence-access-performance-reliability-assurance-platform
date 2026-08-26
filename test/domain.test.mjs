import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { AccessPerformanceReliabilityService } from '../src/domain.mjs';
import { AtomicStore } from '../src/store.mjs';

class MemoryStore {
  constructor() {
    this.database = { accessPerformanceReliabilityReviews: [] };
    this.writes = 0;
  }
  read() { return structuredClone(this.database); }
  write(data) { this.database = structuredClone(data); this.writes += 1; }
}

const owner = { id: 'owner-837', role: 'evidence_owner' };
const input = {
  supplierId: 'SUP-837',
  evidenceReference: 'EVD-837',
  reliabilityReference: 'RLY-837-ACCESS-01',
  reliabilityScope: 'access_control_availability'
};
const chain = [
  { action: 'profileReliability', role: 'reliability_profile_analyst' },
  { action: 'verifySignal', role: 'reliability_signal_verifier' },
  { action: 'validateResilience', role: 'reliability_resilience_validator' },
  { action: 'certifyReliability', role: 'reliability_authority' },
  { action: 'closeReliability', role: 'reliability_registrar' }
];

describe('AccessPerformanceReliabilityService', () => {
  it('records a complete independently controlled access-performance reliability lifecycle', () => {
    const store = new MemoryStore();
    const service = new AccessPerformanceReliabilityService(store);
    let review = service.submit(input, owner, 'request-submit-837');
    for (const step of chain) {
      review = service.transition(review.id, step.action, { note: `${step.action} completed` }, { id: step.role, role: step.role }, `request-${step.action}-837`);
    }
    expect(review.status).toBe('reliability_closed');
    expect(review.events.map((event) => event.type)).toContain('reliability_closed');
    expect(store.writes).toBe(6);
  });

  it('rejects invalid reliability scopes before persistence', () => {
    const store = new MemoryStore();
    const service = new AccessPerformanceReliabilityService(store);
    expect(() => service.submit({ ...input, reliabilityScope: 'other' }, owner, 'request-invalid-837')).toThrow('reliability scope is invalid');
    expect(store.writes).toBe(0);
  });

  it('preserves state when an actor lacks the required role', () => {
    const store = new MemoryStore();
    const service = new AccessPerformanceReliabilityService(store);
    const review = service.submit(input, owner, 'request-role-837');
    expect(() => service.transition(review.id, 'profileReliability', { note: 'attempt' }, owner, 'request-role-denied-837')).toThrow('role reliability_profile_analyst is required');
    expect(service.get(review.id).status).toBe('submitted');
    expect(store.writes).toBe(1);
  });

  it('creates an empty collection when the data file is absent', () => {
    const directory = mkdtempSync(join(tmpdir(), 'access-performance-reliability-'));
    try {
      const store = new AtomicStore(join(directory, 'data', 'access-performance-reliability-reviews.json'));
      expect(store.read()).toEqual({ accessPerformanceReliabilityReviews: [] });
      store.write({ accessPerformanceReliabilityReviews: [] });
      expect(store.read()).toEqual({ accessPerformanceReliabilityReviews: [] });
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });
});
