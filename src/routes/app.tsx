import { createFileRoute, Outlet, redirect, Link } from "@tanstack/react-router";
import { useEffect } from "react";
import { BottomNav } from "@/components/BottomNav";
import { supabase } from "@/integrations/supabase/client";
import { startCloudSync, stopCloudSync, pullCloud } from "@/lib/sync";

export const Route = createFileRoute("/app")({
  beforeLoad: () => {
    if (typeof window === "undefined") return;
    try {
      const raw = localStorage.getItem("human-ascension-v1");
      const onboarded = raw ? JSON.parse(raw)?.state?.onboarded : false;
      if (!onboarded) throw redirect({ to: "/onboarding" });
    } catch (e) {
      if ((e as { isRedirect?: boolean })?.isRedirect) throw e;
      throw redirect({ to: "/onboarding" });
    }
  },
  component: AppLayout,
});

function AppLayout() {
  useEffect(() => {
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      if (data.session) {
        pullCloud(data.session.user.id).finally(() => startCloudSync(data.session!.user.id));
      }
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      if (session) {
        pullCloud(session.user.id).finally(() => startCloudSync(session.user.id));
      } else {
        stopCloudSync();
      }
    });
    return () => { active = false; sub.subscription.unsubscribe(); };
  }, []);

  return (
    <div className="mx-auto min-h-screen max-w-md pb-24">
      <Outlet />
      <BottomNav />
    </div>
  );
}

export { Link };
