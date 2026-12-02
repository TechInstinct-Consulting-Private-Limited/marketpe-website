
export type KycStatus =
  | "unknown"
  | "pending"
  | "verified"
  | "rejected";

export interface AuthUser {
  id: string;
  name: string;
  mobile: string;
  kycStatus: KycStatus;
  isDemo: false;
}

export interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  sessionError: string | null;

  login: () => Promise<void>;

  logout: () => Promise<void>;

  restoreSession: () => Promise<void>;
}
