-- AlterTable
ALTER TABLE "Company" ADD COLUMN     "searchHistoryId" TEXT;

-- AddForeignKey
ALTER TABLE "Company" ADD CONSTRAINT "Company_searchHistoryId_fkey" FOREIGN KEY ("searchHistoryId") REFERENCES "SearchHistory"("id") ON DELETE SET NULL ON UPDATE CASCADE;
