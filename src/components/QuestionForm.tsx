import React, { useEffect, useState } from "react";
import { X, Plus, Minus } from "lucide-react";
import { Question } from "../types";
import { api } from "../lib/api";

interface Props {
  question?: Question | null;
  onClose: () => void;
  onSave: () => void;
}

const QuestionForm: React.FC<Props> = ({ question, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    question: "",
    options: ["", "", "", ""],
    correct_answer: 0,
    explanation: "",
    category: "",
    difficulty: "easy" as "easy" | "medium" | "hard",
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (question) {
      setFormData({
        question: question.question,
        options: [...question.options],
        correct_answer: question.correct_answer,
        explanation: question.explanation || "",
        category: question.category,
        difficulty: question.difficulty,
      });
    }
  }, [question]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      // basic guard: correct index in range
      if (
        formData.correct_answer < 0 ||
        formData.correct_answer >= formData.options.filter(o => o.trim() !== "").length
      ) {
        alert("Please select a valid correct answer index.");
        setLoading(false);
        return;
      }

      const payload = {
        ...formData,
        options: formData.options.map(o => o.trim()).filter(o => o !== ""),
        explanation: formData.explanation.trim() || null,
      };

      if (question) {
        await api.put(`/questions/${question.id}`, payload);
      } else {
        await api.post("/questions", payload);
      }
      onSave();
    } catch (e) {
      console.error(e);
      alert("Failed to save question. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const addOption = () => {
    if (formData.options.length < 6) {
      setFormData((s) => ({ ...s, options: [...s.options, ""] }));
    }
  };

  const removeOption = (i: number) => {
    if (formData.options.length > 2) {
      const newOptions = formData.options.filter((_, idx) => idx !== i);
      setFormData((s) => ({
        ...s,
        options: newOptions,
        correct_answer: s.correct_answer >= newOptions.length ? 0 : s.correct_answer,
      }));
    }
  };

  const updateOption = (i: number, v: string) => {
    const newOptions = [...formData.options];
    newOptions[i] = v;
    setFormData({ ...formData, options: newOptions });
  };

  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
      role="dialog"
      aria-modal="true"
      aria-labelledby="question-form-title"
    >
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-gray-200">
          <h2 id="question-form-title" className="text-xl font-semibold text-gray-900">
            {question ? "Edit Question" : "Add New Question"}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            aria-label="Close"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Question */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Question
            </label>
            <textarea
              value={formData.question}
              onChange={(e) => setFormData({ ...formData, question: e.target.value })}
              required
              rows={3}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none"
              placeholder="Enter the question..."
            />
          </div>

          {/* Category & Difficulty */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Category
              </label>
              <input
                type="text"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                required
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none"
                placeholder="e.g., Science, History, Math"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Difficulty
              </label>
              <select
                value={formData.difficulty}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    difficulty: e.target.value as "easy" | "medium" | "hard",
                  })
                }
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none"
              >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>
          </div>

          {/* Options */}
          <div>
            <div className="flex justify-between items-center mb-3">
              <label className="block text-sm font-medium text-gray-700">
                Answer Options
              </label>
              <button
                type="button"
                onClick={addOption}
                disabled={formData.options.length >= 6}
                className="text-blue-600 hover:text-blue-700 disabled:text-gray-400 text-sm flex items-center space-x-1"
              >
                <Plus className="h-4 w-4" />
                <span>Add Option</span>
              </button>
            </div>

            <div className="space-y-3">
              {formData.options.map((option, index) => (
                <div key={index} className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="correct_answer"
                    checked={formData.correct_answer === index}
                    onChange={() =>
                      setFormData({ ...formData, correct_answer: index })
                    }
                    className="text-blue-600 focus:ring-blue-500"
                    aria-label={`Mark option ${String.fromCharCode(65 + index)} as correct`}
                  />
                  <input
                    type="text"
                    value={option}
                    onChange={(e) => updateOption(index, e.target.value)}
                    required={index < 2} // at least two options must be filled
                    className="flex-1 rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none"
                    placeholder={`Option ${String.fromCharCode(65 + index)}`}
                  />
                  {formData.options.length > 2 && (
                    <button
                      type="button"
                      onClick={() => removeOption(index)}
                      className="text-red-600 hover:text-red-700 p-1"
                      aria-label={`Remove option ${String.fromCharCode(65 + index)}`}
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Explanation */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Explanation (Optional)
            </label>
            <textarea
              value={formData.explanation}
              onChange={(e) =>
                setFormData({ ...formData, explanation: e.target.value })
              }
              rows={3}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none"
              placeholder="Explain why this is the correct answer..."
            />
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg font-medium transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50 flex items-center gap-2"
            >
              {loading && (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
              )}
              <span>{question ? "Update" : "Create"} Question</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default QuestionForm;
