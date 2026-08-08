import { useState, useEffect } from 'react';
import { db } from '../lib/firebase';
import { collection, onSnapshot, query, where, doc, setDoc, updateDoc, deleteDoc } from 'firebase/firestore';
import { Workflow } from '../lib/types';


export const INITIAL_WORKFLOWS: Workflow[] = [
  {
    id: 'wf-recruitment-1',
    ownerId: 'demo-user-123',
    title: 'Autonomous Job Application & Cold Outreach Agent',
    natural_prompt: 'Find Backend Engineer jobs in Bangalore with ₹18 LPA+ and prepare personalized outreach emails to hiring managers.',
    intent_summary: 'Autonomous recruitment assistant that searches job APIs, scores relevance, extracts hiring managers, and drafts tailored cold pitches.',
    confidence_score: 96,
    status: 'active',
    employeeCategory: 'recruitment',
    trigger_type: 'schedule',
    execution_count: 134,
    success_rate: 98.6,
    created_at: new Date(Date.now() - 2 * 86400000).toISOString(),
    updated_at: new Date().toISOString(),
    steps: [
      {
        step_number: 1,
        phase: 'trigger',
        tool_name: 'Job Search Query Parser',
        action_description: 'User enters: Backend Engineer in Bangalore with ₹18 LPA+ floor, skills: Go/Node/Postgres',
        decision_reasoning: 'Parsed search intent: Bangalore location, ₹18 LPA minimum salary filter',
        verification_condition: 'Parameters parsed & validated against schema',
        status: 'success',
      },
      {
        step_number: 2,
        phase: 'understand',
        tool_name: 'Gemini 2.0 Flash Engine',
        action_description: 'Extract seniority, required tech stack, and remote/hybrid preference from job listings',
        decision_reasoning: 'Extracted structured requirements for 134 incoming job postings',
        verification_condition: 'Skill matching matrix generated',
        status: 'success',
      },
      {
        step_number: 3,
        phase: 'plan',
        tool_name: 'AI Orchestrator Engine',
        action_description: 'Orchestrate JSearch API with Adzuna fallback, deduplicate, and merge listing feeds',
        decision_reasoning: '134 listings ingested -> 42 duplicates removed -> 92 unique postings',
        verification_condition: 'Unique job postings set generated',
        status: 'success',
      },
      {
        step_number: 4,
        phase: 'execute',
        tool_name: 'JSearch & Gemini API',
        action_description: 'Score relevance (0-100), filter salary >= ₹18 LPA, and draft personalized hiring manager cold emails',
        decision_reasoning: 'Generated tailored cold pitches for top shortlisted candidates with specific tech stack alignment',
        verification_condition: 'Draft emails synthesized with personal portfolio link',
        status: 'success',
      },
      {
        step_number: 5,
        phase: 'verify',
        tool_name: 'Verification Guardrail Engine',
        action_description: 'Execute 6-point verification: Duplicate Check, Salary Validated, Location Verified, Company Exists, Job Active, Email Generated',
        decision_reasoning: 'All 6 integrity checks passed for top 12 matches (Razorpay, Google, Swiggy, Cred, Zerodha)',
        verification_condition: '6-point verification suite returned 100% green',
        status: 'success',
      },
      {
        step_number: 6,
        phase: 'decide',
        tool_name: 'FlowPilot Ranking Engine',
        action_description: 'Shortlist and rank top matches (Top 12 candidates prioritized by confidence & salary)',
        decision_reasoning: 'Razorpay (98%), Google (96%), Swiggy (95%), Cred (94%) ranked as Tier 1 targets',
        verification_condition: 'Rankings finalized',
        status: 'success',
      },
      {
        step_number: 7,
        phase: 'complete',
        tool_name: 'Escalations Queue',
        action_description: 'Route all 12 cold outreach drafts into Human Escalations Queue for one-click manager approval',
        decision_reasoning: 'Outreach emails paused for human sign-off before actual SMTP dispatch',
        verification_condition: 'Escalations created & dashboard updated',
        status: 'success',
      },
    ],
  },
  {
    id: 'wf-finance-1',
    ownerId: 'demo-user-123',
    title: 'Autonomous Invoice Extraction & Payment Chaser',
    natural_prompt: 'Whenever I receive an invoice by email, extract the details, save into Google Sheets, check Stripe after 7 days, send reminders if unpaid, and close workflow.',
    intent_summary: 'Automated end-to-end billing collection pipeline via Gmail, Sheets, and Stripe APIs.',
    confidence_score: 98,
    status: 'active',
    employeeCategory: 'finance',
    trigger_type: 'email',
    execution_count: 42,
    success_rate: 98.2,
    created_at: new Date(Date.now() - 7 * 86400000).toISOString(),
    updated_at: new Date().toISOString(),
    steps: [
      {
        step_number: 1,
        phase: 'trigger',
        tool_name: 'Gmail API',
        action_description: 'Detect incoming emails with PDF invoice attachments under label "Support/Invoices"',
        decision_reasoning: 'Verified email header contains invoice attachment bytes',
        verification_condition: 'Message ID parsed & attachment payload > 0 KB',
      },
      {
        step_number: 2,
        phase: 'understand',
        tool_name: 'Gemini 2.0 Flash Engine',
        action_description: 'Extract structured vendor name, total amount, due date, and client email',
        decision_reasoning: 'Extracted structured data schema with 99% accuracy',
        verification_condition: 'Amount > 0 and valid due date present',
      },
      {
        step_number: 3,
        phase: 'plan',
        tool_name: 'GoogleSheets API',
        action_description: 'Append invoice record to "Invoices" master spreadsheet',
        decision_reasoning: 'Centralizing ledger audit trail before trigger timer',
        verification_condition: 'Spreadsheet row index updated successfully',
      },
      {
        step_number: 4,
        phase: 'decide',
        tool_name: 'FlowPilot Policy Engine',
        action_description: 'Check Stripe invoice payment status after 7 days overdue',
        decision_reasoning: 'Policy rule: Overdue > 3 days requires firm reminder draft',
        verification_condition: 'Stripe API returns status "open"',
      },
      {
        step_number: 5,
        phase: 'execute',
        tool_name: 'Gmail API',
        action_description: 'Dispatch firm reminder email with direct Stripe payment link',
        decision_reasoning: 'Automated email dispatched without human intervention as amount is under ceiling',
        verification_condition: 'Gmail API status 200 OK delivery',
      },
      {
        step_number: 6,
        phase: 'verify',
        tool_name: 'Stripe API',
        action_description: 'Re-query Stripe payment webhook status',
        decision_reasoning: 'Confirmed payment received and closed ledger entry',
        verification_condition: 'Stripe status = paid',
      },
      {
        step_number: 7,
        phase: 'complete',
        tool_name: 'Firestore Database',
        action_description: 'Mark workflow execution as completed and update metrics (+45 min)',
        decision_reasoning: 'All verification steps passed',
        verification_condition: 'Execution status = completed',
      },
    ],
  },
  {
    id: 'wf-support-1',
    ownerId: 'demo-user-123',
    title: 'Customer Support Triage & Refund Escalation Guardrails',
    natural_prompt: 'Monitor Support Gmail label, classify issue type and severity, auto-resolve minor issues, escalate refund requests to human manager, and log all tickets.',
    intent_summary: 'Autonomous customer support agent with bounded autonomy guardrails on financial refund actions.',
    confidence_score: 95,
    status: 'active',
    employeeCategory: 'support',
    trigger_type: 'email',
    execution_count: 28,
    success_rate: 96.4,
    created_at: new Date(Date.now() - 3 * 86400000).toISOString(),
    updated_at: new Date().toISOString(),
    steps: [
      {
        step_number: 1,
        phase: 'trigger',
        tool_name: 'Gmail API',
        action_description: 'Listen for new customer support emails',
        decision_reasoning: 'Inbound message received under label "Support/Inbound"',
        verification_condition: 'Valid customer email detected',
      },
      {
        step_number: 2,
        phase: 'understand',
        tool_name: 'Gemini 2.0 Flash Engine',
        action_description: 'Classify issue sentiment, category, and refund financial intent',
        decision_reasoning: 'Identified refund request ($500.00) requiring mandatory human review',
        verification_condition: 'Category tagged as refund_request',
      },
      {
        step_number: 3,
        phase: 'decide',
        tool_name: 'Bounded Autonomy Policy Engine',
        action_description: 'Trigger mandatory human review when refund amount > ₹0',
        decision_reasoning: 'Financial action boundary hit. Escalated to Manager before processing.',
        verification_condition: 'Escalation item created in queue',
      },
      {
        step_number: 4,
        phase: 'complete',
        tool_name: 'Zendesk / Sheets API',
        action_description: 'Log ticket audit trail with pending escalation status',
        decision_reasoning: 'Ticket recorded with AI classification metadata',
        verification_condition: 'Audit row inserted',
      },
    ],
  },
  {
    id: 'wf-ops-1',
    ownerId: 'demo-user-123',
    title: 'Vendor Contract & Compliance Document Extraction',
    natural_prompt: 'Whenever a vendor agreement or NDA is uploaded, extract party names, indemnification clauses, expiry dates, and verify tax ID with government API.',
    intent_summary: 'Autonomous operations employee that audits legal documents, verifies tax IDs, and routes compliance discrepancies.',
    confidence_score: 97,
    status: 'active',
    employeeCategory: 'operations',
    trigger_type: 'webhook',
    execution_count: 19,
    success_rate: 100,
    created_at: new Date(Date.now() - 5 * 86400000).toISOString(),
    updated_at: new Date().toISOString(),
    steps: [
      {
        step_number: 1,
        phase: 'trigger',
        tool_name: 'Google Drive Webhook',
        action_description: 'Detect new PDF uploaded to "Vendor Contracts / Pending" folder',
        decision_reasoning: 'File Master_Service_Agreement_Acme.pdf detected',
        verification_condition: 'File stream available',
      },
      {
        step_number: 2,
        phase: 'understand',
        tool_name: 'Gemini 2.0 Flash Engine',
        action_description: 'Parse clauses, contract value, effective dates, and GST/PAN numbers',
        decision_reasoning: 'Extracted GSTIN 29AAACA1234A1Z5 and contract value ₹15,00,000',
        verification_condition: 'Schema fields populated',
      },
      {
        step_number: 3,
        phase: 'verify',
        tool_name: 'Tax Compliance API',
        action_description: 'Validate active GSTIN status via government registry',
        decision_reasoning: 'GST status: Active / Regular taxpayer',
        verification_condition: 'API return code 200 ACTIVE',
      },
      {
        step_number: 4,
        phase: 'complete',
        tool_name: 'Google Sheets & Slack API',
        action_description: 'Log vendor into Vendor Master sheet and alert Legal on Slack',
        decision_reasoning: 'Audit trail registered and notification broadcasted',
        verification_condition: 'Drive file moved to "Approved"',
      },
    ],
  },
  {
    id: 'wf-analytics-1',
    ownerId: 'demo-user-123',
    title: 'Daily Operations & Financial KPI Rollup Digest',
    natural_prompt: 'At 6 PM daily, aggregate completed executions, compute time saved, calculate cost recovery, and compile a Slack briefing for executive leadership.',
    intent_summary: 'Autonomous analytics agent that synthesizes multi-source operational metrics into daily leadership reports.',
    confidence_score: 99,
    status: 'active',
    employeeCategory: 'analytics',
    trigger_type: 'schedule',
    execution_count: 54,
    success_rate: 100,
    created_at: new Date(Date.now() - 14 * 86400000).toISOString(),
    updated_at: new Date().toISOString(),
    steps: [
      {
        step_number: 1,
        phase: 'trigger',
        tool_name: 'Cron Scheduler',
        action_description: 'Daily trigger at 18:00 IST (6:00 PM)',
        decision_reasoning: 'Scheduled timer fired on workdays',
        verification_condition: 'Timer event verified',
      },
      {
        step_number: 2,
        phase: 'understand',
        tool_name: 'Firestore Database',
        action_description: 'Query all execution runs and compute aggregate statistics',
        decision_reasoning: 'Ingested 74 runs: 97.4% automation rate, 18.5 hours saved today',
        verification_condition: 'Dataset retrieved without error',
      },
      {
        step_number: 3,
        phase: 'execute',
        tool_name: 'Gemini 2.0 Flash Engine',
        action_description: 'Draft executive summary with top anomalies and ROI computation',
        decision_reasoning: 'Calculated ₹3,20,000 net monthly cost savings',
        verification_condition: 'Summary formatted with markdown KPI tables',
      },
      {
        step_number: 4,
        phase: 'complete',
        tool_name: 'Slack & Email API',
        action_description: 'Post daily digest to #ops-executive channel and email leadership',
        decision_reasoning: 'Briefing dispatched to management team',
        verification_condition: 'Slack webhook delivered 200 OK',
      },
    ],
  },
];

