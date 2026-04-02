import Groq from "groq-sdk";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

const MODEL = "llama-3.3-70b-versatile";

async function chat(prompt: string, systemPrompt?: string): Promise<string> {
  const messages: Groq.Chat.ChatCompletionMessageParam[] = [];
  if (systemPrompt) messages.push({ role: "system", content: systemPrompt });
  messages.push({ role: "user", content: prompt });

  const res = await groq.chat.completions.create({
    model: MODEL,
    messages,
    temperature: 0.7,
    max_tokens: 2048,
  });
  return res.choices[0]?.message?.content ?? "";
}

export async function getMatchScore(cv: string, jd: string) {
  const raw = await chat(
    `Analyze this CV against the job description and return ONLY a JSON object with no markdown or extra text.

CV:
${cv}

Job Description:
${jd}

Return exactly:
{
  "score": <integer 0-100>,
  "verdict": "<4-6 word verdict>",
  "summary": "<2 sentence explanation>",
  "jobTitle": "<inferred job title from JD>",
  "company": "<company name if found, else null>",
  "strengths": ["<keyword1>","<keyword2>","<keyword3>","<keyword4>","<keyword5>"],
  "gaps": ["<gap1>","<gap2>","<gap3>"]
}`,
    "You are an expert job application analyst. Respond only with valid JSON."
  );
  return JSON.parse(raw.replace(/```json|```/g, "").trim());
}

export async function getTailoredResume(cv: string, jd: string): Promise<string> {
  return chat(
    `Rewrite and tailor the following CV to better match the job description. Keep it professional and ATS-friendly. Emphasize relevant experience, reorder bullet points to match priority, and use keywords from the job description naturally. Keep the same general structure but optimize language throughout.

CV:
${cv}

Job Description:
${jd}

Return only the tailored resume text, no commentary.`,
    "You are an expert resume writer specializing in ATS optimization."
  );
}

export async function getCoverLetter(cv: string, jd: string): Promise<string> {
  return chat(
    `Write a compelling, personalized cover letter for this job application. 3-4 paragraphs: opening hook, why you're the right fit (with specific examples from the CV), why this company/role excites you, and a confident closing. Do NOT use generic phrases like "I am writing to apply". Make it feel human and specific.

CV:
${cv}

Job Description:
${jd}

Return only the cover letter text, no commentary.`,
    "You are an expert cover letter writer known for compelling, human-sounding letters."
  );
}

export async function getInterviewQuestions(cv: string, jd: string) {
  const raw = await chat(
    `Generate 9 interview questions with model answers — 3 behavioral, 3 technical, and 3 situational. Return ONLY a JSON array with no markdown.

CV:
${cv}

Job Description:
${jd}

Return exactly:
[
  { "type": "behavioral", "q": "<question>", "a": "<2-3 sentence model answer using STAR>" },
  ...9 total
]`,
    "You are an expert interview coach. Respond only with valid JSON arrays."
  );
  return JSON.parse(raw.replace(/```json|```/g, "").trim());
}
