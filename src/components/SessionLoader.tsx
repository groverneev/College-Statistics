"use client";

import { useEffect } from "react";
import { useAuthSession } from "@/lib/auth-client";
import { SIGNED_IN_COOKIE } from "@/lib/auth-actions";
import type { SessionState } from "./SessionProvider";

export default function SessionLoader({ onChange }: { onChange: (state: SessionState) => void }) {
  const { data, isPending } = useAuthSession();

  useEffect(() => {
    onChange({ data: data ?? null, isPending });
    if (!isPending && !data) {
      document.cookie = `${SIGNED_IN_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax`;
    }
  }, [data, isPending, onChange]);

  return null;
}