export function useWorkflows(userId: string) {
  const [workflows, setWorkflows] = useState<Workflow[]>(INITIAL_WORKFLOWS);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (!userId) return;

    try {
      const q = query(collection(db, 'workflows'), where('ownerId', '==', userId));
      const unsubscribe = onSnapshot(
        q,
        (snapshot) => {
          if (!snapshot.empty) {
            const fetched = snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as Workflow));
            setWorkflows(fetched);
          } else {
            setWorkflows(INITIAL_WORKFLOWS);
          }
          setLoading(false);
        },
        (error) => {
          console.warn('Firestore live listener offline, using local state store:', error);
          setWorkflows(INITIAL_WORKFLOWS);
          setLoading(false);
        }
      );

      return () => unsubscribe();
    } catch {
      setWorkflows(INITIAL_WORKFLOWS);
      setLoading(false);
    }
  }, [userId]);

  const addWorkflow = async (newWf: Omit<Workflow, 'id' | 'created_at' | 'updated_at' | 'execution_count' | 'success_rate'>) => {
    const id = `wf-${Date.now()}`;
    const fullWf: Workflow = {
      ...newWf,
      id,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      execution_count: 0,
      success_rate: 100,
    };

    setWorkflows((prev) => [fullWf, ...prev]);

    try {
      await setDoc(doc(db, 'workflows', id), fullWf);
    } catch (e) {
      console.warn('Saved workflow locally (Firestore offline):', e);
    }
    return fullWf;
  };

  const toggleWorkflowStatus = async (id: string) => {
    setWorkflows((prev) =>
      prev.map((w) => (w.id === id ? { ...w, status: w.status === 'active' ? 'paused' : 'active' } : w))
    );

    try {
      const target = workflows.find((w) => w.id === id);
      if (target) {
        await updateDoc(doc(db, 'workflows', id), {
          status: target.status === 'active' ? 'paused' : 'active',
          updated_at: new Date().toISOString(),
        });
      }
    } catch (e) {
      console.warn('Updated status locally:', e);
    }
  };

  const deleteWorkflow = async (id: string) => {
    setWorkflows((prev) => prev.filter((w) => w.id !== id));
    try {
      await deleteDoc(doc(db, 'workflows', id));
    } catch (e) {
      console.warn('Deleted workflow locally:', e);
    }
  };

  return { workflows, loading, addWorkflow, toggleWorkflowStatus, deleteWorkflow };
}
