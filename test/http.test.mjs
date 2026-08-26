import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.mjs';
import { AccessPerformanceReliabilityService } from '../src/domain.mjs';

class MemoryStore {
  constructor() { this.database = { accessPerformanceReliabilityReviews: [] }; }
  read() { return structuredClone(this.database); }
  write(data) { this.database = structuredClone(data); }
}

const headers = {
  'x-actor-id': 'owner-http-837',
  'x-actor-role': 'evidence_owner',
  'x-request-id': 'request-http-837'
};
const body = {
  supplierId: 'SUP-837',
  evidenceReference: 'EVD-837',
  reliabilityReference: 'RLY-837-ACCESS-01',
  reliabilityScope: 'access_control_availability'
};

describe('access-performance reliability HTTP transport', () => {
  it('returns a valid client request identifier for accepted submission', async () => {
    const app = createApp(new AccessPerformanceReliabilityService(new MemoryStore()));
    const response = await request(app).post('/access-performance-reliability-reviews').set(headers).send(body);
    expect(response.status).toBe(201);
    expect(response.headers['x-request-id']).toBe(headers['x-request-id']);
    expect(response.body.status).toBe('submitted');
  });

  it('returns a structured 422 error for invalid input', async () => {
    const app = createApp(new AccessPerformanceReliabilityService(new MemoryStore()));
    const response = await request(app).post('/access-performance-reliability-reviews').set(headers).send({ ...body, reliabilityScope: 'invalid' });
    expect(response.status).toBe(422);
    expect(response.body.error.code).toBe('invalid_input');
    expect(response.body.error.requestId).toBe(headers['x-request-id']);
  });
});
