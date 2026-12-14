import { Link, useNavigate } from "@/admin/navigation";
import { useLocation } from "react-router-dom";
import { type ComponentType, type ReactNode, useEffect, useState } from "react";
import {
  LayoutDashboard,
  FilePlus2,
  FileText,
  Clock,
  FolderTree,
  ShieldCheck,
  Megaphone,
  BarChart3,
  Users,
  LogOut,
  Share2 as Facebook,
  Menu,
  X,
  ExternalLink,
  MessageSquare,
  CheckCircle2,
  XCircle,
  UserCircle2,
  Lock,
  BadgeCheck,
} from "lucide-react";
import { AdminAuthProvider, useAdminAuth } from "@/lib/admin-auth";
import { clearTokens, isEditorRole, isOwnerRole, type User } from "@/lib/api-client";

export function getRoleLabel(role?: string): string {
  switch (role?.toUpperCase()) {
    case "OWNER":
    case "ADMIN":
    case "SUPERADMIN":
      return "মালিক (Owner)";
    case "EIC":
      return "প্রধান সম্পাদক (EIC)";
    case "EDITOR":
      return "সম্পাদক (Editor)";
    case "REPORTER":
    case "JOURNALIST":
      return "রিপোর্টার (Reporter)";
    case "READER":
      return "পাঠক (Reader)";
    default:
      return role || "ব্যবহারকারী";
  }
}

export function getDisplayName(user?: User | null): string {
  const full = [user?.first_name, user?.last_name].filter(Boolean).join(" ").trim();
  if (full) return full;
  if (user?.name) return user.name;
  if (user?.email) return user.email.split("@")[0];
  return "ব্যবহারকারী";
}

function getInitials(name: string): string {
  return String(name || "DN")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("");
}

type NavItem = {
  to: string;
  search?: Record<string, string>;
  label: string;
  icon: ComponentType<{ className?: string }>;
  exact?: boolean;
};

type NavSection = {
  title: string | null;
  items: NavItem[];
};

