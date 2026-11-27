import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { FileQuestion, ArrowLeft } from "lucide-react";

export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-slate-50">
      <Card className="max-w-md w-full border-slate-200 text-center shadow-xs">
        <CardContent className="p-8 space-y-4">
          <div className="w-14 h-14 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
            <FileQuestion className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h2 className="text-2xl font-bold text-slate-900">404 - Page Not Found</h2>
            <p className="text-sm text-slate-500">
              The page you are looking for might have been moved or does not exist.
            </p>
          </div>
          <Button asChild className="bg-indigo-600 hover:bg-indigo-700 text-white mt-2">
            <Link href="/login">
              <ArrowLeft className="w-4 h-4 mr-1.5" /> Return to Login
            </Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
