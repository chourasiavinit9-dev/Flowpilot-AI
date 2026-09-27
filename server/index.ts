import { config } from 'dotenv';
import path from 'path';
config({ path: path.resolve(process.cwd(), '.env') });

import express from 'express';
import cors from 'cors';
import { searchJobs } from './jobSearchService.js';
import { sendEmail, verifySmtpConnection } from './emailService.js';
import { synthesizeColdEmail } from './geminiService.js';
import { startScheduler, stopScheduler, schedulerRunning, triggerManualRun, SCHEDULED_JOB_PARAMS } from './automationEngine.js';

const app = express();
const PORT = parseInt(process.env.API_PORT || '3001', 10);

// ─── Middleware ──────────────────────────────────────────────────────────────

app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:5173'],
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(express.json({ limit: '2mb' }));

// Request logger
app.use((req, _res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// ─── Health Check ────────────────────────────────────────────────────────────

app.get('/api/health', async (_req, res) => {
  const smtpOk = await verifySmtpConnection();
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    services: {
      server: true,
      smtp: smtpOk,
      jsearch: !!process.env.RAPID_API_KEY,
      adzuna: !!(process.env.ADZUNA_APP_ID && process.env.ADZUNA_APP_KEY),
      gemini: !!process.env.GEMINI_API_KEY,
    },
  });
});

// ─── Job Search ──────────────────────────────────────────────────────────────

app.post('/api/jobs/search', async (req, res) => {
  try {
    const { role, location, minSalaryLPA, skills, experienceYears, remotePreference } = req.body;

    if (!role || !location) {
      res.status(400).json({ error: 'role and location are required' });
      return;
    }

    const params = {
      role: role || 'Backend Engineer',
      location: location || 'Bangalore',
      minSalaryLPA: minSalaryLPA || 18,
      skills: Array.isArray(skills) ? skills : (skills || 'Go,Node.js,PostgreSQL').split(',').map((s: string) => s.trim()),
      experienceYears: experienceYears || 4,
      remotePreference: remotePreference || 'Hybrid',
    };

    console.log('[JobSearch] Starting search:', JSON.stringify(params));
    const result = await searchJobs(params);
    res.json({ success: true, ...result });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    console.error('[JobSearch] Error:', message);
    res.status(500).json({ success: false, error: message });
  }
});

// ─── Email Synthesis (Gemini) ────────────────────────────────────────────────

app.post('/api/gemini/email', async (req, res) => {
  try {
    const { job, candidate } = req.body;

    if (!job?.company || !job?.role) {
      res.status(400).json({ error: 'job.company and job.role are required' });
      return;
    }

    const draft = await synthesizeColdEmail(
      {
        company: job.company,
        role: job.role,
        location: job.location || 'Bangalore',
        workMode: job.workMode || 'Hybrid',
        salaryRange: job.salaryRange || 'Competitive',
        hiringManagerName: job.hiringManager?.name || 'Hiring Manager',
        hiringManagerRole: job.hiringManager?.role || 'Engineering Lead',
        requiredSkills: job.skillsMatched || [],
      },
      candidate
    );

    res.json({ success: true, ...draft });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    console.error('[GeminiEmail] Error:', message);
    res.status(500).json({ success: false, error: message });
  }
});

// ─── Email Dispatch (SMTP) ───────────────────────────────────────────────────

app.post('/api/email/send', async (req, res) => {
  try {
    const { to, subject, body, fromName } = req.body;

    if (!to || !subject || !body) {
      res.status(400).json({ error: 'to, subject, and body are required' });
      return;
    }

    // Basic email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(to)) {
      res.status(400).json({ error: 'Invalid email address format' });
      return;
    }

    console.log(`[Email] Dispatching to: ${to} | Subject: ${subject}`);
    const result = await sendEmail({ to, subject, body, fromName });

    if (result.success) {
      res.json({
        success: true,
        messageId: result.messageId,
        simulated: !process.env.SMTP_USER || !process.env.SMTP_PASS,
        timestamp: new Date().toISOString(),
      });
    } else {
      res.status(500).json({ success: false, error: result.error });
    }
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    console.error('[Email] Dispatch error:', message);
    res.status(500).json({ success: false, error: message });
  }
});

// ─── Automation: Manual Trigger ─────────────────────────────────────────────

let lastRunResult: Record<string, unknown> | null = null;

app.post('/api/automation/run-now', async (req, res) => {
  try {
    console.log('[API] Manual automation trigger received');
    const params = req.body?.params || {};
    // Run async so we can return immediately
    triggerManualRun(params).then(result => {
      lastRunResult = result as unknown as Record<string, unknown>;
    });
    res.json({
      success: true,
      message: 'Autonomous job search triggered — check /api/automation/status for progress',
      scheduledParams: SCHEDULED_JOB_PARAMS,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    res.status(500).json({ success: false, error: message });
  }
});

app.post('/api/automation/stop', (_req, res) => {
  stopScheduler();
  res.json({
    success: true,
    schedulerActive: false,
    message: 'Automatic mail dispatcher successfully stopped. All emails now require human review.',
  });
});

app.post('/api/automation/start', (_req, res) => {
  startScheduler();
  res.json({
    success: true,
    schedulerActive: true,
    message: 'Automatic mail dispatcher started.',
  });
});

app.get('/api/automation/status', (_req, res) => {
  res.json({
    success: true,
    schedulerActive: schedulerRunning && process.env.ENABLE_AUTO_MAIL === 'true',
    schedule: process.env.JOB_SEARCH_SCHEDULE || '0 8 * * * (daily 8:00 AM IST)',
    autoApproveThreshold: 90,
    defaultParams: SCHEDULED_JOB_PARAMS,
    lastRun: lastRunResult || 'No runs yet — use POST /api/automation/run-now to trigger',
  });
});

// ─── Start Server ────────────────────────────────────────────────────────────

app.listen(PORT, () => {
  console.log('\n🚀 FlowPilot API Server running');
  console.log(`   Port: ${PORT}`);
  console.log(`   Health: http://localhost:${PORT}/api/health`);
  console.log('\n📡 Service Status:');
  console.log(`   SMTP: ${process.env.SMTP_USER ? '✓ Configured' : '⚠ Not configured (simulated)'}`);
  console.log(`   JSearch: ${process.env.RAPID_API_KEY ? '✓ API key set' : '⚠ No key (using seed fallback)'}`);
  console.log(`   Adzuna: ${process.env.ADZUNA_APP_ID ? '✓ API key set' : '⚠ No key (using seed fallback)'}`);
  console.log(`   Gemini: ${process.env.GEMINI_API_KEY ? '✓ API key set' : '⚠ No key (template emails)'}`);
  console.log('');

  // Start scheduler only if explicitly enabled in environment
  if (process.env.ENABLE_AUTO_MAIL === 'true') {
    startScheduler();
  } else {
    console.log('🛑 Automatic mail scheduler is STOPPED by default (ENABLE_AUTO_MAIL=false).');
  }
});

export default app;
