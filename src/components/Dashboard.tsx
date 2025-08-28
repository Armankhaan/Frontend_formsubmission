// src/components/Dashboard.tsx
import React, { useEffect, useState } from "react";
import { ApiUser } from "../types";
import { api } from "../lib/api";
import { Target } from "lucide-react";

type View = "dashboard" | "quiz" | "admin";

interface Props {
  user: ApiUser;
  setCurrentView: (v: View) => void;
}

type QuizTitleRow = {
  id: string;
  email: string;
  score: number;
  title: string;
  created_at: string;  // ISO string
  updated_at: string;  // ISO string
};

const Dashboard: React.FC<Props> = ({ user, setCurrentView }) => {
  const [count, setCount] = useState<number>(0);
  const [rows, setRows] = useState<QuizTitleRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        // Response example:
        // { data: [ {id,email,score,title,created_at,updated_at} ], count: 1 }
        const { data } = await api.get("/quiz-titles");
        setCount(data?.count ?? 0);
        setRows(Array.isArray(data?.data) ? data.data : []);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    })();
  }, [user?.id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    );
  }

  return (
    <div className="px-4 sm:px-0">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          Welcome back, {user?.email?.split("@")[0] || user?.name || "User"}!
        </h1>
        <p className="mt-2 text-gray-600">Public quiz submissions overview</p>
      </div>

      {/* Stats: Total Quizzes */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100 hover:shadow-lg transition-shadow">
          <div className="flex items-center">
            <Target className="h-8 w-8 text-blue-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Quizzes</p>
              <p className="text-2xl font-bold text-gray-900">{count}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Quizzes (from quiz_titles) */}
      <div className="grid grid-cols-1 gap-8">
        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Recent Quizzes
          </h3>

          {rows.length ? (
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="text-left text-gray-500 border-b">
                    <th className="py-2 pr-4">Email</th>
                    <th className="py-2 pr-4">Score</th>
                    <th className="py-2 pr-4">Title</th>
                    <th className="py-2 pr-4">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row.id} className="border-b last:border-b-0">
                      <td className="py-2 pr-4 text-gray-900">{row.email}</td>
                      <td className="py-2 pr-4 font-semibold text-gray-900">
                        {row.score}
                      </td>
                      <td className="py-2 pr-4 text-gray-800">{row.title}</td>
                      <td className="py-2 pr-4 text-gray-600">
                        {row.created_at
                          ? new Date(row.created_at).toLocaleString()
                          : "-"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">No quiz entries yet</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
