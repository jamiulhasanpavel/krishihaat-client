import Link from "next/link";
import { Sprout } from "lucide-react";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#f7f9f4] px-4">
      <div className="max-w-xl text-center">
        <span className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-[#edf4e9] text-[#2f7d4f]">
          <Sprout size={38} />
        </span>
        <p className="eyebrow mt-7">404 · Page not found</p>
        <h1 className="mt-3 text-4xl font-black text-[#174f38]">This harvest field is empty</h1>
        <p className="mt-4 leading-7 text-[#68766d]">
          The page you requested does not exist or may have moved.
        </p>
        <Link href="/" className="btn-primary mt-7">Back to home</Link>
      </div>
    </main>
  );
}
