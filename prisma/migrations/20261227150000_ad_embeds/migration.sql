-- AlterTable
ALTER TABLE "Ad" ADD COLUMN "embed" TEXT;

-- An ad is a video of ours, a picture, or a video on a social network.
ALTER TABLE "Ad" DROP CONSTRAINT "Ad_one_source";
ALTER TABLE "Ad" ADD CONSTRAINT "Ad_one_source" CHECK (num_nonnulls("fileId", "image", "embed") = 1);
