import { Link } from "@/admin/navigation";
import { useEffect, useState } from "react";
import {
  AdminLayout,
  getDisplayName,
  getRoleLabel,
} from "@/components/admin/AdminLayout";
import {
  analyticsApi,
  articlesApi,
  isEditorRole,
  type AnalyticsOverview,
  type ApiArticle,
} from "@/lib/api-client";
import { useAdminAuth } from "@/lib/admin-auth";
import { formatBdDate } from "@/lib/date-format";
import {
  FilePlus2,
  FileText,
  Clock,
  Eye,
  Megaphone,
  FolderTree,
  BarChart3,
  ArrowRight,
  CheckCircle2,
  XCircle,
  MessageSquare,
  Calendar,
  MapPin,
  Mail,
  Share2,
  type LucideIcon,
} from "lucide-react";

type StatCardProps = {
  to: string;
  search?: Record<string, string>;
  count?: number;
  label: string;
  icon: LucideIcon;
  iconBg: string;
  iconColor: string;
  loading: boolean;
};

function StatActionCard({
  to,
  search,
  count,
  label,
  icon: Icon,
  iconBg,
  iconColor,
  loading,
}: StatCardProps) {
  return (
    <Link
      to={to}
      search={search}
      className="group relative bg-white rounded-2xl border border-slate-200 p-6 shadow-xs hover:shadow-md hover:-translate-y-0.5 hover:border-slate-300 transition-all flex items-center gap-5 overflow-hidden"
    >
      <span aria-hidden="true" className="w-1.5 self-stretch rounded-full bg-[#0875a1] shrink-0" />
      <div
        className={`w-14 h-14 rounded-xl ${iconBg} ${iconColor} grid place-items-center shrink-0 group-hover:scale-105 transition-transform`}
      >
        <Icon className="w-7 h-7" />
      </div>
      <div className="min-w-0">
        {count !== undefined && (
          <p className="text-3xl font-extrabold text-[#065a7d] leading-none mb-1.5 tabular-nums">
            {loading ? "…" : count.toLocaleString("bn-BD")}
          </p>
        )}
        <h3 className="text-lg font-bold text-slate-900 group-hover:text-[#0875a1] transition-colors leading-snug">
          {label}
        </h3>
      </div>
    </Link>
  );
}

export default function DashboardRoute() {
  return (
    <AdminLayout>
      <AdminDashboardPage />
    </AdminLayout>
  );
}

