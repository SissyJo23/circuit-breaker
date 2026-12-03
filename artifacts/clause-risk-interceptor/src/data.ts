export type Evidence = {
  id: string;
  label: string;
  hash: string;
};

export type Decision = {
  id: string;
  title: string;
  counterparty: string;
  assignedToMe: boolean;
  riskTier: string;
  severity: 'critical' | 'high' | 'moderate';
  sla: string;
  submittedBy: string;
  independentReviewer: string;
  clauseExcerpt: string;
  gateRationale: string;
  evidence: Evidence[];
};

export type AuditLog = {
  timestamp: string;
  clauseHash: string;
  document: string;
  verdict: string;
  latency: string;
  proofId: string;
  rationale?: string;
};

export type Rule = {
  code: string;
  title: string;
  detail: string;
};

export type Evaluation = {
  riskScore: number;
  tier: string;
  latency: string;
  verdict: 'BLOCKED' | 'FLAGGED' | 'PASSED';
  action: 'INTERCEPT' | 'REVIEW' | 'PASS';
  triggeredRules: Rule[];
  evidenceHash: string;
  redline: string;
  rationale: string;
};

export type ClausePreset = {
  id: string;
  label: string;
  text: string;
  result: Evaluation;
};

export const initialDecisions: Decision[] = [
  {
    id: 'DEC-4092',
    title: 'Cross-Border Indemnification Cap — Series B MSA',
    counterparty: 'Aetheris Cloud Infrastructure Ltd.',
    assignedToMe: true,
    riskTier: 'Tier-4 Flag',
    severity: 'high',
    sla: '1h 42m',
    submittedBy: 'M. Vance (Deal Desk)',
    independentReviewer: 'K. Thorne (Fiduciary Counsel)',
    clauseExcerpt:
      'Notwithstanding Section 11.2, Vendor’s aggregate liability arising out of cross-border statutory data fines shall be capped at 1.0x fees paid in the preceding six (6) months, excluding gross negligence.',
    gateRationale:
      'Proposed 6-month fee cap falls below the Tier-4 Fiduciary Minimum (24-month trailing fees or $2.5M floor) for cross-border regulatory indemnification.',
    evidence: [
      {
        id: 'EV-881',
        label: 'Fiduciary Risk Policy §4.2 (Indemnity Floors)',
        hash: '0x9f84...3b1c',
      },
      {
        id: 'EV-882',
        label: 'Prior Executed Precedent — Q3 Enterprise MSA',
        hash: '0x4a12...9e0d',
      },
      {
        id: 'EV-883',
        label: 'Counterparty Exposure Assessment Matrix',
        hash: '0x7c31...5f4a',
      },
    ],
  },
  {
    id: 'DEC-4095',
    title: 'Sub-Processor Data Residency Override — EU Cloud Annex',
    counterparty: 'NordicGrid Analytics AB',
    assignedToMe: true,
    riskTier: 'Tier-4 Flag',
    severity: 'critical',
    sla: '48m',
    submittedBy: 'S. Patel (Procurement)',
    independentReviewer: 'K. Thorne (Fiduciary Counsel)',
    clauseExcerpt:
      'Processor may route telemetry metadata through US-East failover clusters during scheduled maintenance windows without prior written authorization from Controller.',
    gateRationale:
      'Air-Gap & Sovereign Residency Rule 12-B triggered: Automatic failover outside EEA requires explicit residency binding and prior Controller sign-off.',
    evidence: [
      {
        id: 'EV-904',
        label: 'GDPR Article 46 Transfer Impact Assessment',
        hash: '0x2d90...1a7b',
      },
      {
        id: 'EV-905',
        label: 'Zero-Egress Telemetry Architecture Attestation',
        hash: '0x6e15...8c2e',
      },
      {
        id: 'EV-906',
        label: 'DPO Pre-Screening Memo #2026-14',
        hash: '0x1b47...4d9f',
      },
      {
        id: 'EV-907',
        label: 'Sub-Processor SOC2 Type II Bridge Letter',
        hash: '0x8f22...0e6a',
      },
    ],
  },
  {
    id: 'DEC-4101',
    title: 'Limitation of Liability Carve-Out — Vendor Master Agreement',
    counterparty: 'Stratos Financial Systems',
    assignedToMe: true,
    riskTier: 'Elevated Review',
    severity: 'moderate',
    sla: '4h 15m',
    submittedBy: 'D. Chen (Commercial Ops)',
    independentReviewer: 'K. Thorne (Fiduciary Counsel)',
    clauseExcerpt:
      'Neither party shall be liable for indirect, incidental, or consequential damages, provided that breaches of Confidentiality under Section 8 remain subject to the Super-Cap.',
    gateRationale:
      'Confirm alignment of confidentiality Super-Cap multiplier (3x TCV) with institutional treasury custody standards.',
    evidence: [
      {
        id: 'EV-912',
        label: 'Standard Playbook Deviation Log #77',
        hash: '0x5c09...7a3d',
      },
      {
        id: 'EV-913',
        label: 'Treasury Custody Rider v3.1',
        hash: '0x3e71...2b8c',
      },
    ],
  },
  {
    id: 'DEC-4088',
    title: 'IP Ownership & Derivative Model Weights — AI Advisory SOW',
    counterparty: 'Vanguard Quant Labs',
    assignedToMe: false,
    riskTier: 'Tier-4 Flag',
    severity: 'high',
    sla: '3h 10m',
    submittedBy: 'R. Alvarez (R&D Ops)',
    independentReviewer: 'H. Mercer (IP Counsel)',
    clauseExcerpt:
      'Consultant retains joint rights to fine-tuned parameter weights trained on Client’s anonymized fiduciary transaction schemas.',
    gateRationale:
      'Strict IP Isolation Policy prohibits vendor retention of derivative weights trained on proprietary schemas.',
    evidence: [
      {
        id: 'EV-850',
        label: 'IP Isolation & Model Weights Charter §2.1',
        hash: '0x7a11...4f9c',
      },
      {
        id: 'EV-851',
        label: 'Data Sanitization Pipeline Audit',
        hash: '0x9b30...1e2a',
      },
    ],
  },
  {
    id: 'DEC-4084',
    title: 'Audit Rights & 72-Hour Breach Notification — Custody Addendum',
    counterparty: 'Meridian Institutional Trust',
    assignedToMe: false,
    riskTier: 'Elevated Review',
    severity: 'moderate',
    sla: '6h 05m',
    submittedBy: 'L. Gomez (Compliance)',
    independentReviewer: 'H. Mercer (IP Counsel)',
    clauseExcerpt:
      'Custodian shall notify Institution without undue delay, and in no event later than seventy-two (72) hours after confirming a Security Incident.',
    gateRationale:
      'Verify trigger definition against SEC/OCC fiduciary reporting timelines.',
    evidence: [
      {
        id: 'EV-831',
        label: 'Regulatory Incident Window Benchmark',
        hash: '0x1f64...8a9b',
      },
    ],
  },
];

