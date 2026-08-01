import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

export interface AdminSessionState {
  loading: boolean;
  session: Session | null;
  isAdmin: boolean;
}

export function useAdminSession(): AdminSessionState {
  const [state, setState] = useState<AdminSessionState>({
    loading: true,
    session: null,
    isAdmin: false,
  });

  useEffect(() => {
    let active = true;

    const resolve = async (session: Session | null) => {
      if (!session) {
        if (active) {
          setState({
            loading: false,
            session: null,
            isAdmin: false,
          });
        }
        return;
      }

      const { data, error } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", session.user.id)
        .eq("role", "admin")
        .maybeSingle();

      console.log("USER ID:", session.user.id);
      console.log("ROLE DATA:", data);
      console.log("ROLE ERROR:", error);

      if (active) {
        setState({
          loading: false,
          session,
          isAdmin: !!data,
        });
      }
    };

    const { data: sub } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setState((s) => ({ ...s, session }));
        void resolve(session);
      }
    );

    void supabase.auth
      .getSession()
      .then(({ data }) => resolve(data.session));

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  return state;
}
