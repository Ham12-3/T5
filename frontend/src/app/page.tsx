"use client";

import { useState } from "react";
import { Tabs } from "@/components/Tabs";
import { TextArea } from "@/components/TextArea";
import { OutputPanel } from "@/components/OutputPanel";
import { api } from "@/lib/api";

type TabId = "summarise" | "qa" | "rewrite";

// Summary State
type SummaryMode = "short" | "medium" | "bullets";
// Rewrite State
type RewriteStyle = "simple" | "formal" | "shorter";

export default function Home() {
  const [activeTab, setActiveTab] = useState<TabId>("summarise");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Summarise Tab State
  const [summaryText, setSummaryText] = useState("");
  const [summaryMode, setSummaryMode] = useState<SummaryMode>("medium");
  const [summaryOutput, setSummaryOutput] = useState("");

  // QA Tab State
  const [qaContext, setQaContext] = useState("");
  const [qaQuestion, setQaQuestion] = useState("");
  const [qaAnswer, setQaAnswer] = useState("");

  // Rewrite Tab State
  const [rewriteText, setRewriteText] = useState("");
  const [rewriteStyle, setRewriteStyle] = useState<RewriteStyle>("formal");
  const [rewriteOutput, setRewriteOutput] = useState("");

  const clearError = () => setError(null);

  const handleSummarise = async () => {
    clearError();
    if (!summaryText.trim()) {
      setError("Please enter some text to summarise.");
      return;
    }
    setLoading(true);
    try {
      const res = await api.summarise(summaryText, summaryMode);
      setSummaryOutput(res.summary);
    } catch (err: any) {
      setError(err.message || "Failed to summarise text.");
    } finally {
      setLoading(false);
    }
  };

  const handleQa = async () => {
    clearError();
    if (!qaContext.trim()) {
      setError("Please provide context for the Q&A.");
      return;
    }
    if (!qaQuestion.trim()) {
      setError("Please ask a question.");
      return;
    }
    setLoading(true);
    try {
      const res = await api.qa(qaContext, qaQuestion);
      setQaAnswer(res.answer);
    } catch (err: any) {
      setError(err.message || "Failed to get answer.");
    } finally {
      setLoading(false);
    }
  };

  const handleRewrite = async () => {
    clearError();
    if (!rewriteText.trim()) {
      setError("Please enter text to rewrite.");
      return;
    }
    setLoading(true);
    try {
      const res = await api.rewrite(rewriteText, rewriteStyle);
      setRewriteOutput(res.rewritten);
    } catch (err: any) {
      setError(err.message || "Failed to rewrite text.");
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    clearError();
    if (activeTab === "summarise") {
      setSummaryText("");
      setSummaryOutput("");
    } else if (activeTab === "qa") {
      setQaContext("");
      setQaQuestion("");
      setQaAnswer("");
    } else if (activeTab === "rewrite") {
      setRewriteText("");
      setRewriteOutput("");
    }
  };

  const tabs = [
    { id: "summarise", label: "Summarise" },
    { id: "qa", label: "Q&A" },
    { id: "rewrite", label: "Rewrite" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Tabs
          tabs={tabs}
          activeTab={activeTab}
          onTabChange={(id) => {
            setActiveTab(id as TabId);
            clearError();
          }}
        />
        <button
          onClick={handleClear}
          className="text-sm text-red-600 hover:text-red-800 font-medium px-3 py-1 rounded hover:bg-red-50 transition-colors"
        >
          Clear
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-md bg-red-50 text-red-700 text-sm border border-red-200">
          {error}
        </div>
      )}

      {/* Summarise Tab Content */}
      {activeTab === "summarise" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-4">
            <TextArea
              label="Input Text"
              placeholder="Paste your text here..."
              value={summaryText}
              onChange={(e) => setSummaryText(e.target.value)}
              className="min-h-[300px]"
            />
            <div className="flex gap-4">
              <select
                value={summaryMode}
                onChange={(e) => setSummaryMode(e.target.value as SummaryMode)}
                className="block w-full rounded-md border-gray-300 py-2 pl-3 pr-10 text-base focus:border-blue-500 focus:outline-none focus:ring-blue-500 sm:text-sm dark:bg-gray-800 dark:border-gray-700"
              >
                <option value="short">Short</option>
                <option value="medium">Medium</option>
                <option value="bullets">Bullets</option>
              </select>
              <button
                onClick={handleSummarise}
                disabled={loading}
                className="inline-flex items-center justify-center rounded-md border border-transparent bg-blue-600 px-6 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 w-full sm:w-auto"
              >
                {loading ? "Summarising..." : "Summarise"}
              </button>
            </div>
          </div>
          <div>
            <OutputPanel
              label="Summary"
              content={summaryOutput}
              className="h-full"
              placeholder="Your summary will appear here..."
            />
          </div>
        </div>
      )}

      {/* Q&A Tab Content */}
      {activeTab === "qa" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-4">
            <TextArea
              label="Context"
              placeholder="Paste the context text here..."
              value={qaContext}
              onChange={(e) => setQaContext(e.target.value)}
              className="min-h-[200px]"
            />
            <TextArea
              label="Question"
              placeholder="Ask a question about the context..."
              value={qaQuestion}
              onChange={(e) => setQaQuestion(e.target.value)}
              className="min-h-[80px]"
            />
            <button
              onClick={handleQa}
              disabled={loading}
              className="w-full inline-flex items-center justify-center rounded-md border border-transparent bg-blue-600 px-6 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Answering..." : "Answer"}
            </button>
          </div>
          <div>
            <OutputPanel
              label="Answer"
              content={qaAnswer}
              className="h-full"
              placeholder="The answer will appear here..."
            />
          </div>
        </div>
      )}

      {/* Rewrite Tab Content */}
      {activeTab === "rewrite" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-4">
            <TextArea
              label="Original Text"
              placeholder="Paste text to rewrite..."
              value={rewriteText}
              onChange={(e) => setRewriteText(e.target.value)}
              className="min-h-[300px]"
            />
            <div className="flex gap-4">
              <select
                value={rewriteStyle}
                onChange={(e) => setRewriteStyle(e.target.value as RewriteStyle)}
                className="block w-full rounded-md border-gray-300 py-2 pl-3 pr-10 text-base focus:border-blue-500 focus:outline-none focus:ring-blue-500 sm:text-sm dark:bg-gray-800 dark:border-gray-700"
              >
                <option value="simple">Simple</option>
                <option value="formal">Formal</option>
                <option value="shorter">Shorter</option>
              </select>
              <button
                onClick={handleRewrite}
                disabled={loading}
                className="inline-flex items-center justify-center rounded-md border border-transparent bg-blue-600 px-6 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 w-full sm:w-auto"
              >
                {loading ? "Rewriting..." : "Rewrite"}
              </button>
            </div>
          </div>
          <div>
            <OutputPanel
              label="Rewritten Text"
              content={rewriteOutput}
              className="h-full"
              placeholder="Rewritten text will appear here..."
            />
          </div>
        </div>
      )}
    </div>
  );
}
