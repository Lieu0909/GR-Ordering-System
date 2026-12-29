import { hashPassword, signToken, verifyPassword, verifyToken } from "../auth.js";
import * as userModel from "../models/userModel.js";

// Login, signup, and OTP flows will use this service later.
// Existing POS routes stay ungated until those features are built.
export function createAuthService(db, settings) {
  return {
    hashPassword,
    verifyPassword,
    signToken: (payload) => signToken(payload, settings.authSecret),
    verifyToken: (token) => verifyToken(token, settings.authSecret),
    countUsers: () => userModel.countUsers(db),
    findUserByUsername: (username) => userModel.findUserByUsername(db, username),
    insertUser: (row) => userModel.insertUser(db, row),
  };
}