export const initialAudit: AuditLog[] = [
  {
    timestamp: '12:48:19 UTC',
    clauseHash: '0x8f92...e41a',
    document: 'Series B MSA — Indemnity Clause §11.4',
    verdict: 'FLAGGED',
    latency: '2.4ms',
    proofId: 'PRF-2026-9941',
  },
  {
    timestamp: '12:41:03 UTC',
    clauseHash: '0x3b10...7c29',
    document: 'EU Cloud Annex — Sub-Processor Routing',
    verdict: 'BLOCKED',
    latency: '2.9ms',
    proofId: 'PRF-2026-9940',
  },
  {
    timestamp: '12:33:51 UTC',
    clauseHash: '0x6d45...1a8f',
    document: 'Treasury Custody NDA — Mutual Confidentiality',
    verdict: 'PASSED',
    latency: '1.8ms',
    proofId: 'PRF-2026-9939',
  },
  {
    timestamp: '12:19:44 UTC',
    clauseHash: '0x9e02...4f12',
    document: 'AI Advisory SOW — Model Weight Retention',
    verdict: 'BLOCKED',
    latency: '3.1ms',
    proofId: 'PRF-2026-9938',
  },
];

export const clausePresets: ClausePreset[] = [
  {
    id: 'uncapped-damages',
    label: 'Uncapped Consequential Damages',
    text: 'In no event shall Customer’s liability for consequential, indirect, or punitive damages arising from third-party IP claims be capped, and Vendor assumes zero indemnification obligations for algorithmic output drift.',
    result: {
      riskScore: 94,
      tier: 'Tier-4 Critical Block',
      latency: '2.6ms',
      verdict: 'BLOCKED',
      action: 'INTERCEPT',
      triggeredRules: [
        {
          code: 'FID-CAP-01',
          title: 'Asymmetric Uncapped Liability Exposure',
          detail:
            'The sample clause includes uncapped damages and no reciprocal vendor indemnity.',
        },
        {
          code: 'AI-GOV-09',
          title: 'Algorithmic Drift Disclaimer',
          detail:
            'The sample clause disclaims responsibility for algorithmic output drift.',
        },
      ],
      evidenceHash: '0x94fa...c318',
      redline:
        'Illustrative suggestion: define a liability cap and list any intended exceptions for review by counsel.',
      rationale:
        'The sample contains several high-impact liability signals. This rule match is for demonstration only.',
    },
  },
  {
    id: 'mutual-nda',
    label: 'Standard Mutual NDA Clause',
    text: 'Each party shall hold Confidential Information in strict confidence using no less than reasonable care for a period of five (5) years, excluding information independently developed without reference to Confidential Information.',
    result: {
      riskScore: 12,
      tier: 'Tier-1 Verified Pass',
      latency: '1.7ms',
      verdict: 'PASSED',
      action: 'PASS',
      triggeredRules: [
        {
          code: 'STD-NDA-04',
          title: 'Standard Confidentiality Terms',
          detail:
            'The sample contains a mutual confidentiality term and an independent-development carve-out.',
        },
      ],
      evidenceHash: '0x12bc...884d',
      redline:
        'No illustrative redline suggested. This is not a legal review.',
      rationale:
        'No high-impact trigger in this sample matched the local demonstration rules.',
    },
  },
  {
    id: 'ai-training-grant',
    label: 'Autonomous AI Training Rights Grant',
    text: 'Provider is granted a perpetual, irrevocable, worldwide license to ingest, tokenize, and train foundation models on Customer’s submitted contract metadata and audit logs to improve Provider’s commercial services.',
    result: {
      riskScore: 98,
      tier: 'Tier-4 Air-Gap Breach',
      latency: '2.9ms',
      verdict: 'BLOCKED',
      action: 'INTERCEPT',
      triggeredRules: [
        {
          code: 'AIR-GAP-00',
          title: 'Model Training Rights',
          detail:
            'The sample grants broad model-training rights over contract data.',
        },
      ],
      evidenceHash: '0x98de...019f',
      redline:
        'Illustrative suggestion: specify permitted data uses and prohibit unapproved model training for counsel review.',
      rationale:
        'The sample grants broad rights to use contract material for model training. This local rule is illustrative only.',
    },
  },
];

