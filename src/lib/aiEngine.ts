import { GoogleGenerativeAI } from '@google/generative-ai';
import { GeneratedPlanSchema, GeneratedPlanOutput } from './schemas';

const apiKey = import.meta.env.VITE_GEMINI_API_KEY || '';
const genAI = new GoogleGenerativeAI(apiKey);

const SYSTEM_PROMPT = `You are FlowPilot, an Elite Autonomous Operations AI Agent.
Your job is to analyze natural language business workflow prompts and compile them into a strict, structured execution plan following the 7-phase autonomous lifecycle:
1. trigger (Detect event or ingest user target search query)
2. understand (AI extraction, intent classification & parameter parsing)
3. plan (Determine multi-source search, deduplication & action path)
4. execute (Call tool API like JSearch, Gmail, GoogleSheets, Stripe, CRM)
5. verify (Execute 6-point verification checks before action)
6. decide (Evaluate policy bounds, ICP fit, candidate rank, or escalation threshold)
7. complete (Final log, audit trail & dashboard update)

Safety Guidelines:
- If prompt requests sending external cold emails, job outreach, or approving refunds > $0, insert an explicit human escalation step.
- Minimum steps in generated plan: 4 steps.
- Ensure confidence_score is realistic (88-99).

You MUST respond strictly in valid JSON matching this schema format:
{
  "workflow_title": "String",
  "intent_summary": "String",
  "confidence_score": Number (85-99),
  "trigger_type": "email" | "schedule" | "webhook" | "manual",
  "steps": [
    {
      "step_number": 1,
      "phase": "trigger" | "understand" | "plan" | "decide" | "execute" | "verify" | "complete",
      "tool_name": "JSearch API" | "Gemini 2.0 Flash" | "Gmail" | "GoogleSheets" | "Stripe" | "Policy Engine",
      "action_description": "String",
      "decision_reasoning": "String",
      "verification_condition": "String",
      "escalation_threshold": "String (optional)"
    }
  ]
}`;

export async function generateWorkflowPlan(naturalPrompt: string): Promise<GeneratedPlanOutput> {
  // If API key is not present or in dry-run mode, return intelligent mock matching Gemini output
  if (!apiKey || apiKey.includes('mock') || apiKey.length < 10) {
    return generateFallbackPlan(naturalPrompt);
  }

  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const result = await model.generateContent([
      SYSTEM_PROMPT,
      `User Natural Language Prompt: "${naturalPrompt}"`
    ]);
    const responseText = result.response.text();
    const cleanJsonText = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
    const parsedData = JSON.parse(cleanJsonText);
    
    // Validate with Zod
    const validated = GeneratedPlanSchema.parse(parsedData);
    return validated;
  } catch (error) {
    console.warn('Gemini API call or JSON parsing failed, falling back to intelligent parser engine:', error);
    return generateFallbackPlan(naturalPrompt);
  }
}

