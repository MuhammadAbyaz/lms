ALTER TABLE "users" DROP COLUMN "email_verified_at";--> statement-breakpoint
ALTER TABLE "verification_tokens" DROP COLUMN "type";--> statement-breakpoint
DROP TYPE "public"."verification_token_type";