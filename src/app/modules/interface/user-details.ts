export interface UserDetails {
    profile: any;
    followingList: any;
    followersList: any;
    user_id: any;
    username: string;
    bio: string;
    profilePicture?: string; // Make profilePicture optional
    likesReceived: number;
    mentionsReceived: number;
    followersCount: number;
    _id: string;
    walletAddress: string;
}
