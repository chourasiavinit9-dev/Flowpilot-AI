/**
 * FlowPilot — Automation Engine
 * ─────────────────────────────────────────────────────────
 * Orchestrates scheduled job searches, auto-approves
 * high-confidence matches, and sends email summaries.
 *
 * Runs as part of the Express API server via node-cron.
 */

import cron from 'node-cron';
import { searchJobs, JobSearchParams, JobMatch } from './jobSearchService.js';
import { sendEmail } from './emailService.js';
import { initializeApp, cert, getApps, App } from 'firebase-admin/app';
import { getFirestore, Firestore } from 'firebase-admin/firestore';

// ─── Firebase Admin Setup (server-side) ──────────────────────────────────────

let db: Firestore | null = null;
let adminApp: App | null = null;
let activeCronTask: cron.ScheduledTask | null = null;
export let schedulerRunning = false;

export function stopScheduler() {
  if (activeCronTask) {
    activeCronTask.stop();
    activeCronTask = null;
  }
  schedulerRunning = false;
  process.env.ENABLE_AUTO_MAIL = 'false';
  console.log('[Scheduler] 🛑 Automatic mail scheduler STOPPED.');
}


function initFirebaseAdmin() {
  try {
    if (getApps().length > 0) {
      db = getFirestore();
      return;
    }
    const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
    const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');
    const projectId = process.env.VITE_FIREBASE_PROJECT_ID || 'prompts-war-91841';

    if (clientEmail && privateKey) {
      adminApp = initializeApp({
        credential: cert({ projectId, clientEmail, privateKey }),
      });
    } else {
      // Use application default credentials (works in Cloud environments)
      adminApp = initializeApp({ projectId });
    }
    db = getFirestore(adminApp);
    console.log('[AutomationEngine] Firebase Admin initialized ✓');
  } catch (err) {
    console.warn('[AutomationEngine] Firebase Admin not configured — results stored in memory only:', (err as Error).message);
    db = null;
  }
}


// ─── Auto-Approve Config ──────────────────────────────────────────────────────

const AUTO_APPROVE_THRESHOLD = 90; // % — jobs above this score are auto-sent

// Default job search params for the autonomous scheduled run
export const SCHEDULED_JOB_PARAMS: JobSearchParams = {
  role: process.env.JOB_ROLE || 'Backend Engineer',
  location: process.env.JOB_LOCATION || 'Bangalore',
  minSalaryLPA: parseInt(process.env.JOB_MIN_SALARY_LPA || '18'),
  skills: (process.env.JOB_SKILLS || 'Go,Node.js,PostgreSQL,AWS,Distributed Systems').split(',').map(s => s.trim()),
  experienceYears: parseInt(process.env.JOB_EXPERIENCE_YEARS || '4'),
  remotePreference: (process.env.JOB_REMOTE_PREF || 'Hybrid') as JobSearchParams['remotePreference'],
};

// ─── Core Run Logic ───────────────────────────────────────────────────────────

export interface AutoRunResult {
  runId: string;
  startedAt: string;
  completedAt: string;
  totalJobsFound: number;
  shortlisted: number;
  autoApproved: number;
  emailsSent: number;
  emailsFailed: number;
  summaryEmailSent: boolean;
  sources: string[];
}

