import { BACKEND_BASE_URL_LIVE as RN_BACKEND_BASE_URL_LIVE } from "@env";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Constants from "expo-constants";
import { SplashScreen, useRouter } from "expo-router";
import { createContext, PropsWithChildren, useCallback, useEffect, useMemo, useState } from "react";

SplashScreen.preventAutoHideAsync();

type StoredAuth = {
  isLoggedIn: boolean;
  token?: string | null;
  rememberMe?: boolean;
  hasOnboarded?: boolean;
};

type AuthState = {
  isLoggedIn: boolean;
  isReady: boolean;
  token: string | null;
  rememberMe: boolean;
  hasOnboarded: boolean;
  signIn: (email: string, password: string, rememberMe?: boolean) => Promise<void>;
  signUp: (payload: {
    email?: string;
    phoneNumber?: string;
    password: string;
  }) => Promise<void>;
  setRememberMe: (val: boolean) => void;
  completeOnboarding: () => Promise<void>;
  logOut: () => Promise<void>;
};

export const AuthContext = createContext<AuthState>({
  isLoggedIn: false,
  isReady: false,
  token: null,
  rememberMe: true,
  hasOnboarded: false,
  signIn: async () => {},
  signUp: async () => {},
  setRememberMe: () => {},
  completeOnboarding: async () => {},
  logOut: async () => {},
});

const AUTH_STORAGE_KEY = "auth-key";

function getBaseUrl() {
  // Try multiple sources for extra in different environments
  const extra = (Constants as any)?.expoConfig?.extra
    || (Constants as any)?.manifest2?.extra
    || (Constants as any)?.manifest?.extra
    || {};
  let base: string =
    extra?.BACKEND_BASE_URL_LIVE ||
    RN_BACKEND_BASE_URL_LIVE ||
    (process.env as any)?.BACKEND_BASE_URL_LIVE ||
    "";
  if (typeof base === "string") {
    // Normalize to avoid double slashes when concatenating paths
    base = base.trim().replace(/\/$/, "");
  }
  if (!base) {
    console.warn("BACKEND_BASE_URL_LIVE is not set. Please define it in .env and restart Expo.");
  }
  return base;
}

export function AuthProvider({ children }: PropsWithChildren) {
  const [isReady, setIsReady] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [rememberMe, setRememberMe] = useState<boolean>(true);
  const [hasOnboarded, setHasOnboarded] = useState<boolean>(false);
  const router = useRouter();

  console.log('ENV via @env:', RN_BACKEND_BASE_URL_LIVE);
console.log('ENV via extras:', (Constants as any)?.expoConfig?.extra?.BACKEND_BASE_URL_LIVE);
console.log('Resolved base:', getBaseUrl());

  const persist = useCallback(async (data: Partial<StoredAuth>) => {
    try {
      const existing = await AsyncStorage.getItem(AUTH_STORAGE_KEY);
      const parsed: StoredAuth = existing ? JSON.parse(existing) : {};
      // Build merged explicitly to avoid duplicate key specifications and make precedence clear
      const merged: StoredAuth = {
        isLoggedIn: data.isLoggedIn ?? (parsed as any).isLoggedIn ?? false,
        token: data.token ?? (parsed as any).token ?? null,
        rememberMe: data.rememberMe ?? rememberMe,
        hasOnboarded: data.hasOnboarded ?? hasOnboarded,
      };
      await AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(merged));
    } catch (error) {
      console.log("Error saving", error);
    }
  }, [rememberMe, hasOnboarded]);

  const signIn = useCallback(async (email: string, password: string, remember = true) => {
    const base = getBaseUrl();
    try {
      const res = await fetch(`${base}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err?.message || "Login failed");
      }
      const json = await res.json();
      const jwt: string | undefined = json?.token || json?.accessToken || json?.jwt;
      if (!jwt) throw new Error("Missing token in response");

      setToken(jwt);
      setIsLoggedIn(true);
      setRememberMe(remember);
      // Persist only if rememberMe is true
      if (remember) {
        await persist({ isLoggedIn: true, token: jwt, rememberMe: true });
      } else {
        await persist({ isLoggedIn: false, token: null, rememberMe: false });
      }
      router.replace("/");
    } catch (e: any) {
      throw e;
    }
  }, [persist, router]);

  const signUp = useCallback(async (payload: { email?: string; phoneNumber?: string; password: string; }) => {
    const base = getBaseUrl();
    try {
      // Only send provided identifier + password
      const body: any = { password: payload.password };
      if (payload.email) body.email = payload.email;
      if (payload.phoneNumber) body.phoneNumber = payload.phoneNumber;
      if (!body.email && !body.phoneNumber) {
        throw new Error("Provide either email or phoneNumber");
      }

      const res = await fetch(`${base}/api/auth/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err?.message || "Signup failed");
      }
      const json = await res.json();
      const jwt: string | undefined = json?.token || json?.accessToken || json?.jwt;
      if (!jwt) throw new Error("Missing token in response");

      setToken(jwt);
      setIsLoggedIn(true);
      // After signup, default to rememberMe true for persistence
      await persist({ isLoggedIn: true, token: jwt, rememberMe: true });
      router.replace("/");
    } catch (e: any) {
      throw e;
    }
  }, [persist, router]);

  const completeOnboarding = useCallback(async () => {
    setHasOnboarded(true);
    await persist({ hasOnboarded: true });
    router.replace("/login");
  }, [persist, router]);

  const logOut = useCallback(async () => {
    setIsLoggedIn(false);
    setToken(null);
    // Clear stored auth but keep rememberMe preference and hasOnboarded flag
    await persist({ isLoggedIn: false, token: null });
    router.replace("/login");
  }, [persist, router]);

  useEffect(() => {
    const getAuthFromStorage = async () => {
      try {
        const value = await AsyncStorage.getItem(AUTH_STORAGE_KEY);
        if (value !== null) {
          const auth: StoredAuth = JSON.parse(value);
          setIsLoggedIn(!!auth.isLoggedIn);
          setToken(auth.token ?? null);
          setRememberMe(auth.rememberMe ?? true);
          setHasOnboarded(auth.hasOnboarded ?? false);
        }
      } catch (error) {
        console.log("Error fetching from storage", error);
      }
      setIsReady(true);
    };
    getAuthFromStorage();
  }, []);

  useEffect(() => {
    if (isReady) {
      SplashScreen.hideAsync();
    }
  }, [isReady]);

  const ctx = useMemo<AuthState>(() => ({
    isLoggedIn,
    isReady,
    token,
    rememberMe,
    hasOnboarded,
    signIn,
    signUp,
    setRememberMe,
    completeOnboarding,
    logOut,
  }), [isLoggedIn, isReady, token, rememberMe, hasOnboarded, signIn, signUp, completeOnboarding, logOut]);

  return (
    <AuthContext.Provider value={ctx}>
      {children}
    </AuthContext.Provider>
  );
}