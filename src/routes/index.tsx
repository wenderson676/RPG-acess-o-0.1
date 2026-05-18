import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  beforeLoad: () => {
    if (typeof window === "undefined") throw redirect({ to: "/onboarding" });
    try {
      const raw = localStorage.getItem("human-ascension-v1");
      const onboarded = raw ? JSON.parse(raw)?.state?.onboarded : false;
      throw redirect({ to: onboarded ? "/app" : "/onboarding" });
    } catch (e) {
      if ((e as { isRedirect?: boolean })?.isRedirect) throw e;
      throw redirect({ to: "/onboarding" });
    }
  },
  component: () => null,
});