export async function runAutonomousJobAgent(
  params: JobSearchParams = SCHEDULED_JOB_PARAMS
): Promise<AutoRunResult> {
  const runId = `auto-run-${Date.now()}`;
  const startedAt = new Date().toISOString();

  console.log(`\n[AutoRun ${runId}] ─────────────────────────────────`);
  console.log(`[AutoRun] Starting autonomous job search at ${startedAt}`);
  console.log(`[AutoRun] Params: ${JSON.stringify(params)}`);

  const result: AutoRunResult = {
    runId,
    startedAt,
    completedAt: '',
    totalJobsFound: 0,
    shortlisted: 0,
    autoApproved: 0,
    emailsSent: 0,
    emailsFailed: 0,
    summaryEmailSent: false,
    sources: [],
  };

  try {
    // ── Phase 1: Search & Score ──────────────────────────────────────
    console.log('[AutoRun] Phase 1: Searching jobs via JSearch → Adzuna → Seed fallback...');
    const searchResult = await searchJobs(params);

    result.totalJobsFound = searchResult.telemetry.totalFound;
    result.shortlisted = searchResult.jobs.length;
    result.sources = searchResult.telemetry.sources;

    console.log(`[AutoRun] Found ${result.totalJobsFound} jobs, shortlisted ${result.shortlisted}`);

    // ── Phase 2: Persist all jobs to Firestore ────────────────────────
    if (db) {
      console.log('[AutoRun] Phase 2: Persisting jobs to Firestore...');
      const batch = db.batch();
      const runRef = db.collection('autoRuns').doc(runId);

      batch.set(runRef, {
        runId,
        startedAt,
        params,
        telemetry: searchResult.telemetry,
        status: 'running',
      });

      for (const job of searchResult.jobs) {
        const jobRef = db.collection('autoRuns').doc(runId).collection('jobs').doc(job.id);
        batch.set(jobRef, { ...job, runId });
      }

      await batch.commit();
      console.log(`[AutoRun] Persisted ${searchResult.jobs.length} jobs to Firestore ✓`);
    }

    // ── Phase 3: Auto-Approve high-confidence jobs ────────────────────
    console.log(`[AutoRun] Phase 3: Auto-approving jobs with score ≥ ${AUTO_APPROVE_THRESHOLD}%...`);

    const autoApproveJobs = searchResult.jobs.filter(j => j.matchScore >= AUTO_APPROVE_THRESHOLD);
    const queueJobs = searchResult.jobs.filter(j => j.matchScore < AUTO_APPROVE_THRESHOLD);

    console.log(`[AutoRun] Auto-approve queue: ${autoApproveJobs.length} jobs | Human review queue: ${queueJobs.length} jobs`);

    // ── Phase 4: Send auto-approved emails (if auto-mail enabled) ───────────────────────────
    const autoMailEnabled = process.env.ENABLE_AUTO_MAIL === 'true' && schedulerRunning;
    const sentJobs: JobMatch[] = [];
    const smtpConfigured = !!(process.env.SMTP_USER && process.env.SMTP_PASS);

    if (!autoMailEnabled) {
      console.log('[AutoRun] 🛑 Automatic mail dispatch is STOPPED — moving all jobs to Human Review / Escalations queue');
      queueJobs.push(...autoApproveJobs);
    } else {
      console.log('[AutoRun] Phase 4: Dispatching auto-approved cold emails via SMTP...');

      for (const job of autoApproveJobs) {
        if (!job.emailDraft.subject || !job.emailDraft.body) {
          console.warn(`[AutoRun] Skipping ${job.company} — no email draft generated`);
          continue;
        }

        const emailResult = await sendEmail({
          to: job.hiringManager.email,
          subject: job.emailDraft.subject,
          body: job.emailDraft.body,
          fromName: 'FlowPilot AI',
        });

        if (emailResult.success) {
          result.emailsSent++;
          sentJobs.push(job);
          console.log(`[AutoRun] ✓ Sent to ${job.hiringManager.name} (${job.company}) — ID: ${emailResult.messageId}`);

          // Mark as sent in Firestore
          if (db) {
            await db.collection('autoRuns').doc(runId).collection('jobs').doc(job.id).update({
              status: 'sent',
              sentAt: new Date().toISOString(),
              messageId: emailResult.messageId,
              simulated: !smtpConfigured,
            });
          }
        } else {
          result.emailsFailed++;
          console.error(`[AutoRun] ✗ Failed to send to ${job.company}: ${emailResult.error}`);
        }
      }
    }

    // ── Phase 5: Send Summary Notification Email ──────────────────────
    console.log('[AutoRun] Phase 5: Sending summary notification email...');

    const notifyEmail = process.env.SMTP_USER;
    if (notifyEmail) {
      const summaryBody = buildSummaryEmail({
        runId,
        params,
        totalFound: result.totalJobsFound,
        shortlisted: result.shortlisted,
        autoApproved: autoApproveJobs.length,
        emailsSent: result.emailsSent,
        sentJobs,
        queueJobs,
        smtpConfigured,
      });

      const summaryResult = await sendEmail({
        to: notifyEmail,
        subject: `🤖 FlowPilot: Found ${result.shortlisted} ${params.role} jobs in ${params.location} — ${result.emailsSent} auto-sent`,
        body: summaryBody,
        fromName: 'FlowPilot AI Agent',
      });

      result.summaryEmailSent = summaryResult.success;
      if (summaryResult.success) {
        console.log(`[AutoRun] ✓ Summary email sent to ${notifyEmail}`);
      }
    }

    result.autoApproved = autoApproveJobs.length;
    result.completedAt = new Date().toISOString();

    // ── Finalize Firestore run record ─────────────────────────────────
    if (db) {
      await db.collection('autoRuns').doc(runId).update({
        status: 'completed',
        completedAt: result.completedAt,
        emailsSent: result.emailsSent,
        autoApproved: result.autoApproved,
        summaryEmailSent: result.summaryEmailSent,
      });
    }

    console.log(`\n[AutoRun ${runId}] ✓ COMPLETED`);
    console.log(`[AutoRun] Jobs: ${result.totalJobsFound} found → ${result.shortlisted} shortlisted → ${result.autoApproved} auto-approved → ${result.emailsSent} emails sent`);
    console.log(`[AutoRun] Duration: ${Math.round((new Date(result.completedAt).getTime() - new Date(result.startedAt).getTime()) / 1000)}s`);

    return result;
  } catch (error) {
    result.completedAt = new Date().toISOString();
    const message = error instanceof Error ? error.message : String(error);
    console.error(`[AutoRun] ✗ FAILED: ${message}`);

    if (db) {
      await db.collection('autoRuns').doc(runId).update({ status: 'failed', error: message }).catch(() => {});
    }

    return result;
  }
}

