import { NextResponse } from "next/server";
import { LAB_COOKIE, accessToken, checkRate, getLabPin, pinMatches, recordFailure, recordSuccess } from "@/lib/labAuth";

export const dynamic = "force-dynamic";

function back(req: Request, query: string) {
  // 303 حتى يتحول الطلب إلى GET عند العودة إلى صفحة المختبر
  return NextResponse.redirect(new URL(`/lab${query}`, req.url), 303);
}

export async function POST(req: Request) {
  const pin = getLabPin();
  if (!pin) return back(req, "?e=config");

  const key = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const rate = checkRate(key);
  if (rate.blocked) return back(req, `?e=wait&s=${rate.seconds}`);

  const form = await req.formData();
  const input = String(form.get("pin") ?? "");
  if (!pinMatches(input)) {
    recordFailure(key);
    return back(req, "?e=bad");
  }

  recordSuccess(key);
  const res = back(req, "");
  res.cookies.set(LAB_COOKIE, accessToken(pin), {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    // كوكي جلسة: يُقفل المختبر من جديد عند إغلاق المتصفح
  });
  return res;
}
