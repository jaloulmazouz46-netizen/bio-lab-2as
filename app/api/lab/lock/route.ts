import { NextResponse } from "next/server";
import { LAB_COOKIE } from "@/lib/labAuth";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const res = NextResponse.redirect(new URL("/lab", req.url), 303);
  res.cookies.delete(LAB_COOKIE);
  return res;
}
