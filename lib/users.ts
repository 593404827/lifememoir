// Family user configuration - SERVER SIDE ONLY
// Do not import this file in client-side code

export type FamilyUser = {
  id: string;
  displayName: string;
  password: string;
  avatar: string; // Emoji avatar
  nickname: string; // Poetic nickname
  themeColor: string; // Theme gradient classes
  solidColor: string; // Solid color for buttons
};

// Family members configuration
// Passwords are 4-digit birthday codes
export const FAMILY_USERS: FamilyUser[] = [
  {
    id: "mom",
    displayName: "妈妈",
    password: "0116",
    avatar: "🌸",
    nickname: "春风",
    themeColor: "from-rose-700 to-pink-800",
    solidColor: "bg-rose-700",
  },
  {
    id: "dad",
    displayName: "爸爸",
    password: "0503",
    avatar: "🌲",
    nickname: "山岚",
    themeColor: "from-emerald-700 to-teal-800",
    solidColor: "bg-emerald-700",
  },
  {
    id: "sister",
    displayName: "姐姐",
    password: "0816",
    avatar: "✨",
    nickname: "星辰",
    themeColor: "from-violet-700 to-purple-800",
    solidColor: "bg-violet-700",
  },
  {
    id: "girlFriend",
    displayName: "璐璐",
    password: "0524",
    avatar: "🌙",
    nickname: "月影",
    themeColor: "from-amber-700 to-orange-800",
    solidColor: "bg-amber-700",
  },
];

// Get user public info (safe to send to frontend)
export function getUserPublicInfo(userId: string) {
  const user = FAMILY_USERS.find((u) => u.id === userId);
  if (!user) return null;
  return {
    userId: user.id,
    displayName: user.displayName,
    avatar: user.avatar,
    nickname: user.nickname,
    themeColor: user.themeColor,
    solidColor: user.solidColor,
  };
}

// Validate no duplicate passwords on startup
export function validateNoDuplicatePasswords(): void {
  const passwords = FAMILY_USERS.map((u) => u.password);
  const uniquePasswords = new Set(passwords);
  if (uniquePasswords.size !== passwords.length) {
    const duplicates = passwords.filter(
      (item, index) => passwords.indexOf(item) !== index
    );
    throw new Error(
      `Duplicate passwords detected: ${duplicates.join(", ")}. Please fix in lib/users.ts`
    );
  }
}
