ALTER TABLE "products" DROP CONSTRAINT "products_category_product_categories_id_fk";
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "products" ADD CONSTRAINT "products_category_product_categories_id_fk" FOREIGN KEY ("category") REFERENCES "public"."product_categories"("id") ON DELETE set null ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
