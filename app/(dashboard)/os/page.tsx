"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Monitor } from "lucide-react";

export default function OSPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white dark:from-slate-900 dark:to-slate-800 p-8">
      <div className="max-w-4xl mx-auto">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3 mb-4">
              <Monitor className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
              <CardTitle className="text-3xl">Operating Systems</CardTitle>
            </div>
            <CardDescription>
              Study OS concepts, processes, memory management, and more
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-slate-600 dark:text-slate-400">
              This section is coming soon. Stay tuned for comprehensive OS content!
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

