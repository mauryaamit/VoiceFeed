import Link from "next/link";
import { AlertCircle } from "lucide-react";

export function SupabaseNotConfigured() {
  return (
    <div className="min-h-screen bg-[#F7F9F8] flex items-center justify-center p-4">
      <div className="bg-white border border-[#E7ECE9] rounded-lg p-6 max-w-lg w-full">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-[#B45309] shrink-0 mt-0.5" />
          <div>
            <h1 className="text-base font-semibold text-[#142235]">
              Supabase environment not configured
            </h1>
            <p className="text-sm text-[#4A5968] mt-1 leading-relaxed">
              Add <code className="text-xs bg-[#EEF3F0] px-1.5 py-0.5 rounded">NEXT_PUBLIC_SUPABASE_URL</code>{" "}
              and{" "}
              <code className="text-xs bg-[#EEF3F0] px-1.5 py-0.5 rounded">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>{" "}
              to <code className="text-xs bg-[#EEF3F0] px-1.5 py-0.5 rounded">.env.local</code>, run the SQL migration in{" "}
              <code className="text-xs bg-[#EEF3F0] px-1.5 py-0.5 rounded">supabase/migrations/001_initial_schema.sql</code>, and restart the server.
            </p>
            <div className="mt-4">
              <Link
                href="/"
                className="inline-flex items-center px-3 py-2 text-xs font-medium rounded-md bg-[#142235] text-white hover:bg-[#1E324D]"
              >
                Back to home
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
