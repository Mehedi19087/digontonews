import { type FormEvent, useState } from "react";
import { AdminLayout, PageHeader } from "@/components/admin/AdminLayout";
import { profileApi } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CheckCircle2, Info, Lock } from "lucide-react";

export default function SecurityRoute() {
  return (
    <AdminLayout>
      <SecurityPage />
    </AdminLayout>
  );
}

function SecurityPage() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ type: "success" | "info" | "error"; text: string } | null>(
    null,
  );

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setStatus(null);
    if (newPassword.length < 8) {
      setStatus({ type: "error", text: "নতুন পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে।" });
      return;
    }
    if (newPassword !== confirmPassword) {
      setStatus({ type: "error", text: "নতুন পাসওয়ার্ড দুটি মিলছে না।" });
      return;
    }
    setSaving(true);
    try {
      await profileApi.changePassword(currentPassword, newPassword);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setStatus({ type: "success", text: "পাসওয়ার্ড সফলভাবে পরিবর্তন করা হয়েছে।" });
    } catch (err: unknown) {
      const apiErr = err as { status?: number; message?: string };
      if (apiErr?.status === 404) {
        setStatus({
          type: "info",
          text: "ব্যাকএন্ডে /api/accounts/change-password/ API যুক্ত হলে এখান থেকে পাসওয়ার্ড পরিবর্তন করা যাবে।",
        });
      } else {
        setStatus({ type: "error", text: apiErr?.message || "পাসওয়ার্ড পরিবর্তন ব্যর্থ হয়েছে।" });
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <PageHeader
        title="অ্যাকাউন্ট সিকিউরিটি"
        description="আপনার নিউজরুম অ্যাকাউন্টের পাসওয়ার্ড ও নিরাপত্তা পরিচালনা করুন।"
      />

      <div className="max-w-lg bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="currentPassword">বর্তমান পাসওয়ার্ড</Label>
            <Input
              id="currentPassword"
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete="current-password"
            />
          </div>

          <div>
            <Label htmlFor="newPassword">নতুন পাসওয়ার্ড (কমপক্ষে ৮ অক্ষর)</Label>
            <Input
              id="newPassword"
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete="new-password"
            />
          </div>

          <div>
            <Label htmlFor="confirmPassword">নতুন পাসওয়ার্ড নিশ্চিত করুন</Label>
            <Input
              id="confirmPassword"
              type="password"
              required
              minLength={8}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete="new-password"
            />
          </div>

          {status && (
            <div
              className={`rounded-xl border p-3.5 text-xs flex items-start gap-2 ${
                status.type === "success"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                  : status.type === "info"
                    ? "border-amber-200 bg-amber-50 text-amber-900"
                    : "border-red-200 bg-red-50 text-red-900"
              }`}
            >
              {status.type === "success" ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              ) : (
                <Info className="w-4 h-4 shrink-0 mt-0.5" />
              )}
              <span>{status.text}</span>
            </div>
          )}

          <div className="pt-2 flex justify-end">
            <Button type="submit" disabled={saving}>
              <Lock className="w-4 h-4" />
              {saving ? "আপডেট হচ্ছে…" : "পাসওয়ার্ড পরিবর্তন করুন"}
            </Button>
          </div>
        </form>
      </div>
    </>
  );
}
