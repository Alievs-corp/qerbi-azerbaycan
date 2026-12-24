-- AlterTable
ALTER TABLE "Video" ADD COLUMN "fileId" TEXT,
ADD COLUMN "poster" TEXT,
ALTER COLUMN "youtubeId" DROP NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "Video_fileId_key" ON "Video"("fileId");

-- AddForeignKey
ALTER TABLE "Video" ADD CONSTRAINT "Video_fileId_fkey" FOREIGN KEY ("fileId") REFERENCES "SubmissionFile"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- A video is either on YouTube or a file of ours.
ALTER TABLE "Video" ADD CONSTRAINT "Video_one_source" CHECK (num_nonnulls("youtubeId", "fileId") = 1);
