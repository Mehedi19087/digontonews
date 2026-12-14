import { type FormEvent, useEffect, useState } from "react";
import { Trash2, Pencil, Plus, X, RefreshCw } from "lucide-react";
import { AdminLayout, PageHeader } from "@/components/admin/AdminLayout";
import { editorialBoardApi, type EditorialMember } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

export default function EditorialBoardRoute() {
  return (
    <AdminLayout>
      <EditorialBoardPage />
    </AdminLayout>
  );
}

function EditorialBoardPage() {
  const [items, setItems] = useState<EditorialMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<EditorialMember | null>(null);

  const [role, setRole] = useState("");
  const [name, setName] = useState("");
  const [title, setTitle] = useState("");
  const [extra, setExtra] = useState("");
  const [org, setOrg] = useState("দিগন্ত নিউজ");
  const [serial, setSerial] = useState("1");
  const [featured, setFeatured] = useState(false);

  const load = () => {
    setLoading(true);
    setError(null);
    editorialBoardApi
      .list()
      .then((data) => {
        const rows = Array.isArray(data) ? [...data] : [];
        rows.sort((a, b) => (a.serial ?? 99) - (b.serial ?? 99) || (a.id ?? 0) - (b.id ?? 0));
        setItems(rows);
      })
      .catch((e) => setError(e instanceof Error ? e.message : "সম্পাদনা পরিষদ লোড ব্যর্থ"))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const reset = () => {
    setEditing(null);
    setRole("");
    setName("");
    setTitle("");
    setExtra("");
    setOrg("দিগন্ত নিউজ");
    setSerial(String((items.length || 0) + 1));
    setFeatured(false);
  };

  const startEdit = (member: EditorialMember) => {
    setEditing(member);
    setRole(member.role || "");
    setName(member.name || "");
    setTitle(member.title || "");
    setExtra(member.extra || "");
    setOrg(member.org || "দিগন্ত নিউজ");
    setSerial(String(member.serial ?? 1));
    setFeatured(Boolean(member.featured));
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const parsedSerial = Number(serial);
    if (!Number.isInteger(parsedSerial) || parsedSerial < 1) {
      setError("সিরিয়াল ১ বা তার বড় পূর্ণসংখ্যা হতে হবে");
      return;
    }
    const payload = {
      role: role.trim(),
      name: name.trim(),
      title: title.trim(),
      extra: extra.trim(),
      org: org.trim(),
      serial: parsedSerial,
      featured,
    };
    try {
      if (editing) {
        await editorialBoardApi.update(editing.id, payload);
      } else {
        await editorialBoardApi.create(payload);
      }
      reset();
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "সংরক্ষণ ব্যর্থ হয়েছে");
    }
  };

  const onDelete = async (member: EditorialMember) => {
    if (!confirm(`"${member.name}"-কে সম্পাদনা পরিষদ থেকে মুছে ফেলতে চান?`)) return;
    setError(null);
    try {
      await editorialBoardApi.remove(member.id);
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "মুছে ফেলা ব্যর্থ হয়েছে");
    }
  };

  return (
    <>
      <PageHeader
        title="সম্পাদনা পরিষদ"
        description="প্রধান পৃষ্ঠপোষক, সম্পাদক ও কর্মকর্তাদের নাম ও পদবি হালনাগাদ করুন"
      >
        <Button variant="outline" size="sm" onClick={load} disabled={loading}>
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          রিফ্রেশ
        </Button>
      </PageHeader>

      {error && (
        <div className="mb-4 p-3 rounded border border-red-200 bg-red-50 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form
          onSubmit={onSubmit}
          className="bg-white rounded-lg border border-neutral-200 p-5 space-y-4 h-fit shadow-sm"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-neutral-900 text-sm">
              {editing ? "তথ্য সম্পাদনা" : "নতুন সদস্য যোগ"}
            </h2>
            {editing && (
              <button
                type="button"
                onClick={reset}
                className="text-neutral-400 hover:text-neutral-700 p-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div>
            <Label htmlFor="role">দায়িত্ব *</Label>
            <Input
              id="role"
              required
              placeholder="যেমন: প্রধান পৃষ্ঠপোষক / সম্পাদক"
              value={role}
              onChange={(e) => setRole(e.target.value)}
            />
          </div>

          <div>
            <Label htmlFor="member-name">নাম *</Label>
            <Input
              id="member-name"
              required
              placeholder="কর্মকর্তার পূর্ণ নাম"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div>
            <Label htmlFor="member-title">পদবি</Label>
            <Input
              id="member-title"
              placeholder="যেমন: ভারপ্রাপ্ত সম্পাদক"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div>
            <Label htmlFor="member-extra">অতিরিক্ত দায়িত্ব (ঐচ্ছিক)</Label>
            <Input
              id="member-extra"
              placeholder="ঐচ্ছিক তথ্য"
              value={extra}
              onChange={(e) => setExtra(e.target.value)}
            />
          </div>

          <div>
            <Label htmlFor="member-org">প্রতিষ্ঠান</Label>
            <Input id="member-org" value={org} onChange={(e) => setOrg(e.target.value)} />
          </div>

          <div>
            <Label htmlFor="member-serial">সিরিয়াল *</Label>
            <Input
              id="member-serial"
              type="number"
              min="1"
              step="1"
              required
              value={serial}
              onChange={(e) => setSerial(e.target.value)}
            />
          </div>

          <div className="flex items-center justify-between pt-1">
            <span className="text-xs font-medium text-neutral-700">
              প্রধান কার্ড হিসেবে হাইলাইট করুন
            </span>
            <Switch checked={featured} onCheckedChange={setFeatured} />
          </div>

          <div className="flex items-center gap-2 pt-2">
            <Button type="submit" className="w-full">
              {editing ? (
                <>
                  <Pencil className="w-4 h-4" />
                  আপডেট করুন
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  সংরক্ষণ করুন
                </>
              )}
            </Button>
            {editing && (
              <Button type="button" variant="outline" onClick={reset}>
                বাতিল
              </Button>
            )}
          </div>
        </form>

        <div className="lg:col-span-2 bg-white rounded-lg border border-neutral-200 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b bg-neutral-50/80 text-neutral-600 font-semibold uppercase tracking-wider">
                  <th className="px-4 py-3 w-16">সিরিয়াল</th>
                  <th className="px-4 py-3">দায়িত্ব</th>
                  <th className="px-4 py-3">নাম ও পদবি</th>
                  <th className="px-4 py-3 text-right">পদক্ষেপ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                {loading ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-neutral-400">
                      লোড হচ্ছে…
                    </td>
                  </tr>
                ) : items.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-neutral-400">
                      কোনো সদস্য যুক্ত করা হয়নি।
                    </td>
                  </tr>
                ) : (
                  items.map((m) => (
                    <tr key={m.id} className="hover:bg-neutral-50 transition-colors">
                      <td className="px-4 py-3 font-mono font-semibold text-neutral-700">
                        {m.serial}
                      </td>
                      <td className="px-4 py-3 font-semibold text-neutral-900">{m.role}</td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-neutral-900">{m.name}</div>
                        {m.title && <div className="text-neutral-500 mt-0.5">{m.title}</div>}
                        {m.extra && <div className="text-neutral-400 mt-0.5">{m.extra}</div>}
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => startEdit(m)}
                            className="p-1.5 text-neutral-500 hover:text-neutral-900 rounded hover:bg-neutral-100 cursor-pointer"
                            title="সম্পাদনা"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDelete(m)}
                            className="p-1.5 text-red-500 hover:text-red-700 rounded hover:bg-red-50 cursor-pointer"
                            title="মুছে ফেলুন"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}
