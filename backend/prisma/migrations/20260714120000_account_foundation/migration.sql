-- Extend existing roles without changing any current role values.
ALTER TYPE "UserRole" ADD VALUE IF NOT EXISTS 'EXECUTIVE';

-- CreateEnum
CREATE TYPE "AccountStatus" AS ENUM ('ACTIVE', 'SUSPENDED');

-- CreateEnum
CREATE TYPE "ClientType" AS ENUM ('FARMER', 'COOPERATIVE', 'PACKHOUSE', 'EXPORTER', 'AGRIBUSINESS', 'OTHER');

-- Add nullable ownership/actor/linkage fields and additive account metadata.
ALTER TABLE "User" ADD COLUMN "accountStatus" "AccountStatus" NOT NULL DEFAULT 'ACTIVE';
ALTER TABLE "ProductRequest" ADD COLUMN "ownerUserId" TEXT;
ALTER TABLE "RequestActivity" ADD COLUMN "actorId" TEXT;
ALTER TABLE "Customer" ADD COLUMN "userId" TEXT;
ALTER TABLE "Farmer" ADD COLUMN "userId" TEXT;
ALTER TABLE "Notification" ADD COLUMN "readAt" TIMESTAMP(3),
ADD COLUMN "actionUrl" TEXT,
ADD COLUMN "metadata" JSONB;

-- Preserve the existing inactive-user semantics in the new status field.
UPDATE "User" SET "accountStatus" = 'SUSPENDED' WHERE "isActive" = false;

-- Fail clearly before normalization if legacy addresses differ only by case.
DO $$
BEGIN
  IF EXISTS (
    SELECT lower(email) FROM "User" GROUP BY lower(email) HAVING count(*) > 1
  ) THEN
    RAISE EXCEPTION 'Cannot enforce case-insensitive User email uniqueness: duplicate lower(email) values exist';
  END IF;
END $$;

UPDATE "User" SET email = lower(email) WHERE email <> lower(email);
CREATE UNIQUE INDEX "User_email_lower_key" ON "User" (lower(email));

-- Link only unambiguous CLIENT accounts to existing CRM/farmer records.
UPDATE "Customer" AS c
SET "userId" = u.id
FROM "User" AS u
WHERE u.role = 'CLIENT'
  AND lower(u.email) = lower(c.email)
  AND (SELECT count(*) FROM "Customer" c2 WHERE lower(c2.email) = lower(c.email)) = 1
  AND (SELECT count(*) FROM "User" u2 WHERE lower(u2.email) = lower(u.email)) = 1;

UPDATE "Farmer" AS f
SET "userId" = u.id
FROM "User" AS u
WHERE u.role = 'CLIENT'
  AND f.email IS NOT NULL
  AND lower(u.email) = lower(f.email)
  AND (SELECT count(*) FROM "Farmer" f2 WHERE f2.email IS NOT NULL AND lower(f2.email) = lower(f.email)) = 1
  AND (SELECT count(*) FROM "User" u2 WHERE u2.role = 'CLIENT' AND lower(u2.email) = lower(u.email)) = 1;

-- Ownership is established only through an explicitly linked CRM record.
UPDATE "ProductRequest" AS pr
SET "ownerUserId" = c."userId"
FROM "Customer" AS c
WHERE pr."customerId" = c.id AND c."userId" IS NOT NULL;

-- CreateTable
CREATE TABLE "ClientProfile" (
    "id" TEXT NOT NULL,
    "clientType" "ClientType" NOT NULL,
    "province" TEXT,
    "district" TEXT,
    "sector" TEXT,
    "produceTypes" "ProduceType"[] NOT NULL DEFAULT ARRAY[]::"ProduceType"[],
    "estimatedVolume" DOUBLE PRECISION,
    "memberCount" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "userId" TEXT NOT NULL,
    CONSTRAINT "ClientProfile_pkey" PRIMARY KEY ("id")
);

-- Invitation tokens are represented only by a one-way hash.
CREATE TABLE "StaffInvitation" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT,
    "role" "UserRole" NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "acceptedAt" TIMESTAMP(3),
    "revokedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "invitedById" TEXT NOT NULL,
    CONSTRAINT "StaffInvitation_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "User_accountStatus_idx" ON "User"("accountStatus");
CREATE UNIQUE INDEX "ClientProfile_userId_key" ON "ClientProfile"("userId");
CREATE INDEX "ClientProfile_clientType_idx" ON "ClientProfile"("clientType");
CREATE INDEX "ProductRequest_ownerUserId_idx" ON "ProductRequest"("ownerUserId");
CREATE INDEX "RequestActivity_actorId_idx" ON "RequestActivity"("actorId");
CREATE UNIQUE INDEX "Customer_userId_key" ON "Customer"("userId");
CREATE UNIQUE INDEX "Farmer_userId_key" ON "Farmer"("userId");
CREATE INDEX "Notification_userId_isRead_createdAt_idx" ON "Notification"("userId", "isRead", "createdAt");
CREATE UNIQUE INDEX "StaffInvitation_tokenHash_key" ON "StaffInvitation"("tokenHash");
CREATE INDEX "StaffInvitation_email_idx" ON "StaffInvitation"("email");
CREATE INDEX "StaffInvitation_expiresAt_idx" ON "StaffInvitation"("expiresAt");
CREATE INDEX "StaffInvitation_invitedById_idx" ON "StaffInvitation"("invitedById");

ALTER TABLE "ClientProfile" ADD CONSTRAINT "ClientProfile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ProductRequest" ADD CONSTRAINT "ProductRequest_ownerUserId_fkey" FOREIGN KEY ("ownerUserId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "RequestActivity" ADD CONSTRAINT "RequestActivity_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Customer" ADD CONSTRAINT "Customer_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Farmer" ADD CONSTRAINT "Farmer_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "StaffInvitation" ADD CONSTRAINT "StaffInvitation_invitedById_fkey" FOREIGN KEY ("invitedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
