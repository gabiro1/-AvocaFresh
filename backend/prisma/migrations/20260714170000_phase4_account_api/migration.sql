-- Consolidate request statuses while retaining the old PostgreSQL enum labels
-- for an additive, deploy-safe transition. Prisma exposes only the new labels.
ALTER TYPE "RequestStatus" ADD VALUE IF NOT EXISTS 'NEW';
ALTER TYPE "RequestStatus" ADD VALUE IF NOT EXISTS 'CONTACTED';
ALTER TYPE "RequestStatus" ADD VALUE IF NOT EXISTS 'ASSESSING';
ALTER TYPE "RequestStatus" ADD VALUE IF NOT EXISTS 'TRIAL_APPROVED';
ALTER TYPE "RequestStatus" ADD VALUE IF NOT EXISTS 'FULFILLED';

ALTER TABLE "ProductRequest" ALTER COLUMN "status" DROP DEFAULT;
UPDATE "ProductRequest" SET "status" = 'NEW' WHERE "status" = 'PENDING';
UPDATE "ProductRequest" SET "status" = 'ASSESSING' WHERE "status" = 'UNDER_REVIEW';
UPDATE "ProductRequest" SET "status" = 'TRIAL_APPROVED' WHERE "status" = 'IN_PRODUCTION';
UPDATE "ProductRequest" SET "status" = 'FULFILLED' WHERE "status" = 'COMPLETED';
ALTER TABLE "ProductRequest" ALTER COLUMN "status" SET DEFAULT 'NEW';

-- accountStatus was backfilled in account_foundation; it is now authoritative.
UPDATE "User" SET "accountStatus" = 'SUSPENDED' WHERE "isActive" = false;
ALTER TABLE "User" DROP COLUMN "isActive";

CREATE INDEX "ProductRequest_ownerUserId_createdAt_id_idx"
  ON "ProductRequest"("ownerUserId", "createdAt", "id");
CREATE INDEX "Notification_userId_isRead_createdAt_id_idx"
  ON "Notification"("userId", "isRead", "createdAt", "id");
