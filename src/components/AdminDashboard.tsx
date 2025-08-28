import React, { useEffect, useState } from "react";
import { Plus, Edit2, Trash2, Users, BarChart3, BookOpen } from "lucide-react";
import { api } from "../lib/api";
import { Question, UserScore } from "../types";
import QuestionForm from "./QuestionForm";
import UserScoresList from "./UserScoresList";

const AdminDashboard: React.FC = () => {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [userScores, setUserScores] = useState<UserScore[]>([]);
  const [activeTab, setActiveTab] = useState<"questions" | "users" | "analytics">("questions");
  const [showQuestionForm, setShowQuestionForm] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchQuestions();
    fetchUserScores();
  }, []);

  const fetchQuestions = async () => {
    try {
      const { data } = await api.get<Question[]>("/questions", { params: { order: "desc" } });
      setQuestions(data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const fetchUserScores = async () => {
    try {
      const { data } = await api.get<UserScore[]>("/admin/user-scores");
      setUserScores(data || []);
    } catch (e) {
      console.error(e);
    }
  };

  const deleteQuestion = async (id: string) => {
    if (!confirm("Delete this question?")) return;
    try {
      await api.delete(`/questions/${id}`);
      fetchQuestions();
    } catch (e) {
      console.error(e);
    }
  };

  const getDifficultyColor = (d: string) =>
    d === "easy" ? "bg-green-100 text-green-700"
    : d === "medium" ? "bg-yellow-100 text-yellow-700"
    : d === "hard" ? "bg-red-100 text-red-700"
    : "bg-gray-100 text-gray-700";

  if (loading) {
    return <div className="flex items-center justify-center py-12">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
    </div>;
  }

  return (
    <div className="px-4 sm:px-0">
      {/* header + tabs are same as your code */}
      {/* ... (keep your JSX) ... */}
      {/* swap only the data calls and handlers above */}
      {/* render list just like before */}
      {/* Questions Tab */}
      {activeTab === "questions" && (
        <div>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold text-gray-900">Question Management</h2>
            <button
              onClick={() => setShowQuestionForm(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center space-x-2"
            >
              <Plus className="h-5 w-5" />
              <span>Add Question</span>
            </button>
          </div>

          <div className="grid gap-6">
            {questions.map((q) => (
              <div key={q.id} className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">{q.question}</h3>
                    <div className="flex items-center space-x-3 mb-3">
                      <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded text-sm">{q.category}</span>
                      <span className={`px-2 py-1 rounded text-sm ${getDifficultyColor(q.difficulty)}`}>{q.difficulty}</span>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => { setEditingQuestion(q); setShowQuestionForm(true); }}
                      className="text-blue-600 hover:text-blue-700 p-2 rounded-lg hover:bg-blue-50 transition-colors"
                    >
                      <Edit2 className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => deleteQuestion(q.id)}
                      className="text-red-600 hover:text-red-700 p-2 rounded-lg hover:bg-red-50 transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  {q.options.map((option, idx) => (
                    <div
                      key={idx}
                      className={`p-3 rounded-lg ${
                        idx === q.correct_answer ? "bg-green-50 border border-green-200" : "bg-gray-50 border border-gray-200"
                      }`}
                    >
                      <span className="font-medium text-gray-700">
                        {String.fromCharCode(65 + idx)}. {option}
                      </span>
                      {idx === q.correct_answer && <span className="ml-2 text-green-600 text-sm">(Correct)</span>}
                    </div>
                  ))}
                </div>

                {q.explanation && (
                  <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-sm text-blue-800"><strong>Explanation:</strong> {q.explanation}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "users" && <UserScoresList userScores={userScores} />}

      {activeTab === "analytics" && (
        <div className="bg-white rounded-xl shadow-lg p-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Quiz Analytics</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600">{questions.length}</div>
              <div className="text-gray-600">Total Questions</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600">{userScores.length}</div>
              <div className="text-gray-600">Active Users</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600">
                {userScores.reduce((sum, u) => sum + u.total_quizzes, 0)}
              </div>
              <div className="text-gray-600">Total Quiz Sessions</div>
            </div>
          </div>
        </div>
      )}

      {showQuestionForm && (
        <QuestionForm
          question={editingQuestion}
          onClose={() => { setShowQuestionForm(false); setEditingQuestion(null); }}
          onSave={() => { fetchQuestions(); setShowQuestionForm(false); setEditingQuestion(null); }}
        />
      )}
    </div>
  );
};
export default AdminDashboard;
