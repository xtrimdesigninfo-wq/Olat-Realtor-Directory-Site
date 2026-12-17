import {
  Building2,
  ExternalLink,
  FolderKanban,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareQuote,
  Settings,
  Users,
  X,
} from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { Link, Navigate, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { SeoHead } from '../../components/SeoHead';
import { Skeleton } from '../../components/ui/skeleton';
import { getAdminSession, signOutAdmin, type AdminSession } from '../../lib/data-service';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';
import { cn } from '../../lib/utils';

const ADMIN_NAV = [
  { label: 'Dashboard', to: '/admin', icon: LayoutDashboard, end: true },
  { label: 'Properties', to: '/admin/properties', icon: Building2 },
  { label: 'Leads', to: '/admin/leads', icon: Users },
  { label: 'Categories & Locations', to: '/admin/categories', icon: FolderKanban },
  { label: 'Testimonials', to: '/admin/testimonials', icon: MessageSquareQuote },
  { label: 'Homepage Editor', to: '/admin/homepage', icon: Home },
  { label: 'Site Settings', to: '/admin/settings', icon: Settings },
];

export function ProtectedAdminRoute({ children }: { children: (session: AdminSession) => ReactNode }) {
  const [session, setSession] = useState<AdminSession | null | undefined>(undefined);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    getAdminSession()
      .then((res) => {
        if (active) setSession(res);
      })
      .catch(() => {
        if (active) setSession(null);
      });

    if (isSupabaseConfigured && supabase) {
      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange(async (event) => {
        if (event === 'SIGNED_OUT' || event === 'TOKEN_REFRESHED') {
          const next = await getAdminSession();
          if (active) {
            setSession(next);
            if (!next) {
              toast.error('Your admin session expired. Please sign in again.');
              navigate('/admin/login', { replace: true });
            }
          }
        }
      });
      return () => {
        active = false;
        subscription.unsubscribe();
      };
    }

    return () => {
      active = false;
    };
  }, [navigate]);

  if (session === undefined) {
    return (
      <div className="min-h-screen bg-[#FAF7F2] p-8">
        <Skeleton className="h-12 w-64" />
        <Skeleton className="mt-6 h-80 w-full" />
      </div>
    );
  }

  if (!session) {
    return (
      <Navigate
        to="/admin/login"
        replace
        state={{ from: location.pathname, authError: 'Please sign in with an authorized admin or editor account.' }}
      />
    );
  }

  return <>{children(session)}</>;
}

export function AdminLayout({
  session,
  title,
  children,
}: {
  session: AdminSession;
  title: string;
  children: ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOutAdmin();
    toast.success('Signed out of admin portal.');
    navigate('/admin/login', { replace: true });
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[#0F3D2E] text-[#FAF7F2]">
      <div>
        <div className="flex h-16 items-center justify-between border-b border-white/15 px-5">
          <Link to="/admin" className="font-semibold tracking-tight text-[#FAF7F2]">
            Olat Realtors Admin
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-md p-1 text-white/80 hover:text-white lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav aria-label="Admin Navigation" className="space-y-1 p-3">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 rounded-[8px] px-3 py-2.5 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-[#1A5C45] text-white'
                      : 'text-[#EDE3D1]/85 hover:bg-white/10 hover:text-white'
                  )
                }
              >
                <Icon className="h-4 w-4 shrink-0 text-[#B8925A]" aria-hidden="true" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="space-y-3 border-t border-white/15 p-4 text-xs">
        <div>
          <p className="font-semibold text-white">{session.profile.full_name}</p>
          <p className="text-[#EDE3D1]/75 capitalize">{session.profile.role} Account</p>
        </div>
        <div className="flex flex-col gap-2">
          <Link
            to="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-[#EDE3D1] hover:text-white"
          >
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            <span>View Public Website</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 text-left font-medium text-[#EDE3D1] hover:text-white cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <SeoHead
        title={`${title} | Olat Realtors Admin`}
        description="Olat Realtors internal administration workspace."
        noIndex
      />
      <div className="flex min-h-screen bg-[#FAF7F2] text-[#1C2420]">
        {/* Desktop Sidebar */}
        <aside className="hidden w-64 shrink-0 lg:block">{sidebarContent}</aside>

        {/* Mobile Drawer */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 bg-black/50"
              onClick={() => setSidebarOpen(false)}
              aria-hidden="true"
            />
            <aside className="relative z-10 w-64">{sidebarContent}</aside>
          </div>
        )}

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex h-16 items-center justify-between border-b border-[#E2DACC] bg-white px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open admin menu"
                className="inline-flex h-10 w-10 items-center justify-center rounded-[8px] border border-[#E2DACC] lg:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>
              <h1 className="text-lg font-semibold text-[#1C2420] sm:text-xl">{title}</h1>
            </div>
            <Link
              to="/admin/properties/new"
              className="inline-flex h-9 items-center rounded-[8px] bg-[#0F3D2E] px-3.5 text-xs font-medium text-[#FAF7F2] hover:bg-[#1A5C45]"
            >
              + New Property
            </Link>
          </header>

          <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
        </div>
      </div>
    </>
  );
}