function Shell({ children }: { children: ReactNode }) {
  const { user, loading, logout } = useAdminAuth();
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!loading && !user) navigate({ to: "/admin/login" });
  }, [loading, user, navigate]);

  if (user?.role === "READER") {
    return (
      <div className="p-8">
        <h1>এই অ্যাকাউন্টে অ্যাডমিন অনুমতি নেই। মালিকের সঙ্গে যোগাযোগ করুন।</h1>
        <button
          onClick={() => {
            void logout();
          }}
        >
          লগ আউট
        </button>
      </div>
    );
  }

  if (loading || !user) {
    return (
      <div className="min-h-screen grid place-items-center bg-neutral-50 text-sm text-neutral-500">
        লোড হচ্ছে…
      </div>
    );
  }

  const handleLogout = async () => {
    await logout();
    clearTokens();
    navigate({ to: "/admin/login" });
  };

  const isEditor = isEditorRole(user.role);
  const isOwner = isOwnerRole(user.role);
  const displayName = getDisplayName(user);
  const roleLabel = getRoleLabel(user.role);
  const currentFull = `${pathname}${search}`;

  const sections: NavSection[] = [
    {
      title: null,
      items: [
        { to: "/admin/dashboard", label: "ড্যাশবোর্ড", icon: LayoutDashboard, exact: true },
      ],
    },
    {
      title: "যোগাযোগ",
      items: [
        { to: "/admin/desk-chat", label: "ডেস্ক চ্যাট", icon: MessageSquare, exact: true },
      ],
    },
    {
      title: "সংবাদ",
      items: [
        { to: "/admin/articles/new", label: "সংবাদ লিখুন", icon: FilePlus2, exact: true },
        {
          to: "/admin/articles",
          search: { status: "PUBLISHED" },
          label: "প্রকাশিত সংবাদ",
          icon: CheckCircle2,
          exact: true,
        },
        {
          to: "/admin/articles",
          search: { status: "PENDING" },
          label: "অপেক্ষমাণ লেখা",
          icon: Clock,
          exact: true,
        },
        {
          to: "/admin/articles",
          search: { status: "REJECTED" },
          label: "সংশোধনের জন্য ফেরত",
          icon: XCircle,
          exact: true,
        },
        { to: "/admin/articles", label: "সব পোস্ট", icon: FileText, exact: true },
      ],
    },
    ...(isEditor
      ? [
          {
            title: "নিউজরুম ব্যবস্থাপনা",
            items: [
              { to: "/admin/articles/pending", label: "অনুমোদনের আবেদন", icon: Clock, exact: true },
              { to: "/admin/categories", label: "ক্যাটাগরি", icon: FolderTree },
              { to: "/admin/editorial-board", label: "সম্পাদনা পরিষদ", icon: ShieldCheck },
              { to: "/admin/facebook", label: "ফেসবুক ইন্টিগ্রেশন", icon: Facebook },
              { to: "/admin/ads", label: "বিজ্ঞাপন", icon: Megaphone },
              { to: "/admin/analytics", label: "অ্যানালিটিক্স", icon: BarChart3 },
              ...(isOwner
                ? [{ to: "/admin/users", label: "ব্যবহারকারী ও রোল", icon: Users }]
                : []),
            ],
          },
        ]
      : []),
    {
      title: "অ্যাকাউন্ট",
      items: [
        { to: "/admin/profile", label: "ব্যক্তিগত তথ্য", icon: UserCircle2, exact: true },
        { to: "/admin/security", label: "অ্যাকাউন্ট সিকিউরিটি", icon: Lock, exact: true },
      ],
    },
  ];

  const isItemActive = (item: NavItem) => {
    if (item.search?.status) {
      return currentFull === `${item.to}?status=${item.search.status}`;
    }
    if (item.exact) return pathname === item.to && !search;
    return pathname === item.to || pathname.startsWith(`${item.to}/`);
  };

  return (
    <div className="admin-shell min-h-screen flex bg-slate-50 text-slate-900">
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-[1px] z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={`admin-sidebar fixed inset-y-0 left-0 z-50 w-64 shrink-0 bg-white border-r border-slate-200 flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <Link to="/admin/dashboard" className="flex items-center gap-2 min-w-0">
            <img
              src="/assets/diganta-logo-transparent.png"
              alt="Diganta News"
              className="h-9 w-auto object-contain shrink-0"
            />
          </Link>
          <button
            type="button"
            className="lg:hidden p-1.5 rounded-md text-slate-500 hover:bg-slate-100"
            onClick={() => setMobileOpen(false)}
            aria-label="মেনু বন্ধ করুন"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav aria-label="অ্যাডমিন মেনু" className="flex-1 px-3 py-4 space-y-5 overflow-y-auto">
          {sections.map((section, sIdx) => (
            <div key={section.title || sIdx}>
              {section.title && (
                <p className="px-3 mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  {section.title}
                </p>
              )}
              <div className="space-y-1">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const active = isItemActive(item);
                  return (
                    <Link
                      key={`${item.to}-${item.search?.status || ""}`}
                      to={item.to}
                      search={item.search}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all ${
                        active
                          ? "bg-[#e8f6fc] text-[#0875a1] font-bold shadow-[inset_3px_0_0_#0875a1]"
                          : "text-slate-700 hover:bg-slate-100 hover:text-slate-900 font-medium"
                      }`}
                    >
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          active ? "text-[#0875a1]" : "text-slate-500"
                        }`}
                      />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="p-3 border-t border-slate-200 bg-slate-50 space-y-2">
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-slate-800 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            মূল সাইট দেখুন
          </a>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-red-700 bg-white border border-red-200 rounded-lg hover:bg-red-50 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            লগ আউট
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-slate-200 px-4 sm:px-6 h-16 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-800 hover:bg-slate-100"
              aria-label="মেনু খুলুন"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="font-bold text-base text-[#065a7d] truncate">
              দিগন্ত নিউজরুম
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/admin/press-card"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#0875a1] hover:bg-[#065a7d] text-white text-xs sm:text-sm font-bold shadow-xs transition-colors"
            >
              <BadgeCheck className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">প্রতিনিধি পরিচয়পত্র</span>
              <span className="sm:hidden">পরিচয়পত্র</span>
            </Link>

            <Link
              to="/admin/profile"
              className="flex items-center gap-2.5 pl-2 pr-1 py-1 rounded-full hover:bg-slate-100 transition-colors"
            >
              <div className="w-9 h-9 rounded-full bg-[#065a7d] text-white font-bold text-xs grid place-items-center shrink-0 ring-2 ring-slate-200">
                {getInitials(displayName)}
              </div>
              <div className="hidden md:block text-left leading-tight">
                <p className="text-xs font-bold text-slate-900 max-w-[140px] truncate">
                  {displayName}
                </p>
                <p className="text-[11px] text-slate-500">{roleLabel}</p>
              </div>
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto overflow-x-auto">
          {children}
        </main>
      </div>
    </div>
  );
}

export function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <AdminAuthProvider>
      <Shell>{children}</Shell>
    </AdminAuthProvider>
  );
}

export function PageHeader({
  title,
  desc,
  description,
  action,
  children,
}: {
  title: string;
  desc?: string;
  description?: string;
  action?: ReactNode;
  children?: ReactNode;
}) {
  const subtitle = description ?? desc;
  const right = action ?? children;
  return (
    <div className="relative z-10 mb-6 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between border-b border-slate-200 pb-4">
      <div>
        <h1 className="text-2xl font-bold text-[#065a7d]">{title}</h1>
        {subtitle ? <p className="text-sm text-slate-500 mt-1">{subtitle}</p> : null}
      </div>
      {right ? (
        <div className="relative z-20 shrink-0 pointer-events-auto flex flex-wrap items-center gap-2">
          {right}
        </div>
      ) : null}
    </div>
  );
}
