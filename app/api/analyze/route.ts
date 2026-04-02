import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  getMatchScore,
  getTailoredResume,
  getCoverLetter,
  getInterviewQuestions,
} from "@/lib/groq";
import { extractTextFromPDF } from "@/lib/pdf";

export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const contentType = req.headers.get("content-type") || "";
    let cvText = "";
    let jdText = "";

    if (contentType.includes("multipart/form-data")) {
      const form = await req.formData();
      jdText = (form.get("jd") as string) || "";
      const cvFile = form.get("cvFile") as File | null;
      const cvRaw = (form.get("cvText") as string) || "";

      if (cvFile && cvFile.size > 0) {
        const buffer = Buffer.from(await cvFile.arrayBuffer());
        cvText = await extractTextFromPDF(buffer);
      } else {
        cvText = cvRaw;
      }
    } else {
      const body = await req.json();
      cvText = body.cvText;
      jdText = body.jdText;
    }

    if (!cvText?.trim() || !jdText?.trim()) {
      return NextResponse.json({ error: "CV and job description are required." }, { status: 400 });
    }

    // Run all 4 in parallel
    const [scoreData, resume, cover, interviewRaw] = await Promise.all([
      getMatchScore(cvText, jdText),
      getTailoredResume(cvText, jdText),
      getCoverLetter(cvText, jdText),
      getInterviewQuestions(cvText, jdText),
    ]);

    const result = {
      score: scoreData,
      resume,
      cover,
      interview: interviewRaw,
    };

    // Save to DB if user is logged in
    const session = await getServerSession(authOptions);
    if (session?.user) {
      const userId = (session.user as any).id;
      await prisma.application.create({
        data: {
          userId,
          jobTitle: scoreData.jobTitle || "Unknown Role",
          company: scoreData.company || null,
          matchScore: scoreData.score,
          cvText,
          jdText,
          resumeOut: resume,
          coverLetter: cover,
          interviewQs: JSON.stringify(interviewRaw),
        },
      });
    }

    return NextResponse.json(result);
  } catch (err: any) {
    console.error("Analyze error:", err);
    return NextResponse.json({ error: err.message || "Analysis failed." }, { status: 500 });
  }
}
