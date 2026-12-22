import { NextResponse } from "next/server";

export async function GET() {
  const commit =
    process.env.VERCEL_GIT_COMMIT_SHA ||
    process.env.RAILWAY_GIT_COMMIT_SHA ||
    process.env.RENDER_GIT_COMMIT ||
    process.env.GIT_COMMIT ||
    "local-dev";

  return NextResponse.json({
    status: "ok",
    service: "cloudwise",
    author: "Gopal Yadav",
    roll_no: "2500320101180",
    problem: 2,
    commit,
    timestamp: new Date().toISOString(),
  });
}
