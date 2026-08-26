# Access Performance Reliability Assurance Architecture

## Reliability Control Model

The service manages access-performance reliability reviews for supplier-evidence records. Independent roles profile reliability, verify a reliability signal, validate resilience, certify reliability, and close the review record. Every permitted transition records the actor, request context, note, and timestamp.

The review starts with an evidence owner and may use one of three reliability scopes: `access_control_availability`, `evidence_export_durability`, or `exception_control_resilience`. The workflow advances from `submitted` through `reliability_profiled`, `signal_verified`, `resilience_validated`, and `reliability_certified` before reaching `reliability_closed`.

## Operational Safeguards

Transport, domain policy, validation, and persistence remain isolated. The process validates the listening port, binds to the local network interface, returns structured error contracts, handles termination signals, and atomically replaces `data/access-performance-reliability-reviews.json` after accepted updates. Rejected input, role, and state requests do not write a new record state.
