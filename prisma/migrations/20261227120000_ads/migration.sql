-- CreateTable
CREATE TABLE "Ad" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "link" TEXT,
    "fileId" TEXT,
    "image" TEXT,
    "poster" TEXT,
    "places" TEXT[],
    "startsOn" DATE,
    "endsOn" DATE,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Ad_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Ad_fileId_key" ON "Ad"("fileId");

-- AddForeignKey
ALTER TABLE "Ad" ADD CONSTRAINT "Ad_fileId_fkey" FOREIGN KEY ("fileId") REFERENCES "SubmissionFile"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- An ad is either a video of ours or a picture.
ALTER TABLE "Ad" ADD CONSTRAINT "Ad_one_source" CHECK (num_nonnulls("fileId", "image") = 1);
