"use client";

import { useEffect, useState } from "react";
import LeetCodeDashboard from "@/components/LeetCodeDashboard";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

const CACHE_VERSION = "v1";

function getCachedData() {
  try {
    const cached = localStorage.getItem(`dashboard-cache-${CACHE_VERSION}`);
    if (cached) {
      const parsed = JSON.parse(cached);
      if (parsed && Array.isArray(parsed.questions) && Array.isArray(parsed.companies)) {
        return { questions: parsed.questions, companies: parsed.companies };
      }
    }
  } catch {}
  return null;
}

export default function DashboardClient() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [questions, setQuestions] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/signin");
      return;
    }

    if (status !== "authenticated") return;

    fetch(`/api/questions?v=${CACHE_VERSION}&t=${Date.now()}`)
      .then((res) => {
        if (!res.ok) {
          throw new Error(`HTTP error! status: ${res.status}`);
        }
        return res.json();
      })
      .then((data) => {
        if (data.questions && Array.isArray(data.questions)) {
          setQuestions(data.questions);
          setCompanies(data.companies || []);
          setLoading(false);
          try {
            localStorage.setItem(
              `dashboard-cache-${CACHE_VERSION}`,
              JSON.stringify({ questions: data.questions, companies: data.companies || [] })
            );
          } catch (e) {
            console.error("Failed to cache data:", e);
          }
        } else {
          console.error("Invalid data format:", data);
          setLoading(false);
        }
      })
      .catch((error) => {
        console.error("Error loading questions:", error);
        const cached = getCachedData();
        if (cached && cached.questions.length > 0) {
          setQuestions(cached.questions);
          setCompanies(cached.companies);
        }
        setLoading(false);
      });
  }, [status, router]);

  return (
    <div className="container mx-auto py-8">
      <LeetCodeDashboard questions={questions} companies={companies} loading={loading || status !== "authenticated"} />
    </div>
  );
}

