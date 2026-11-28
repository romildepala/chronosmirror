import { Card, CardContent } from "@/components/ui/card";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gray-50">
      <Card className="w-full max-w-md mx-4">
        <CardContent className="pt-6 text-center">
          <h1 className="text-2xl font-semibold mb-4" style={{ fontFamily: "var(--font-serif)" }}>
            This page doesn't exist
          </h1>
          <a href="/" className="text-blue-600 hover:text-blue-800 underline">
            Back to Chronos Mirror
          </a>
        </CardContent>
      </Card>
    </div>
  );
}
