import { COLLECTIONS, getDbSync } from "../lib/db/db.js";

export class SessionModel {
  static async isGoogleSession(userId: string, sessionId: string): Promise<boolean> {
    const row = await getDbSync()
      .collection(COLLECTIONS.session)
      .findOne(
        { _id: sessionId, userId } as never,
        { projection: { signInMethod: 1 } },
      );
    return (row as { signInMethod?: string } | null)?.signInMethod === "google";
  }
}
