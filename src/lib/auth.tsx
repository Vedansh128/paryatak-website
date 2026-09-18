import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Session, User } from "@supabase/supabase-js";

async function getSupabase() {
  const { supabase } = await import("@/integrations/supabase/client");
  return supabase;
}

export type Role = "tourist" | "business" | "admin";

type AuthState = {
  loading: boolean;
  user: User | null;
  session: Session | null;
  name: string;
  roles: Role[];
  isBusiness: boolean;
  isAdmin: boolean;
  refresh: () => Promise<void>;
  signOut: () => Promise<void>;
};

const unavailableAuthState: AuthState = {
  loading: false,
  user: null,
  session: null,
  name: "",
  roles: [],
  isBusiness: false,
  isAdmin: false,
  refresh: async () => undefined,
  signOut: async () => undefined,
};

const AuthContext = createContext<AuthState>(unavailableAuthState);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState<Session | null>(null);
  const [name, setName] = useState("");
  const [roles, setRoles] = useState<Role[]>([]);

  const loadProfile = useCallback(async (userId: string | undefined) => {
    if (!userId) {
      setName("");
      setRoles([]);
      return;
    }
    const supabase = await getSupabase();
    const [{ data: profile }, { data: roleRows }] = await Promise.all([
      supabase.from("profiles").select("name").eq("id", userId).maybeSingle(),
      supabase.from("user_roles").select("role").eq("user_id", userId),
    ]);
    setName(profile?.name ?? "");
    setRoles(((roleRows ?? []).map((row) => row.role) as Role[]) ?? []);
  }, []);

  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | undefined;

    void getSupabase()
      .then(async (supabase) => {
        if (!active) return;
        const { data } = await supabase.auth.getSession();
        if (!active) return;
        setSession(data.session);
        await loadProfile(data.session?.user.id);
        if (!active) return;
        setLoading(false);

        const { data: subscription } = supabase.auth.onAuthStateChange((event, nextSession) => {
          if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
          setSession(nextSession);
          void loadProfile(nextSession?.user.id);
        });
        unsubscribe = () => subscription.subscription.unsubscribe();
      })
      .catch((error: unknown) => {
        console.error("PARYATAK account services failed to initialize", error);
        if (!active) return;
        setSession(null);
        setName("");
        setRoles([]);
        setLoading(false);
      });

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, [loadProfile]);

  const value = useMemo<AuthState>(
    () => ({
      loading,
      session,
      user: session?.user ?? null,
      name,
      roles,
      isBusiness: roles.includes("business"),
      isAdmin: roles.includes("admin"),
      refresh: async () => {
        const supabase = await getSupabase();
        const { data } = await supabase.auth.getSession();
        setSession(data.session);
        await loadProfile(data.session?.user.id);
      },
      signOut: async () => {
        const supabase = await getSupabase();
        await supabase.auth.signOut();
        setSession(null);
        setName("");
        setRoles([]);
      },
    }),
    [loading, session, name, roles, loadProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}

/** Creates the profile row and role for a newly registered user. */
export async function provisionAccount(userId: string, fullName: string, role: Role) {
  const supabase = await getSupabase();
  await supabase.from("profiles").upsert({ id: userId, name: fullName });
  await supabase.from("user_roles").upsert({ user_id: userId, role }, { onConflict: "user_id,role" });
}
