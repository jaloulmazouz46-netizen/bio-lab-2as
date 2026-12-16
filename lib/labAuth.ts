import { createHmac, timingSafeEqual } from "node:crypto";

export const LAB_COOKIE = "biolab_lab_access";

/** رمز المختبر يُقرأ من المتغير LAB_PIN في ملف .env.local ولا يُكتب في الكود. */
export function getLabPin(): string | null {
  const pin = process.env.LAB_PIN?.trim();
  return pin ? pin : null;
}

function safeEqual(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

/** قيمة الكوكي مشتقة من الرمز، فتتغير (ويُقفل المختبر) بمجرد تغيير الرمز. */
export function accessToken(pin: string): string {
  return createHmac("sha256", pin).update("bio-lab:lab-unlocked").digest("hex");
}

export function pinMatches(input: string): boolean {
  const pin = getLabPin();
  return pin !== null && safeEqual(input.trim(), pin);
}

export function cookieUnlocks(value: string | undefined): boolean {
  const pin = getLabPin();
  return pin !== null && !!value && safeEqual(value, accessToken(pin));
}

// حدّ للمحاولات الخاطئة: 5 محاولات ثم انتظار دقيقة (في ذاكرة الخادم)
const attempts = new Map<string, { n: number; until: number }>();
export function checkRate(key: string): { blocked: boolean; seconds: number } {
  const a = attempts.get(key);
  if (a && a.until > Date.now()) return { blocked: true, seconds: Math.ceil((a.until - Date.now()) / 1000) };
  return { blocked: false, seconds: 0 };
}
export function recordFailure(key: string) {
  const a = attempts.get(key) ?? { n: 0, until: 0 };
  a.n += 1;
  if (a.n >= 5) {
    a.n = 0;
    a.until = Date.now() + 60_000;
  }
  attempts.set(key, a);
}
export function recordSuccess(key: string) {
  attempts.delete(key);
}
