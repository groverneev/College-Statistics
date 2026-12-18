"use client";

import { useEffect } from "react";
import { useAuthSession } from "@/lib/auth-client";
import { SIGNED_IN_COOKIE } from "@/lib/auth-actions";
import type { SessionState } from "./SessionProvider";

export default function SessionLoader({ onChange }: { onChange: (state: SessionState) => void }) {
  const { data, isPending, error } = useAuthSession();

  useEffect(() => {
    onChange({ data: data ?? null, isPending });
    // A failed request (e.g. one aborted by the reload after signing in) says nothing about the
    // session, so only an answer of "no session" clears the marker.
    if (!isPending && !data && !error) {
      document.cookie = `${SIGNED_IN_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax`;
    }
  }, [data, isPending, error, onChange]);

  return null;
}
