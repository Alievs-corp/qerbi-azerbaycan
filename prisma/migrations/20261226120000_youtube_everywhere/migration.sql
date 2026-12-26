-- AlterTable: videos from before stay on the home page and "Foto və video"
ALTER TABLE "Video" ADD COLUMN "pages" TEXT[] DEFAULT ARRAY['/', '/foto-video/']::TEXT[];

-- AlterTable
ALTER TABLE "Submission" ADD COLUMN "youtube" TEXT;
