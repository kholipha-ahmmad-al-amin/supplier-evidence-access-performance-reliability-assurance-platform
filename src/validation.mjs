import { inputError } from './errors.mjs';

export const text = (value, name) => {
  if (typeof value !== 'string' || !value.trim()) throw inputError(`${name} is required`);
  return value.trim();
};

export const reliabilityScope = (value) => {
  value = text(value, 'reliability scope');
  if (!['access_control_availability', 'evidence_export_durability', 'exception_control_resilience'].includes(value)) throw inputError('reliability scope is invalid');
  return value;
};

export const actor = (headers) => ({ id: headers['x-actor-id'], role: headers['x-actor-role'] });
