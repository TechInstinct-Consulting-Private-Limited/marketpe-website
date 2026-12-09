export type ProfileUser = {
    id: string;
    displayName: string;
    avatarInitials: string;
    mobile: string;
    joinedAt: string;
    mobileVerified: boolean;
    kycVerified: boolean;
    walletLinked: boolean;
};

export type ProfileStats = {
    totalContests: number;
    activeContests: number;
    wonContests: number;
    lostContests: number;
    winRate: number;
    totalRewardCredits: number;
};

export type UserProfile = {
    user: ProfileUser;
    stats: ProfileStats;
};

export type ProfileResponse = {
    success: true;
    data: UserProfile;
};