import { type FormEvent, useState } from "react";
import { AdminLayout, PageHeader, getRoleLabel } from "@/components/admin/AdminLayout";
import { useAdminAuth } from "@/lib/admin-auth";
import { profileApi } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CheckCircle2, Info, Save } from "lucide-react";

export default function ProfileRoute() {
  return (
    <AdminLayout>
      <ProfilePage />
    </AdminLayout>
  );
}

function ProfilePage() {
  const { user } = useAdminAuth();
  const [firstName, setFirstName] = useState(user?.first_name || "");
  const [lastName, setLastName] = useState(user?.last_name || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [area, setArea] = useState(user?.area || "");
  const [address, setAddress] = useState(user?.address || "");
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ type: "success" | "info" | "error"; text: string } | null>(
    null,
  );

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setStatus(null);
    try {
      await profileApi.update({
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        phone: phone.trim(),
        area: area.trim(),
        address: address.trim(),
      });
      setStatus({ type: "success", text: "ব্যক্তিগত তথ্য সফলভাবে সংরক্ষণ করা হয়েছে।" });
    } catch (err: unknown) {
      const apiErr = err as { status?: number; message?: string };
      if (apiErr?.status === 404) {
        setStatus({
          type: "info",
          text: "ব্যাকএন্ডে /api/accounts/me/ API যুক্ত হলে আপনার প্রোফাইল পরিবর্তন সার্ভারে সংরক্ষিত হবে।",
        });
      } else {
        setStatus({ type: "error", text: apiErr?.message || "তথ্য সংরক্ষণ করা যায়নি।" });
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <PageHeader
        title="ব্যক্তিগত তথ্য ও ঠিকানা"
        description="আপনার প্রতিনিধি প্রোফাইল, যোগাযোগ নম্বর এবং কর্মক্ষেত্রের তথ্য পরিচালনা করুন।"
      />

      <div className="max-w-2xl bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
        <form onSubmit={handleSave} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="firstName">প্রথম নাম (First Name)</Label>
              <Input
                id="firstName"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="প্রথম নাম"
              />
            </div>
            <div>
              <Label htmlFor="lastName">শেষ নাম (Last Name)</Label>
              <Input
                id="lastName"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="শেষ নাম"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="email">ইমেইল (পরিবর্তনযোগ্য নয়)</Label>
              <Input id="email" value={user?.email || ""} disabled className="bg-slate-100" />
            </div>
            <div>
              <Label htmlFor="role">পদবি</Label>
              <Input id="role" value={getRoleLabel(user?.role)} disabled className="bg-slate-100" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="phone">মোবাইল নম্বর</Label>
              <Input
                id="phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+8801XXXXXXXXX"
              />
            </div>
            <div>
              <Label htmlFor="area">সংবাদ অঞ্চল / কর্মক্ষেত্র</Label>
              <Input
                id="area"
                value={area}
                onChange={(e) => setArea(e.target.value)}
                placeholder="যেমন: ময়মনসিংহ / ভালুকা"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="address">পূর্ণ ঠিকানা</Label>
            <Input
              id="address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="বর্তমান ঠিকানা"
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
              <Save className="w-4 h-4" />
              {saving ? "সংরক্ষণ হচ্ছে…" : "তথ্য হালনাগাদ করুন"}
            </Button>
          </div>
        </form>
      </div>
    </>
  );
}
