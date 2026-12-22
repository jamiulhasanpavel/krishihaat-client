export default function Loading() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#f7f9f4]">
      <div role="status" className="text-center">
        <span className="mx-auto block h-11 w-11 animate-spin rounded-full border-4 border-[#dce7dc] border-t-[#2f7d4f]" />
        <p className="mt-4 text-sm font-bold text-[#174f38]">Loading KrishiHaat...</p>
      </div>
    </main>
  );
}
