-- How many times an article was opened, and photos shown under its text.
ALTER TABLE "Article" ADD COLUMN "images" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN "views" INTEGER NOT NULL DEFAULT 0;
