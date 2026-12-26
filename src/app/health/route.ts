import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    service: "cloudwise",
    author: "Gopal Yadav",
    roll_no: "2500320101180",
    problem: 2,
    timestamp: new Date().toISOString(),
  });
}
