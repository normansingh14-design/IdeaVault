import { timingSafeEqual } from "node:crypto";
import pool from "../config/db.js";

const MAX_OTP_ATTEMPTS = 5;

export async function createPasswordResetOtpsTable()
 {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS password_reset_otps (
      user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      otp_hash TEXT NOT NULL,
      expires_at TIMESTAMPTZ NOT NULL,
      attempts INTEGER NOT NULL DEFAULT 0 CHECK (attempts >= 0),
      last_sent_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
}

export async function issuePasswordResetOtp(userId, otpHash) {
  const result = await pool.query(
    `INSERT INTO password_reset_otps (user_id, otp_hash, expires_at, attempts, last_sent_at)
     VALUES ($1, $2, NOW() + INTERVAL '10 minutes', 0, NOW())
     ON CONFLICT (user_id) DO UPDATE
       SET otp_hash = EXCLUDED.otp_hash,
           expires_at = EXCLUDED.expires_at,
           attempts = 0,
           last_sent_at = NOW()
       WHERE password_reset_otps.last_sent_at <= NOW() - INTERVAL '1 minute'
     RETURNING user_id`,
    [userId, otpHash],
  );
  return result.rowCount > 0;
}

export async function deletePasswordResetOtp(userId, otpHash) {
  await pool.query(
    "DELETE FROM password_reset_otps WHERE user_id = $1 AND otp_hash = $2",
    [userId, otpHash],
  );
}

export async function completePasswordReset(
  userId,
  otpHash,
  createPasswordHash,
) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");
    const result = await client.query(
      `SELECT otp_hash, expires_at, attempts
       FROM password_reset_otps
       WHERE user_id = $1
       FOR UPDATE`,
      [userId],
    );
    const resetRequest = result.rows[0];

    if (
      !resetRequest ||
      new Date(resetRequest.expires_at).getTime() <= Date.now() ||
      resetRequest.attempts >= MAX_OTP_ATTEMPTS
    ) {
      await client.query("DELETE FROM password_reset_otps WHERE user_id = $1", [
        userId,
      ]);
      await client.query("COMMIT");
      return false;
    }

    const storedHash = Buffer.from(resetRequest.otp_hash, "hex");
    const candidateHash = Buffer.from(otpHash, "hex");
    const matches =
      storedHash.length === candidateHash.length &&
      timingSafeEqual(storedHash, candidateHash);

    if (!matches) {
      const attempts = resetRequest.attempts + 1;
      if (attempts >= MAX_OTP_ATTEMPTS) {
        await client.query(
          "DELETE FROM password_reset_otps WHERE user_id = $1",
          [userId],
        );
      } else {
        await client.query(
          "UPDATE password_reset_otps SET attempts = $2 WHERE user_id = $1",
          [userId, attempts],
        );
      }
      await client.query("COMMIT");
      return false;
    }

    const passwordHash = await createPasswordHash();
    await client.query("UPDATE users SET password_hash = $1 WHERE id = $2", [
      passwordHash,
      userId,
    ]);
    await client.query("DELETE FROM password_reset_otps WHERE user_id = $1", [
      userId,
    ]);
    await client.query("COMMIT");
    return true;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