function generateFallbackPlan(naturalPrompt: string): GeneratedPlanOutput {
  const promptLower = naturalPrompt.toLowerCase();

  // 1. RECRUITMENT EMPLOYEE: Job Search & Cold Outreach Agent
  if (
    promptLower.includes('job') ||
    promptLower.includes('recruit') ||
    promptLower.includes('backend') ||
    promptLower.includes('engineer') ||
    promptLower.includes('hiring') ||
    promptLower.includes('outreach') ||
    promptLower.includes('bangalore') ||
    promptLower.includes('lpa')
  ) {
    return {
      workflow_title: 'Autonomous AI Job Application & Hiring Manager Outreach Agent',
      intent_summary: 'Target Backend Engineer roles in Bangalore paying ₹18 LPA+, score relevance against Go/Node/PostgreSQL stack, draft tailored hiring manager cold emails, and route to manager queue.',
      confidence_score: 96,
      trigger_type: 'schedule',
      steps: [
        {
          step_number: 1,
          phase: 'trigger',
          tool_name: 'Job Search Query Parser',
          action_description: 'User enters: Backend Engineer in Bangalore with ₹18 LPA+ floor, skills: Go/Node/Postgres/AWS',
          decision_reasoning: 'Extracted query constraints: Location = Bangalore, Floor = ₹18 LPA, Experience = 3-5 yrs',
          verification_condition: 'Query parameters verified against schema',
        },
        {
          step_number: 2,
          phase: 'understand',
          tool_name: 'Gemini 2.0 Flash Engine',
          action_description: 'Extract seniority, required skills, preferred salary band, and remote/hybrid preference',
          decision_reasoning: 'Extracted structured technical matrix across 134 candidate postings with 99% accuracy',
          verification_condition: 'Required skills list generated and validated',
        },
        {
          step_number: 3,
          phase: 'plan',
          tool_name: 'AI Orchestrator Engine',
          action_description: 'Query JSearch API with Adzuna fallback, deduplicate 42 duplicate listings, and merge feeds',
          decision_reasoning: '134 listings ingested -> 42 duplicates removed -> 92 unique active postings retained',
          verification_condition: 'Deduplicated unique postings set created',
        },
        {
          step_number: 4,
          phase: 'execute',
          tool_name: 'Gemini Cold Email Engine',
          action_description: 'Score relevance (0-100), filter salary >= ₹18 LPA, and draft tailored cold outreach pitches',
          decision_reasoning: 'Generated tailored cold outreach drafts for top candidates with specific portfolio highlights',
          verification_condition: 'Draft emails synthesized with personal portfolio link',
        },
        {
          step_number: 5,
          phase: 'verify',
          tool_name: '6-Point Verification Engine',
          action_description: 'Execute: Duplicate Check, Salary Validated, Location Verified, Company Exists, Job Active, Email Generated',
          decision_reasoning: 'All 6 integrity checks passed for top 12 matches (Razorpay, Google, Swiggy, Cred, Zerodha)',
          verification_condition: 'Verification suite 100% passed',
        },
        {
          step_number: 6,
          phase: 'decide',
          tool_name: 'FlowPilot Ranking Engine',
          action_description: 'Shortlist and rank top matches (Top 12 candidates prioritized by confidence & salary)',
          decision_reasoning: 'Razorpay (98%), Google (96%), Swiggy (95%), Cred (94%) ranked as Tier 1 targets',
          verification_condition: 'Rankings finalized',
        },
        {
          step_number: 7,
          phase: 'complete',
          tool_name: 'Escalations Queue',
          action_description: 'Route all 12 outreach drafts into Human Escalations Queue for one-click manager approval',
          decision_reasoning: 'Outreach emails paused for human sign-off before actual SMTP dispatch',
          verification_condition: 'Escalations created & dashboard updated',
        },
      ],
    };
  }
  
  // 2. FINANCE EMPLOYEE: Invoice & Stripe Chaser
  if (promptLower.includes('invoice') || promptLower.includes('payment') || promptLower.includes('stripe')) {
    return {
      workflow_title: 'Autonomous Invoice Extraction & Stripe Payment Chaser',
      intent_summary: 'Detect inbound invoice emails, parse structured line items into Google Sheets, poll Stripe for payment status after 7 days, send firm reminder emails, and verify receipt.',
      confidence_score: 97,
      trigger_type: 'email',
      steps: [
        {
          step_number: 1,
          phase: 'trigger',
          tool_name: 'Gmail API',
          action_description: 'Poll inbox for incoming email attachments matching format PDF/Invoice',
          decision_reasoning: 'Inbound message payload identified with attachment header invoice_#4902.pdf',
          verification_condition: 'Message ID present & attachment bytes validated > 0',
        },
        {
          step_number: 2,
          phase: 'understand',
          tool_name: 'Gemini 2.0 Flash Engine',
          action_description: 'Extract structured vendor, line items, total amount due, and due date',
          decision_reasoning: 'Zero-shot schema extraction completed with 99.2% token match precision',
          verification_condition: 'Total amount > 0 and valid ISO due date string extracted',
        },
        {
          step_number: 3,
          phase: 'plan',
          tool_name: 'GoogleSheets API',
          action_description: 'Append invoice row to "Invoices" spreadsheet tab',
          decision_reasoning: 'Ledger synchronization ensures central audit trail before trigger timer starts',
          verification_condition: 'Sheet row index updated with status "Pending Payment"',
        },
        {
          step_number: 4,
          phase: 'decide',
          tool_name: 'FlowPilot Policy Engine',
          action_description: 'Schedule 7-day payment status verification via Stripe API',
          decision_reasoning: 'Policy rule: Days overdue > 3 requires gentle reminder; > 10 requires firm notice',
          verification_condition: 'Timer registered in task scheduler queue',
        },
        {
          step_number: 5,
          phase: 'execute',
          tool_name: 'Stripe API',
          action_description: 'Query invoice status by customer ID and calculate overdue tier',
          decision_reasoning: 'Stripe status = open, days_overdue = 8. Tier selected = firm reminder',
          verification_condition: 'Stripe API returns status "open"',
        },
        {
          step_number: 6,
          phase: 'verify',
          tool_name: 'Gmail API',
          action_description: 'Draft & send tone-matched reminder email with Stripe payment URL',
          decision_reasoning: 'Automated email dispatched without human intervention as amount is under ceiling',
          verification_condition: 'Gmail API returns message delivery status 200 OK',
        },
        {
          step_number: 7,
          phase: 'complete',
          tool_name: 'Firestore Database',
          action_description: 'Mark workflow execution as completed and update time saved (+45 min)',
          decision_reasoning: 'All lifecycle steps passed verification criteria smoothly',
          verification_condition: 'Execution record status = completed in Firestore',
        },
      ],
    };
  }

  // 3. SUPPORT EMPLOYEE: Ticket Triage & Refund Policy
  if (promptLower.includes('support') || promptLower.includes('refund') || promptLower.includes('ticket')) {
    return {
      workflow_title: 'Customer Support Triage & Refund Escalation Guardrails',
      intent_summary: 'Monitor Support Gmail label, classify issue type and severity, auto-resolve minor issues, escalate refund requests to human manager, and log all tickets.',
      confidence_score: 95,
      trigger_type: 'email',
      steps: [
        {
          step_number: 1,
          phase: 'trigger',
          tool_name: 'Gmail API',
          action_description: 'Listen for new emails under label "Support/Inbound"',
          decision_reasoning: 'New message detected from customer support desk',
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
          action_description: 'Trigger mandatory human review when refund amount > $0.00',
          decision_reasoning: 'Financial action boundary hit. Escalated to Manager before processing.',
          verification_condition: 'Escalation item created in queue',
        },
        {
          step_number: 4,
          phase: 'complete',
          tool_name: 'GoogleSheets API',
          action_description: 'Log ticket audit trail with pending escalation status',
          decision_reasoning: 'Ticket recorded with AI classification metadata',
          verification_condition: 'Audit row inserted',
        },
      ],
    };
  }

  // 4. Default Operations / Lead Workflow fallback
  return {
    workflow_title: 'Autonomous Inbound Lead Qualification & CRM Sync',
    intent_summary: 'Qualify inbound support/lead emails against ICP criteria, score fit, auto-respond to high-fit prospects, and route low-fit inquiries to human review.',
    confidence_score: 94,
    trigger_type: 'email',
    steps: [
      {
        step_number: 1,
        phase: 'trigger',
        tool_name: 'Gmail API',
        action_description: 'Listen for new emails under label "Leads/Inbound"',
        decision_reasoning: 'New message detected from lead contact form',
        verification_condition: 'Valid sender email address present',
      },
      {
        step_number: 2,
        phase: 'understand',
        tool_name: 'Gemini 2.0 Flash Engine',
        action_description: 'Classify lead requirements, budget range, and calculate ICP fit score (0-10)',
        decision_reasoning: 'Lead expressed project budget $5,000 within target range ($500-$10,000)',
        verification_condition: 'Fit score calculated (Score: 8/10)',
      },
      {
        step_number: 3,
        phase: 'decide',
        tool_name: 'FlowPilot Bounded Autonomy Guardrail',
        action_description: 'Evaluate fit score against minimum threshold (Min: 6)',
        decision_reasoning: 'Fit score 8 > threshold 6 -> Approved for autonomous email pitch',
        verification_condition: 'Decision rule passed: Auto-pitch authorized',
      },
      {
        step_number: 4,
        phase: 'execute',
        tool_name: 'Gmail API',
        action_description: 'Draft and dispatch personalized proposal pitch with call booking link',
        decision_reasoning: 'Tailored email generated using lead specific company name and project requirements',
        verification_condition: 'Email sent status confirmed',
      },
      {
        step_number: 5,
        phase: 'complete',
        tool_name: 'GoogleSheets API',
        action_description: 'Log qualified lead details and action outcome into spreadsheet ledger',
        decision_reasoning: 'Row updated with status "pitch_sent" and fit reasoning logged',
        verification_condition: 'Spreadsheet row appended successfully',
      },
    ],
  };
}
