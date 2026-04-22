import { Link, NavLink, Outlet, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { LogoMark } from "@/components/LogoMark";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LogOut, Home, Clock, Settings, Mic, Bell } from "lucide-react";

export default function AppShell() {
  const { profile, signOut } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const initial = profile?.display_name?.[0]?.toUpperCase() ?? "·";

  // Hide the chrome on full-screen intake screens for an app-like feel
  const immersive = ["/clear","/feel","/voice","/reset"].some(p => pathname.startsWith(p)) || pathname.startsWith("/audio/");

  const tabCls = (active: boolean) =>
    `flex-1 flex flex-col items-center justify-center gap-0.5 py-2 rounded-2xl transition-all ${
      active ? "text-foreground" : "text-muted-foreground/70 hover:text-foreground"
    }`;

  return (
    <div className="min-h-screen flex flex-col" style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}>
      {/* Top status bar — minimal, app-like */}
      {!immersive && (
        <header className="sticky top-0 z-30 backdrop-blur-2xl bg-background/70 border-b border-border/40">
          <div className="mx-auto max-w-md px-5 py-3.5 flex items-center justify-between">
            <Link to="/" aria-label="Home" className="flex items-center gap-2">
              <LogoMark className="w-7 h-7" />
              <span className="serif text-xl tracking-tight">Clarity</span>
            </Link>

            <div className="flex items-center gap-1.5">
              <button
                aria-label="Notifications"
                onClick={() => navigate("/notifications")}
                className="w-9 h-9 rounded-full grid place-items-center text-muted-foreground hover:text-foreground hover:bg-surface-elevated transition-colors"
              >
                <Bell className="w-[18px] h-[18px]" />
              </button>

              <DropdownMenu>
                <DropdownMenuTrigger className="rounded-full ring-2 ring-transparent focus:ring-primary outline-none transition-all">
                  <Avatar className="w-9 h-9">
                    {profile?.avatar_url && <AvatarImage src={profile.avatar_url} alt={profile.display_name ?? ""} />}
                    <AvatarFallback className="bg-surface-elevated serif text-base">{initial}</AvatarFallback>
                  </Avatar>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-60 mr-2">
                  <DropdownMenuLabel className="px-3 py-2.5">
                    <div className="serif text-lg leading-tight">{profile?.display_name ?? "You"}</div>
                    <div className="text-xs text-muted-foreground capitalize mt-0.5">{profile?.ai_mode?.replace("_", " ") ?? "calm listener"}</div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => navigate("/profile/edit")}>
                    Edit profile
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate("/persona")}>
                    Change persona
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate("/settings")}>
                    <Settings className="w-4 h-4 mr-2" /> Settings
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={async () => { await signOut(); navigate("/auth"); }}>
                    <LogOut className="w-4 h-4 mr-2" /> Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </header>
      )}

      <main className="flex-1">
        <Outlet />
      </main>

      {/* Floating bottom nav — pro mobile app pattern with center voice action */}
      {!immersive && (
        <>
          <div className="h-28" aria-hidden />
          <nav
            aria-label="Primary"
            className="fixed bottom-0 inset-x-0 z-40 pb-[max(env(safe-area-inset-bottom),0.75rem)] pt-3 px-4 pointer-events-none"
          >
            <div className="mx-auto max-w-md pointer-events-auto">
              <div className="glass rounded-[28px] shadow-card flex items-center px-2 py-2 gap-1">
                <NavLink to="/" end className={({ isActive }) => tabCls(isActive)}>
                  <Home className="w-[20px] h-[20px]" strokeWidth={2.2} />
                  <span className="text-[10px] font-medium tracking-wide">Home</span>
                </NavLink>
                <NavLink to="/feel" className={({ isActive }) => tabCls(isActive)}>
                  <span className="w-[20px] h-[20px] rounded-full bg-gradient-to-br from-emotion-calm to-emotion-clarity opacity-90" />
                  <span className="text-[10px] font-medium tracking-wide">Feel</span>
                </NavLink>

                {/* Center mic — sits inside the bar */}
                <button
                  onClick={() => navigate("/clear?mode=voice")}
                  aria-label="Speak to Clarity"
                  className="relative shrink-0 w-14 h-14 mx-1 rounded-full bg-gradient-clarity text-primary-foreground shadow-glow grid place-items-center hover:scale-105 active:scale-95 transition-transform"
                >
                  <Mic className="w-5 h-5" strokeWidth={2.4} />
                  <span aria-hidden className="absolute inset-0 rounded-full animate-breathe bg-primary/20 -z-10" />
                </button>

                <NavLink to="/history" className={({ isActive }) => tabCls(isActive)}>
                  <Clock className="w-[20px] h-[20px]" strokeWidth={2.2} />
                  <span className="text-[10px] font-medium tracking-wide">Journal</span>
                </NavLink>
                <NavLink to="/settings" className={({ isActive }) => tabCls(isActive)}>
                  <Settings className="w-[20px] h-[20px]" strokeWidth={2.2} />
                  <span className="text-[10px] font-medium tracking-wide">You</span>
                </NavLink>
              </div>
            </div>
          </nav>
        </>
      )}
    </div>
  );
}
