"use client";

import { createContext, useContext, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import type { Session } from "@/lib/auth-client";
import { SIGNED_IN_COOKIE } from "@/lib/auth-actions";

const SessionLoader = dynamic(() => import("./SessionLoader"), { ssr: false });

export interface SessionState {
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

export function useSession(): SessionState {
  return useContext(SessionContext);
}
