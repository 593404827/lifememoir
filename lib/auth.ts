// Authentication utilities - SERVER SIDE ONLY

import { FAMILY_USERS, validateNoDuplicatePasswords, getUserPublicInfo } from "./users";

// Validate passwords on module load
validateNoDuplicatePasswords();

// Find user by 4-digit password
export function findUserByPassword(password: string) {
  const user = FAMILY_USERS.find((u) => u.password === password);
  if (!user) return null;
  return getUserPublicInfo(user.id);
}

// Get user by ID
export function getUserById(userId: string) {
  return getUserPublicInfo(userId);
}

// Assert user exists, throw error if not
export function assertValidUser(userId: string): void {
  const user = getUserById(userId);
  if (!user) {
    throw new Error(`User not found: ${userId}`);
  }
}
