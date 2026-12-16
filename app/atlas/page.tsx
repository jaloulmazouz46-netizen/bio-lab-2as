import { redirect } from "next/navigation";

// الأطلس التفاعلي صار جزءاً من صفحة «الدروس». يبقى هذا المسار حتى لا تنكسر الروابط القديمة.
export default function AtlasRedirect() {
  redirect("/lessons?view=atlas");
}