// ─── Summary Email HTML Builder ───────────────────────────────────────────────

function buildSummaryEmail(data: {
  runId: string;
  params: JobSearchParams;
  totalFound: number;
  shortlisted: number;
  autoApproved: number;
  emailsSent: number;
  sentJobs: JobMatch[];
  queueJobs: JobMatch[];
  smtpConfigured: boolean;
}): string {
  const sentRows = data.sentJobs.map(j =>
    `✓ AUTO-SENT → ${j.company} | ${j.role} | ${j.salaryRange} | Score: ${j.matchScore}%\n  To: ${j.hiringManager.name} <${j.hiringManager.email}>\n  Subject: ${j.emailDraft.subject}`
  ).join('\n\n');

  const queueRows = data.queueJobs.map(j =>
    `⏳ REVIEW NEEDED → ${j.company} | ${j.role} | ${j.salaryRange} | Score: ${j.matchScore}%`
  ).join('\n');

  return `FlowPilot Autonomous Job Agent — Run Summary
═══════════════════════════════════════════════════

Run ID: ${data.runId}
Role: ${data.params.role}
Location: ${data.params.location}
Min Salary: ₹${data.params.minSalaryLPA} LPA
Skills: ${data.params.skills.join(', ')}

📊 RESULTS
──────────
Total Jobs Found: ${data.totalFound}
Shortlisted (above ₹${data.params.minSalaryLPA} LPA): ${data.shortlisted}
Auto-Approved (score ≥ 90%): ${data.autoApproved}
Emails Dispatched: ${data.emailsSent} ${data.smtpConfigured ? '(real SMTP)' : '(simulated)'}
Pending Human Review: ${data.queueJobs.length}

${data.sentJobs.length > 0 ? `✉ AUTO-SENT EMAILS\n──────────────────\n${sentRows}` : ''}

${data.queueJobs.length > 0 ? `⚠ REQUIRES YOUR REVIEW (score < 90%)\n──────────────────────────────────\n${queueRows}\n\nVisit your FlowPilot dashboard to approve: https://prompts-war-91841.web.app/escalations` : ''}

─────────────────────────────────────────────────
FlowPilot AI — Autonomous Digital Employee Platform
https://prompts-war-91841.web.app
`;
}

// ─── Scheduled Cron Jobs ──────────────────────────────────────────────────────

export function startScheduler() {
  stopScheduler();
  initFirebaseAdmin();

  const schedule = process.env.JOB_SEARCH_SCHEDULE || '0 8 * * *'; // Default: 8:00 AM daily

  console.log(`\n[Scheduler] ─────────────────────────────────────────`);
  console.log(`[Scheduler] Autonomous job search scheduled: ${schedule}`);
  console.log(`[Scheduler] Next run: Daily at 8:00 AM IST`);
  console.log(`[Scheduler] Auto-approve threshold: ≥ ${AUTO_APPROVE_THRESHOLD}% match score`);
  console.log(`[Scheduler] Job params:`, JSON.stringify(SCHEDULED_JOB_PARAMS, null, 2));

  activeCronTask = cron.schedule(schedule, async () => {
    console.log(`\n[Scheduler] 🔔 Cron triggered at ${new Date().toISOString()}`);
    await runAutonomousJobAgent(SCHEDULED_JOB_PARAMS);
  }, {
    timezone: 'Asia/Kolkata', // IST timezone
  });

  schedulerRunning = true;
  process.env.ENABLE_AUTO_MAIL = 'true';
  console.log(`[Scheduler] ✓ Scheduler active — waiting for next trigger`);
}

// ─── Manual Trigger for Testing ──────────────────────────────────────────────

export async function triggerManualRun(params?: Partial<JobSearchParams>): Promise<AutoRunResult> {
  const mergedParams = { ...SCHEDULED_JOB_PARAMS, ...params };
  console.log('[ManualTrigger] Triggering manual autonomous run...');
  return runAutonomousJobAgent(mergedParams);
}
