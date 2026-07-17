-- AlterTable
ALTER TABLE "Company" ADD COLUMN     "githubUrl" TEXT,
ADD COLUMN     "linkedinUrl" TEXT;

-- AlterTable
ALTER TABLE "Person" ADD COLUMN     "githubUrl" TEXT,
ADD COLUMN     "linkedinUrl" TEXT,
ADD COLUMN     "role" TEXT,
ALTER COLUMN "lastName" DROP NOT NULL;
