-- The contact form's confirmation email gets a sender (lib/welcome-email.ts).

-- AlterTable
ALTER TABLE "EmailQueue" ADD COLUMN     "dedupeKey" TEXT,
ADD COLUMN     "lockedUntil" TIMESTAMP(3),
ADD COLUMN     "nextAttemptAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- CreateIndex
CREATE UNIQUE INDEX "EmailQueue_dedupeKey_key" ON "EmailQueue"("dedupeKey");

-- Nothing sent these until now: rows already waiting must not go out late.
UPDATE "EmailQueue"
SET "status" = 'skipped', "error" = 'queued before the sender existed', "updatedAt" = CURRENT_TIMESTAMP
WHERE "status" = 'pending';
