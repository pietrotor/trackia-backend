CREATE TYPE "public"."unit_status" AS ENUM('AVAILABLE', 'OCCUPIED', 'MAINTENANCE', 'RESERVED', 'INACTIVE', 'UNDER_RENOVATION');--> statement-breakpoint
CREATE TYPE "public"."unit_type" AS ENUM('RESIDENTIAL', 'COMMERCIAL', 'OFFICE', 'WAREHOUSE', 'LAND', 'RETAIL', 'OTHER');--> statement-breakpoint
CREATE TABLE "unit" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(255) NOT NULL,
	"description" varchar,
	"organization_id" uuid NOT NULL,
	"property_id" uuid NOT NULL,
	"floor" varchar(50),
	"type" "unit_type" NOT NULL,
	"current_status" "unit_status" DEFAULT 'AVAILABLE' NOT NULL,
	"total_area" double precision NOT NULL,
	"rent_price" double precision NOT NULL,
	"rent_currency" varchar(3) DEFAULT 'Bs' NOT NULL,
	"bedrooms" double precision,
	"bathrooms" double precision,
	"features" jsonb DEFAULT '{}'::jsonb,
	"is_active" boolean DEFAULT true NOT NULL,
	"deleted" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "unit" ADD CONSTRAINT "unit_organization_id_organization_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organization"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "unit" ADD CONSTRAINT "unit_property_id_property_id_fk" FOREIGN KEY ("property_id") REFERENCES "public"."property"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "unit_organization_id_idx" ON "unit" USING btree ("organization_id");--> statement-breakpoint
CREATE INDEX "unit_property_id_idx" ON "unit" USING btree ("property_id");