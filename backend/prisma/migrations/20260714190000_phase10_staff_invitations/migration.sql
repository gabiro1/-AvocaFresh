ALTER TYPE "AccountStatus" ADD VALUE IF NOT EXISTS 'INVITED';
ALTER TYPE "AccountStatus" ADD VALUE IF NOT EXISTS 'DISABLED';

ALTER TABLE "User" ALTER COLUMN "password" DROP NOT NULL;

CREATE INDEX "User_accountStatus_createdAt_id_idx" ON "User"("accountStatus", "createdAt", "id");
CREATE INDEX "User_role_createdAt_id_idx" ON "User"("role", "createdAt", "id");

CREATE UNIQUE INDEX "StaffInvitation_one_live_email_key"
ON "StaffInvitation" (LOWER("email"))
WHERE "acceptedAt" IS NULL AND "revokedAt" IS NULL;
