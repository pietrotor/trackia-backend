CREATE TYPE "public"."document_type" AS ENUM('IDENTITY_DOCUMENT', 'PASSPORT', 'DRIVER_LICENSE');--> statement-breakpoint
CREATE TABLE "tenant_reference_contact" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"full_name" varchar(255) NOT NULL,
	"phone" varchar(50) NOT NULL,
	"address" varchar(500),
	"latitude" numeric(10, 7),
	"longitude" numeric(10, 7),
	"description" varchar(500),
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "tenant" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" uuid NOT NULL,
	"first_name" varchar(255) NOT NULL,
	"last_name" varchar(255) NOT NULL,
	"document_type" "document_type" NOT NULL,
	"document_number" varchar(100) NOT NULL,
	"phone_number" varchar(50) NOT NULL,
	"date_of_birth" date,
	"nationality" varchar(100),
	"email" varchar(255),
	"tax_number" varchar(100),
	"tax_name" varchar(255),
	"company_name" varchar(255),
	"city" varchar(100),
	"country" varchar(100),
	"reference_addres_line" varchar(500),
	"is_active" boolean DEFAULT true NOT NULL,
	"deleted" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "tenant_reference_contact" ADD CONSTRAINT "tenant_reference_contact_tenant_id_tenant_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenant"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tenant" ADD CONSTRAINT "tenant_organization_id_organization_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organization"("id") ON DELETE restrict ON UPDATE no action;