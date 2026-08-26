import { conflict, forbidden, missing } from './errors.mjs';
import { reliabilityScope, text } from './validation.mjs';

const transitions = {
  profileReliability: { from: 'submitted', to: 'reliability_profiled', role: 'reliability_profile_analyst', event: 'reliability_profiled' },
  verifySignal: { from: 'reliability_profiled', to: 'signal_verified', role: 'reliability_signal_verifier', event: 'reliability_signal_verified' },
  validateResilience: { from: 'signal_verified', to: 'resilience_validated', role: 'reliability_resilience_validator', event: 'reliability_resilience_validated' },
  certifyReliability: { from: 'resilience_validated', to: 'reliability_certified', role: 'reliability_authority', event: 'reliability_certified' },
  closeReliability: { from: 'reliability_certified', to: 'reliability_closed', role: 'reliability_registrar', event: 'reliability_closed' }
};

const timestamp = () => new Date().toISOString();
const requireRole = (actor, role) => {
  if (!actor?.id || actor.role !== role) throw forbidden(`role ${role} is required`);
};

export class AccessPerformanceReliabilityService {
  constructor(store) {
    this.store = store;
  }

  submit(input, actor, requestId) {
    requireRole(actor, 'evidence_owner');
    const database = this.store.read();
    const now = timestamp();
    const review = {
      id: crypto.randomUUID(),
      supplierId: text(input.supplierId, 'supplier id'),
      evidenceReference: text(input.evidenceReference, 'evidence reference'),
      reliabilityReference: text(input.reliabilityReference, 'reliability reference'),
      reliabilityScope: reliabilityScope(input.reliabilityScope),
      status: 'submitted',
      createdAt: now,
      updatedAt: now,
      events: [{ type: 'access_performance_reliability_submitted', actorId: actor.id, requestId, at: now }]
    };
    database.accessPerformanceReliabilityReviews.push(review);
    this.store.write(database);
    return review;
  }

  transition(id, action, input, actor, requestId) {
    const policy = transitions[action];
    if (!policy) throw missing('action was not found');
    requireRole(actor, policy.role);
    const database = this.store.read();
    const review = database.accessPerformanceReliabilityReviews.find((entry) => entry.id === id);
    if (!review) throw missing('access-performance reliability review was not found');
    if (review.status !== policy.from) throw conflict(`access-performance reliability review must be ${policy.from}`);
    const note = text(input.note, 'note');
    const now = timestamp();
    review.status = policy.to;
    review.updatedAt = now;
    review.events.push({ type: policy.event, actorId: actor.id, requestId, note, at: now });
    database.accessPerformanceReliabilityReviews = database.accessPerformanceReliabilityReviews.map((entry) => entry.id === id ? review : entry);
    this.store.write(database);
    return review;
  }

  get(id) {
    const review = this.store.read().accessPerformanceReliabilityReviews.find((entry) => entry.id === id);
    if (!review) throw missing('access-performance reliability review was not found');
    return review;
  }
}
