-- AlterTable
ALTER TABLE "content_items" ADD COLUMN "featured_image_file_id" TEXT;

-- CreateIndex
CREATE INDEX "content_items_published_at_idx" ON "content_items"("published_at");
