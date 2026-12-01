
export type KycStatus =
  | "pending"
  | "verified"
  | "rejected";

export interface AuthUser {
  id: string;
  name: string;
  mobile: string;
  kycStatus: KycStatus;
  isDemo: true;
}

export interface DemoSession {
  version: 1;
  user: AuthUser;
  createdAt: number;
  expiresAt: number;
}

export interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;

  login: (
    mobile: string,
    isExistingUser: boolean
  ) => void;

  logout: () => void;
}