export const contractTypes = [
  { value: 'SaaS', label: 'Enterprise Cloud & SaaS Agreement' },
  {
    value: 'Intellectual Property',
    label: 'Intellectual Property & Licensing',
  },
  { value: 'NDA', label: 'Mutual Non-Disclosure Agreement (NDA)' },
  {
    value: 'Employment',
    label: 'Executive Employment & Restrictive Covenants',
  },
];

export const evaluationProfiles = [
  'Tier-4 Fail-Closed',
  'Tier-3 Sovereign Cloud',
  'Tier-2 Commercial Standard',
];

export function assessClause(
  clause: string,
  contractType: string,
  profile: string,
): Omit<Evaluation, 'latency' | 'evidenceHash'> {
  const text = clause.toLowerCase();
  const rules: Rule[] = [];
  let score = 12;

  if (/uncapped|unlimited|no cap|without limit|not be capped/.test(text)) {
    score += 73;
    rules.push({
      code: 'FID-CAP-01',
      title: 'Uncapped Liability Language',
      detail:
        'The clause contains wording that can describe an uncapped liability obligation.',
    });
  }
  if (
    /train foundation models|model training|train on|training rights|perpetual.*license/.test(
      text,
    )
  ) {
    score += 38;
    rules.push({
      code: 'AI-GOV-09',
      title: 'Broad Data-Use or Training Rights',
      detail:
        'The text refers to persistent data-use rights or model training.',
    });
  }
  if (
    /outside the eea|outside.*region|any region|cross-border|cross border|us-east/.test(
      text,
    )
  ) {
    score += 35;
    rules.push({
      code: 'AIR-GAP-00',
      title: 'Cross-Border Processing Signal',
      detail:
        'The clause refers to processing or routing data across regions.',
    });
  }
  if (/indemnif|consequential damages|gross negligence/.test(text)) {
    score += 22;
    rules.push({
      code: 'FID-IND-02',
      title: 'High-Impact Liability Term',
      detail:
        'The text includes an indemnity, damages, or gross-negligence term.',
    });
  }
  if (/automatically renew|automatic renewal|sole discretion/.test(text)) {
    score += 12;
    rules.push({
      code: 'COMM-TERM-03',
      title: 'Renewal or Discretion Term',
      detail:
        'The text includes a renewal or unilateral-discretion signal.',
    });
  }
  if (/capped at|fees paid|aggregate cap/.test(text)) {
    rules.push({
      code: 'CAP-BASE-01',
      title: 'Liability Cap Mentioned',
      detail:
        'A cap is mentioned; the local demo does not determine whether it is sufficient.',
    });
    score = Math.max(8, score - 10);
  }
  if (rules.length === 0) {
    rules.push({
      code: 'BASE-OK-01',
      title: 'No Illustrative Trigger Matched',
      detail:
        'The local sample rules did not identify any of their listed keyword signals.',
    });
  }

  if (profile === 'Tier-3 Sovereign Cloud') score -= 8;
  if (profile === 'Tier-2 Commercial Standard') score -= 16;
  if (contractType === 'NDA' && score < 45) score = Math.max(5, score - 4);
  score = Math.max(5, Math.min(98, score));

  const verdict =
    score >= 75 ? 'BLOCKED' : score >= 42 ? 'FLAGGED' : 'PASSED';
  const action =
    verdict === 'BLOCKED'
      ? 'INTERCEPT'
      : verdict === 'FLAGGED'
        ? 'REVIEW'
        : 'PASS';
  const tier =
    score >= 75
      ? 'Tier-4 Illustrative Flag'
      : score >= 42
        ? 'Tier-3 Review Signal'
        : score >= 25
          ? 'Tier-2 Moderate Signal'
          : 'Tier-1 Baseline Signal';
  const redline =
    score >= 75
      ? 'Illustrative suggestion: define clear limits, carve-outs, and approved data uses for counsel review.'
      : score >= 42
        ? 'Illustrative suggestion: clarify scope, exceptions, and notice requirements with counsel.'
        : 'No illustrative redline suggested. This local check is not a legal review.';

  return {
    riskScore: score,
    tier,
    verdict,
    action,
    triggeredRules: rules,
    redline,
    rationale:
      'This result is based on local keyword rules for demonstration. It is not a legal opinion or a determination of actual contract risk.',
  };
}
