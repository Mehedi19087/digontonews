import { type FormEvent, useEffect, useState } from "react";
import { AdminLayout, PageHeader, getDisplayName } from "@/components/admin/AdminLayout";
import { deskChatApi, type DeskChatMessage } from "@/lib/api-client";
import { useAdminAuth } from "@/lib/admin-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Info, MessageSquare, Send } from "lucide-react";

export default function DeskChatRoute() {
  return (
    <AdminLayout>
      <DeskChatPage />
    </AdminLayout>
  );
}

function DeskChatPage() {
  const { user } = useAdminAuth();
  const [messages, setMessages] = useState<DeskChatMessage[]>([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [backendPending, setBackendPending] = useState(false);

  useEffect(() => {
    deskChatApi
      .list()
      .then((data) => {
        setMessages(Array.isArray(data) ? data : data?.results || []);
        setBackendPending(false);
      })
      .catch((err: { status?: number }) => {
        if (err?.status === 404) setBackendPending(true);
      })
      .finally(() => setLoading(false));
  }, []);

  async function handleSend(e: FormEvent) {
    e.preventDefault();
    const content = text.trim();
    if (!content || sending) return;
    setSending(true);
    try {
      const saved = await deskChatApi.send(content);
      setMessages((prev) => [...prev, saved]);
      setText("");
      setBackendPending(false);
    } catch (err: unknown) {
      if ((err as { status?: number })?.status === 404) {
        setBackendPending(true);
        setMessages((prev) => [
          ...prev,
          {
            id: `local-${Date.now()}`,
            sender_name: getDisplayName(user),
            message: content,
            created_at: new Date().toISOString(),
            localOnly: true,
          },
        ]);
        setText("");
      }
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      <PageHeader
        title="ডেস্ক চ্যাট"
        description="রিপোর্টার ও সম্পাদকদের সরাসরি নিউজরুম যোগাযোগ কক্ষ।"
      />

      {backendPending && (
        <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
          <Info className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
          <p>
            ব্যাকএন্ডে <code>/api/news/desk-chat/</code> API যুক্ত হলে সব বার্তা স্থায়ীভাবে সংরক্ষিত ও সিঙ্ক হবে।
          </p>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs flex flex-col h-[520px] overflow-hidden">
        <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-slate-50">
          {loading ? (
            <p className="text-center text-sm text-slate-500 py-12">বার্তা লোড হচ্ছে…</p>
          ) : messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center text-slate-500 gap-2">
              <MessageSquare className="w-10 h-10 text-slate-300" />
              <p className="text-sm font-medium">এখনো কোনো বার্তা নেই</p>
              <p className="text-xs text-slate-400">
                নিউজরুম টিমের সাথে কথা বলতে নিচে বার্তা লিখুন।
              </p>
            </div>
          ) : (
            messages.map((msg) => (
              <div key={msg.id} className="bg-white border border-slate-200 rounded-xl p-3.5 max-w-xl">
                <div className="flex items-center justify-between gap-2 text-xs mb-1">
                  <strong className="text-[#065a7d]">{msg.sender_name || "নিউজরুম"}</strong>
                  <span className="text-slate-400">
                    {new Date(msg.created_at).toLocaleTimeString("bn-BD", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
                <p className="text-sm text-slate-800 whitespace-pre-wrap">{msg.message}</p>
              </div>
            ))
          )}
        </div>

        <form
          onSubmit={handleSend}
          className="p-3.5 border-t border-slate-200 bg-white flex items-center gap-2.5"
        >
          <Input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="ডেস্ক বা রিপোর্টারদের জন্য বার্তা লিখুন…"
            className="flex-1"
          />
          <Button type="submit" disabled={!text.trim() || sending}>
            <Send className="w-4 h-4" />
            পাঠান
          </Button>
        </form>
      </div>
    </>
  );
}
