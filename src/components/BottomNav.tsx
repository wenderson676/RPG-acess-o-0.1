import { Link, useLocation } from "@tanstack/react-router";
import { Home, Store, Backpack, Settings, BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";

const TABS: { to: string; label: string; icon: typeof Home; exact?: boolean }[] = [
  { to: "/app", label: "Jornada", icon: Home, exact: true },
  { to: "/app/diary", label: "Diário", icon: BookOpen },
  { to: "/app/shop", label: "Loja", icon: Store },
  { to: "/app/inventory", label: "Mochila", icon: Backpack },
  { to: "/app/settings", label: "Ajustes", icon: Settings },
];

export function BottomNav() {
  const { pathname } = useLocation();
  return (
    <nav
      aria-label="Navegação principal"
      className="fixed bottom-0 left-0 right-0 z-30 border-t border-border/60 bg-background/85 backdrop-blur-xl"
    >
      <ul className="mx-auto flex max-w-md items-stretch justify-around px-2 py-2">
        {TABS.map(({ to, label, icon: Icon, exact }) => {
          const active = exact ? pathname === to : pathname.startsWith(to);
          return (
            <li key={to} className="flex-1">
              <Link
                to={to as never}
                className={cn(
                  "flex flex-col items-center gap-1 rounded-xl px-3 py-2 text-xs transition-colors",
                  active ? "text-primary" : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Icon className={cn("h-5 w-5", active && "drop-shadow-[0_0_8px_var(--primary)]")} />
                <span className="font-medium">{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