function AdminDashboardPage() {
  const { user } = useAdminAuth();
  const [stats, setStats] = useState<AnalyticsOverview | null>(null);
  const [articles, setArticles] = useState<ApiArticle[]>([]);
  const [loading, setLoading] = useState(true);

  const isEditor = isEditorRole(user?.role);
  const displayName = getDisplayName(user);
  const roleLabel = getRoleLabel(user?.role);
  const todayLabel = formatBdDate(new Date());

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      articlesApi.editorList(),
      isEditor ? analyticsApi.overview() : Promise.resolve(null),
    ])
      .then(([articlesRes, statsRes]) => {
        if (!active) return;
        if (articlesRes.status === "fulfilled" && Array.isArray(articlesRes.value)) {
          setArticles(articlesRes.value);
        }
        if (statsRes.status === "fulfilled" && statsRes.value) {
          setStats(statsRes.value);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [isEditor]);

  const totalWritten = articles.length;
  const publishedCount = articles.filter((a) => a.status === "PUBLISHED").length;
  const pendingCount = articles.filter((a) => a.status === "PENDING").length;
  const rejectedCount = articles.filter((a) => a.status === "REJECTED").length;

  const initials = displayName
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("");

  return (
    <>
      <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 mb-7 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#0875a1] to-[#065a7d] text-white font-serif font-extrabold text-xl grid place-items-center shrink-0 shadow-sm ring-4 ring-slate-100">
            {initials || "DGN"}
          </div>
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#065a7d] leading-tight truncate">
              স্বাগতম, {displayName}
            </h1>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-2 text-xs sm:text-sm text-slate-600">
              <span className="font-semibold text-[#0875a1]">{roleLabel}</span>
              <span className="inline-flex items-center gap-1">
                <Mail className="w-3.5 h-3.5 text-slate-400" />
                {user?.email}
              </span>
              {user?.area && (
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  {user.area}
                </span>
              )}
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                {todayLabel}
              </span>
            </div>
          </div>
        </div>

        <Link
          to="/admin/articles/new"
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#0875a1] hover:bg-[#065a7d] text-white text-sm font-bold shadow-xs transition-colors shrink-0"
        >
          <FilePlus2 className="w-4 h-4" />
          সংবাদ লিখুন
        </Link>
      </section>

      <section
        aria-label="সংবাদ সারাংশ"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-8"
      >
        <StatActionCard
          to="/admin/articles"
          count={totalWritten}
          label="লিখেছেন"
          icon={FileText}
          iconBg="bg-slate-100"
          iconColor="text-[#065a7d]"
          loading={loading}
        />
        <StatActionCard
          to="/admin/articles"
          search={{ status: "PUBLISHED" }}
          count={publishedCount}
          label="প্রকাশিত"
          icon={CheckCircle2}
          iconBg="bg-emerald-50"
          iconColor="text-emerald-600"
          loading={loading}
        />
        <StatActionCard
          to="/admin/articles"
          search={{ status: "PENDING" }}
          count={pendingCount}
          label="অপেক্ষমাণ"
          icon={Clock}
          iconBg="bg-amber-50"
          iconColor="text-amber-600"
          loading={loading}
        />
        <StatActionCard
          to="/admin/articles"
          search={{ status: "REJECTED" }}
          count={rejectedCount}
          label="সংশোধনের জন্য ফেরত"
          icon={XCircle}
          iconBg="bg-red-50"
          iconColor="text-red-600"
          loading={loading}
        />
        <StatActionCard
          to="/admin/articles/new"
          label="নতুন সংবাদ"
          icon={FilePlus2}
          iconBg="bg-sky-50"
          iconColor="text-[#0875a1]"
          loading={false}
        />
        <StatActionCard
          to="/admin/desk-chat"
          label="ডেস্ক চ্যাট"
          icon={MessageSquare}
          iconBg="bg-slate-100"
          iconColor="text-[#065a7d]"
          loading={false}
        />
      </section>

      {isEditor && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#065a7d]">
              পোর্টাল ও নিউজরুম ব্যবস্থাপনা
            </h2>
            <Link to="/admin/analytics" className="text-xs font-bold text-[#0875a1] hover:underline">
              সম্পূর্ণ অ্যানালিটিক্স →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-500">মোট সংবাদ ভিউ</p>
                <p className="text-2xl font-extrabold text-[#065a7d] mt-0.5 tabular-nums">
                  {loading ? "…" : (stats?.total_views ?? 0).toLocaleString("bn-BD")}
                </p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-slate-100 text-[#0875a1] grid place-items-center">
                <Eye className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-500">অনুমোদনের অপেক্ষায়</p>
                <p className="text-2xl font-extrabold text-amber-600 mt-0.5 tabular-nums">
                  {loading ? "…" : (stats?.pending_articles ?? pendingCount).toLocaleString("bn-BD")}
                </p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 grid place-items-center">
                <Clock className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-500">সক্রিয় বিজ্ঞাপন</p>
                <p className="text-2xl font-extrabold text-[#065a7d] mt-0.5 tabular-nums">
                  {loading ? "…" : (stats?.active_ads ?? 0).toLocaleString("bn-BD")}
                </p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-[#e8f6fc] text-[#0875a1] grid place-items-center">
                <Megaphone className="w-5 h-5" />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {[
              {
                to: "/admin/articles/pending",
                title: "অনুমোদনের আবেদন",
                desc: "জমা দেওয়া সংবাদ যাচাই করুন",
                icon: Clock,
              },
              {
                to: "/admin/categories",
                title: "ক্যাটাগরি",
                desc: "বিভাগ তৈরি ও ক্রম সাজান",
                icon: FolderTree,
              },
              {
                to: "/admin/facebook",
                title: "ফেসবুক ইন্টিগ্রেশন",
                desc: "ফটোকার্ড ও পেজ শেয়ার",
                icon: Share2,
              },
              {
                to: "/admin/analytics",
                title: "পরিসংখ্যান",
                desc: "পাঠক ও রিপোর্টার রিপোর্ট",
                icon: BarChart3,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className="bg-white rounded-xl border border-slate-200 p-4 hover:border-[#0875a1] transition-colors flex items-center gap-3 group"
                >
                  <div className="w-10 h-10 rounded-lg bg-slate-100 text-[#065a7d] group-hover:bg-[#0875a1] group-hover:text-white grid place-items-center shrink-0 transition-colors">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-bold text-slate-900 truncate">{item.title}</h3>
                    <p className="text-xs text-slate-500 truncate">{item.desc}</p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#0875a1] shrink-0" />
                </Link>
              );
            })}
          </div>
        </section>
      )}
    </>
  );
}
