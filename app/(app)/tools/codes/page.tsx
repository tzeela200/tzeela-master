import { ToolsTabs } from "@/components/tools/ToolsTabs";
import { CodesLibrary } from "@/components/tools/CodesLibrary";

export default function CodesPage() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-6 md:px-8 md:py-10">
      <h1 className="mb-4 text-[24px] md:text-[28px]">כלים</h1>
      <ToolsTabs active="/tools/codes" />
      <CodesLibrary />
    </main>
  );
}
