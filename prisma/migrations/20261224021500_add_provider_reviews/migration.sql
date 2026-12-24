-- CreateTable
CREATE TABLE "provider_reviews" (
    "id" TEXT NOT NULL,
    "npi" VARCHAR(10) NOT NULL,
    "reviewer_name" TEXT NOT NULL,
    "rating" SMALLINT NOT NULL,
    "comment" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "provider_reviews_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "provider_reviews_rating_check" CHECK ("rating" >= 1 AND "rating" <= 5)
);

-- CreateIndex
CREATE INDEX "provider_reviews_npi_idx" ON "provider_reviews"("npi");
