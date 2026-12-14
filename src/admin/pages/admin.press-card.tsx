import {
  AdminLayout,
  PageHeader,
  getDisplayName,
  getRoleLabel,
} from "@/components/admin/AdminLayout";
import { useAdminAuth } from "@/lib/admin-auth";
import { Button } from "@/components/ui/button";
import { BadgeCheck, Mail, MapPin, Printer, ShieldCheck } from "lucide-react";

export default function PressCardRoute() {
  return (
    <AdminLayout>
      <PressCardPage />
    </AdminLayout>
  );
}

function PressCardPage() {
  const { user } = useAdminAuth();
  const displayName = getDisplayName(user);
  const roleLabel = getRoleLabel(user?.role);
  const idNumber =
    user?.press_id_number ||
    `DGN-2026-${String(user?.id || 1).padStart(4, "0")}`;
  const initials = displayName
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("");

  return (
    <>
      <PageHeader
        title="প্রতিনিধি পরিচয়পত্র (Press ID Card)"
        description="দিগন্ত নিউজ-এর অফিসিয়াল ডিজিটাল প্রেস কার্ড। প্রিন্ট বা পিডিএফ হিসেবে সংরক্ষণ করতে পারবেন।"
      >
        <Button type="button" onClick={() => window.print()}>
          <Printer className="w-4 h-4" />
          প্রিন্ট করুন
        </Button>
      </PageHeader>

      <div className="flex justify-center py-4">
        <div className="w-full max-w-sm bg-white rounded-2xl border border-slate-200 shadow-md overflow-hidden">
          <div className="bg-[#065a7d] px-6 py-5 text-center border-b-4 border-[#fcb040]">
            <div className="inline-flex bg-white px-4 py-1.5 rounded-md shadow-xs mb-2">
              <img
                src="/assets/diganta-logo-transparent.png"
                alt="দিগন্ত নিউজ"
                className="h-8 w-auto object-contain"
              />
            </div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#e0f2fe]">
              OFFICIAL PRESS CREDENTIAL
            </p>
          </div>

          <div className="px-6 py-6 text-center">
            <div className="w-24 h-24 mx-auto rounded-2xl bg-gradient-to-br from-[#0875a1] to-[#065a7d] text-white font-serif font-extrabold text-3xl grid place-items-center shadow-sm ring-4 ring-slate-100 mb-4">
              {initials || "DGN"}
            </div>

            <div className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#e8f6fc] text-[#0875a1] text-xs font-bold mb-2">
              <BadgeCheck className="w-3.5 h-3.5" />
              <span>{roleLabel}</span>
            </div>

            <h2 className="text-xl font-extrabold text-slate-900 leading-snug">
              {displayName}
            </h2>
            <p className="text-xs font-mono font-bold text-slate-500 mt-1 tracking-wider">
              ID: {idNumber}
            </p>

            <div className="mt-5 pt-4 border-t border-slate-200 space-y-2 text-left text-xs text-slate-700">
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#0875a1] shrink-0" />
                <span className="truncate">{user?.email || "—"}</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#0875a1] shrink-0" />
                <span>কর্মক্ষেত্র: {user?.area || "কেন্দ্রীয় নিউজরুম, বাংলাদেশ"}</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>ভেরিফায়েড নিউজরুম প্রতিনিধি · দিগন্ত নিউজ</span>
              </div>
            </div>
          </div>

          <div className="bg-slate-50 px-6 py-3 border-t border-slate-200 text-center text-[11px] text-slate-500">
            digontonews.com · এই কার্ডটি দিগন্ত নিউজের ডিজিটাল নিউজরুম প্যানেল থেকে স্বয়ংক্রিয়ভাবে প্রস্তুত
          </div>
        </div>
      </div>
    </>
  );
}
