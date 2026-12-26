-- AlterTable
ALTER TABLE "Article" ADD COLUMN "videos" TEXT[] DEFAULT ARRAY[]::TEXT[];

-- AlterTable
ALTER TABLE "Person" ADD COLUMN "videos" TEXT[] DEFAULT ARRAY[]::TEXT[];

-- AlterTable
ALTER TABLE "Region" ADD COLUMN "videos" TEXT[] DEFAULT ARRAY[]::TEXT[];

-- AlterTable
ALTER TABLE "Settlement" ADD COLUMN "videos" TEXT[] DEFAULT ARRAY[]::TEXT[];
