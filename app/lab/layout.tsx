import { cookies } from "next/headers";
import { LAB_COOKIE, cookieUnlocks } from "@/lib/labAuth";
import LabLock from "@/components/lab/LabLock";

// الصفحة تعتمد على الكوكي، فلا تُخزَّن مسبقاً
export const dynamic = "force-dynamic";

export default async function LabLayout({ children }: { children: React.ReactNode }) {
  const jar = await cookies();
  if (cookieUnlocks(jar.get(LAB_COOKIE)?.value)) return <>{children}</>;
  return <LabLock />;
}
