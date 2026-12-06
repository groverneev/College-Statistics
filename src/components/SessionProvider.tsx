"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { SIGNED_IN_COOKIE, type Session, useAuthSession } from "@/lib/auth-client";

interface SessionState {
  data: Session | null;
  isPending: boolean;
}

const SessionContext = createContext<SessionState>({ data: null, isPending: true });

function hasSignedInCookie() {
  return document.cookie.split("; ").some((c) => c.startsWith(`${SIGNED_IN_COOKIE}=`));
}

/** Asks the server for a session only when this browser has signed in before. */
export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<SessionState>({ data: null, isPending: true });
  const [check, setCheck] = useState(false);

  useEffect(() => {
    if (hasSignedInCookie()) setCheck(true);
    else setState({ data: null, isPending: false });
  }, []);

  return (
    <SessionContext value={state}>
      {check && <SessionLoader onChange={setState} />}
      {children}
    </SessionContext>
  );
}

function SessionLoader({ onChange }: { onChange: (state: SessionState) => void }) {
  const { data, isPending } = useAuthSession();

  useEffect(() => {
    onChange({ data: data ?? null, isPending });
    if (!isPending && !data) {
      document.cookie = `${SIGNED_IN_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax`;
    }
  }, [data, isPending, onChange]);

  return null;
}

export function useSession(): SessionState {
  return useContext(SessionContext);
}
