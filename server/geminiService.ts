import { GoogleGenerativeAI } from '@google/generative-ai';

function getGeminiModel() {
  const apiKey = process.env.GEMINI_API_KEY || '';
  if (!apiKey) throw new Error('GEMINI_API_KEY not configured');
  const genAI = new GoogleGenerativeAI(apiKey);
  return genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
}

export interface CandidateProfile {
  name: string;
  skills: string[];
  experienceYears: number;
  githubHandle?: string;
  phone?: string;
}

export interface JobContext {
  company: string;
  role: string;
  location: string;
  workMode: string;
  salaryRange: string;
  hiringManagerName: string;
  hiringManagerRole: string;
  requiredSkills?: string[];
}

export interface EmailDraft {
  subject: string;
  body: string;
}

export interface JobScoreResult {
  score: number;
  matchedSkills: string[];
  reasoning: string;
}

const DEFAULT_CANDIDATE: CandidateProfile = {
  name: 'Arjun Mehta',
  skills: ['Node.js', 'Go', 'PostgreSQL', 'AWS', 'Distributed Systems', 'Kafka', 'Redis', 'gRPC'],
  experienceYears: 4,
  githubHandle: 'github.com/arjunmehta',
  phone: '+91 98765 43210',
};

export async function synthesizeColdEmail(
  job: JobContext,
  candidate: CandidateProfile = DEFAULT_CANDIDATE
): Promise<EmailDraft> {
  try {
    const model = getGeminiModel();

    const prompt = `You are an expert career coach writing a highly personalized cold outreach email from a job seeker to a hiring manager.

Candidate Profile:
- Name: ${candidate.name}
- Skills: ${candidate.skills.join(', ')}
- Experience: ${candidate.experienceYears} years
- GitHub: ${candidate.githubHandle || 'N/A'}

Job Context:
- Company: ${job.company}
- Role: ${job.role}
- Location: ${job.location} (${job.workMode})
- Salary Range: ${job.salaryRange}
- Hiring Manager: ${job.hiringManagerName} (${job.hiringManagerRole})
- Required Skills: ${(job.requiredSkills || []).join(', ') || 'Backend engineering'}

Write a concise, specific cold email that:
1. Opens with a company-specific observation (not generic praise)
2. Highlights exactly 2-3 matching skills with a concrete achievement metric
3. Makes a soft, low-commitment ask (10-minute chat)
4. Is under 120 words
5. Closes with candidate name, GitHub, and phone

Also generate a compelling email subject line (under 70 chars).

Return ONLY valid JSON with this exact structure:
{
  "subject": "...",
  "body": "..."
}`;

    const result = await model.generateContent(prompt);
    const raw = result.response.text().trim();

    // Extract JSON from markdown code blocks if present
    const jsonMatch = raw.match(/```(?:json)?\s*([\s\S]*?)```/) || raw.match(/(\{[\s\S]*\})/);
    const jsonStr = jsonMatch ? jsonMatch[1].trim() : raw;
    const parsed = JSON.parse(jsonStr);

    return {
      subject: parsed.subject || `${job.role} — Backend Engineer Interest`,
      body: parsed.body || `Hi ${job.hiringManagerName},\n\nI'm reaching out about your ${job.role} role. I'd love to connect.\n\nBest,\n${candidate.name}`,
    };
  } catch (err) {
    console.error('[GeminiService] Cold email synthesis failed:', err);
    return {
      subject: `${job.role} — Quick Note from ${candidate.name}`,
      body: `Hi ${job.hiringManagerName},\n\nI noticed ${job.company} is hiring for ${job.role}. With ${candidate.experienceYears} years building backend systems using ${candidate.skills.slice(0, 3).join(', ')}, I'd love to learn more about your team.\n\nWould you be open to a brief 10-minute chat?\n\nBest regards,\n${candidate.name}\n${candidate.githubHandle || ''} | ${candidate.phone || ''}`,
    };
  }
}

export async function scoreJobRelevance(
  jobTitle: string,
  jobDescription: string,
  requiredSkills: string[],
  candidateSkills: string[]
): Promise<JobScoreResult> {
  try {
    const model = getGeminiModel();

    const prompt = `Score the relevance of a job for a candidate on a scale of 0-100.

Job Title: ${jobTitle}
Job Description: ${jobDescription.slice(0, 500)}
Required Skills: ${requiredSkills.join(', ')}

Candidate Skills: ${candidateSkills.join(', ')}

Return ONLY valid JSON:
{
  "score": <0-100>,
  "matchedSkills": ["skill1", "skill2"],
  "reasoning": "brief 1-sentence reason"
}`;

    const result = await model.generateContent(prompt);
    const raw = result.response.text().trim();
    const jsonMatch = raw.match(/```(?:json)?\s*([\s\S]*?)```/) || raw.match(/(\{[\s\S]*\})/);
    const jsonStr = jsonMatch ? jsonMatch[1].trim() : raw;
    return JSON.parse(jsonStr);
  } catch {
    // Fallback scoring: count matching skills
    const matches = candidateSkills.filter(s =>
      requiredSkills.some(r => r.toLowerCase().includes(s.toLowerCase()) || s.toLowerCase().includes(r.toLowerCase()))
    );
    const score = Math.min(99, 60 + matches.length * 8);
    return { score, matchedSkills: matches, reasoning: `${matches.length} of ${requiredSkills.length} skills matched` };
  }
}
