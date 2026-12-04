# Envictica Circuit Breaker: Deterministic Fiduciary Guardrail & Policy Gate

[![License: Apache 2.0](https://img.shields.io/static/v1?label=License&message=Apache+2.0&color=blue)](https://opensource.org/licenses/Apache-2.0)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-blue?logo=typescript)](https://www.typescriptlang.org/)
[![Runtime Overhead](https://img.shields.io/static/v1?label=Latency+Overhead&message=sub-3.2ms&color=brightgreen)](docs/specs/stress-test-spec.md)
[![PII Egress](https://img.shields.io/static/v1?label=Air-Gap&message=Zero+PII+Egress&color=success)](https://envictica.com)
[![Circuit Breaker](https://img.shields.io/static/v1?label=Guardrail&message=Deterministic+L4&color=crimson)](https://envictica.com)

> **The enterprise policy execution engine that halts autonomous AI execution before legal liability occurs.**  
> Pair with [`legal-risk-engine`](https://github.com/sissyjo23/legal-risk-engine) for turnkey, air-gapped legal AI governance.

📊 **[Formal Enterprise Benchmark & Case Study Record (ENV-BENCH-2026-CS01)](docs/ENV-BENCH-2026-CS01.md)**

---

## 🏛️ Executive Summary

Generative AI introduces existential risk to legal workflows: probabilistic LLMs hallucinate citations, misstate statutory deadlines, and leak non-public client data across boundary perimeters.

**Circuit Breaker** is an enterprise-grade TypeScript/Node monorepo that provides a **fail-closed, deterministic firewall** between raw LLM outputs and downstream law firm systems (dockets, document automation, e-discovery, and client delivery). If confidence, statutory adherence, or citation authenticity drops below defined thresholds, Circuit Breaker trips in `< 3.2ms`—blocking the output and generating a cryptographically signed audit trace.
   [ Legal LLM / Agent Output ]
                 │
                 ▼
┌───────────────────────────────────────┐ │ Envictica Circuit Breaker (L4 Gate) │ │ ─────────────────────────────────── │ │ • Hallucination Verification │ │ • Statutory Deadline Enforcement │ │ • Zero-Knowledge PII Boundary │ │ • Fiduciary Duty Policy Matrix │ └──────────────────┬────────────────────┘ │ ┌───────────┴───────────┐ │ │ [Within Guardrails] [Breach Detected] │ │ ▼ ▼ ✅ Verified Output 🚨 CIRCUIT TRIPPED (Downstream PMS/DMS) • Instant Execution Halt (<3.2ms) • Tamper-Proof Audit Manifest • Escalation to Human Counsel


---

## ⚡ Core Capabilities

- **Deterministic Fiduciary Guardrails:** Replaces subjective "prompt guardrails" with enforceable TypeScript policy gates and formal schema proofs.
- **Microsecond Latency (<3.2ms):** Air-gapped runtime built on zero-copy serialization, introducing imperceptible overhead to production inference pipelines.
- **Zero PII Egress:** Evaluates and scrubs data within an isolated boundary before external vector or LLM routing occurs.
- **Fail-Closed Architecture:** Any unhandled anomaly, latency spike, or verification ambiguity automatically trips the breaker to protect attorney-client privilege.
- **Cryptographic Audit Plane:** Every evaluated token sequence generates a hash-chained verification receipt for compliance reporting and malpractice insurance defense.

---

## 📦 Monorepo Architecture

This workspace is managed via `pnpm` and modularized for enterprise extensibility:
Circuit_Breaker/ ├── .github/workflows/ # Automated CI/CD, evaluation matrix & policy verification ├── artifacts/ # Precompiled policy schemas & cryptographic receipt formats ├── lib/ # Core verification engines │ ├── gatekeeper/ # L4 runtime interceptor and policy evaluator │ ├── audit-trail/ # Hash-chained compliance ledger & telemetry │ └── parsers/ # Zero-dependency statutory and citation parsers ├── scripts/ # Benchmark suites, migration tools, and stress tests ├── pnpm-workspace.yaml # Monorepo configuration ├── tsconfig.base.json # Shared strict TypeScript configuration └── package.json # Root dependency manifest


---

## 🚀 Quick Start

### Prerequisites
- Node.js `>= 18.0.0`
- `pnpm` `>= 8.0.0`

### Installation

```bash
# Clone the repository
git clone https://github.com/sissyjo23/Circuit_Breaker.git
cd Circuit_Breaker

# Install workspace dependencies
pnpm install

# Build all packages
pnpm build
Basic Integration
import { CircuitBreaker, FiduciaryPolicy } from '@envictica/circuit-breaker';

const breaker = new CircuitBreaker({
  policy: FiduciaryPolicy.STRICT_COMPLIANCE,
  maxLatencyMs: 5.0,
  zeroPIIEgress: true,
  onTrip: (violation) => {
    console.error(`🚨 Circuit tripped: ${violation.reason} (Score: ${violation.riskScore})`);
    // Immediately block dispatch to client document system
  }
});

// Intercept legal AI output
const result = await breaker.evaluate({
  inputContext: queryContext,
  generatedOutput: llmCompletion,
  jurisdiction: 'US-FED'
});

if (result.passed) {
  await dispatchToClientSystem(result.sanitizedPayload);
} else {
  await quarantineForHumanReview(result.auditReceipt);
}
🛡️ The Envictica Ecosystem
Circuit Breaker is the policy orchestration plane of the Envictica Legal Governance Platform:

Component	Repository	Role
Circuit Breaker	Circuit_Breaker	Enterprise Policy Engine & Guardrail Gate (Monorepo)
Legal Risk Engine	legal-risk-engine	Open-Core Runtime & Evaluation Engine (Dockerized)
Control Plane	envictica.com (/reviews)	L4 Gate Decision Console & Browser-Local Audit Trail
🧪 Testing & Verification
Run the formal verification test suites and benchmark latency checks:

# Run unit and contract tests across all packages
pnpm test

# Run micro-benchmark latency suite (<3.2ms enforcement)
pnpm run test:latency

# Verify strict TypeScript type compliance
pnpm run typecheck
📄 License & Commercial Support
Core Engine: Distributed under the Apache 2.0 License.
Enterprise SLA & On-Premises Air-Gap Deployments: Contact enterprise@envictica.com or visit api.envictica.com.

## Security & Verification Reports
- [Web Security Baseline Report (envictica.com)](docs/security/web-security-report.html) — 60 PASS / 0 FAIL
- [API Security Baseline Report (api.envictica.com)](docs/security/api-security-report.html) — 58 PASS / 0 FAIL
