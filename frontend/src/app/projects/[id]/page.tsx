"use client";

import { useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import ArchitectureReport from "@/components/ArchitectureReport";

// ----------------------------------
// TypeScript Types
// ----------------------------------

type Project = {
  id: number;
  project_name: string;
  industry: string;
  description: string;
  expected_users: number;
  cloud_provider: string;
  budget: number;
  created_at: string;
};

type TechnologyRecommendation = {
  technology: string;
  justification: string;
};

type SolutionArchitecture = {
  architecture_overview: string;
  frontend: TechnologyRecommendation;
  backend: TechnologyRecommendation;
  database: TechnologyRecommendation;
  cloud_infrastructure: TechnologyRecommendation[];
  security_recommendations: string[];
  scalability_strategy: string[];
  architecture_decisions: {
    decision: string;
    justification: string;
    trade_offs: string[];
  }[];
  assumptions: string[];
};

type RequirementsAnalysis = {
  functional_requirements: string[];
  non_functional_requirements: string[];
  missing_information: string[];
  clarification_questions: string[];
  architecture_considerations: string[];
  critical_missing_information: string[];
  optional_missing_information: string[];
};

type ArchitectureReview = {
  review_status: string;
  requirements_coverage: string;
  technical_consistency: string;
  security_assessment: string;
  scalability_assessment: string;
  availability_assessment: string;
  cost_assessment: string;
  issues: {
    category: string;
    severity: string;
    description: string;
    recommendation: string;
  }[];
  recommended_improvements: string[];
};

type ArchitectureResult = {
  project_id: number;
  project_name: string;
  generation_id: number;
  generation_version: number;
  validation_status: string;
  validation_message: string;
  requirements_analysis: RequirementsAnalysis;
  solution_architecture: SolutionArchitecture | null;
  architecture_review: ArchitectureReview | null;
  deterministic_issues: ArchitectureReview["issues"];
  revision_count: number;
  revision_limit_reached: boolean;
  final_review_status: string | null;
};

type GenerationSummary = {
  generation_id: number;
  version: number;
  validation_status: string;
  final_review_status: string | null;
  revision_count: number;
  created_at: string;
};

type GenerationHistoryResponse = {
  project_id: number;
  project_name: string;
  total_generations: number;
  generations: GenerationSummary[];
};

type SavedArchitecture = {
  generation_id: number;
  project_id: number;
  version: number;
  validation_status: string;
  final_review_status: string | null;
  revision_count: number;
  created_at: string;
  requirements_analysis: RequirementsAnalysis;
  solution_architecture: SolutionArchitecture | null;
  architecture_review: ArchitectureReview | null;
  deterministic_issues: ArchitectureReview["issues"];
};

// ----------------------------------
// Project Details Component
// ----------------------------------

export default function ProjectDetailsPage() {
  const params = useParams();
  const projectId = params.id as string;

  // Project state
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Architecture generation state
  // User-provided Gemini API key.
// Kept in component memory, never browser storage.
  const [generating, setGenerating] = useState(false);
  const [geminiApiKey, setGeminiApiKey] = useState("");
  const [showApiKey, setShowApiKey] = useState(false);
  const [generationSeconds, setGenerationSeconds] = useState(0);
  const generationInProgressRef = useRef(false);
  const [architectureResult, setArchitectureResult] =
    useState<ArchitectureResult | null>(null);
  const [generationError, setGenerationError] = useState("");

  // Clarification state
  const [clarificationAnswers, setClarificationAnswers] =
    useState<Record<string, string>>({});

  const [savingClarifications, setSavingClarifications] =
    useState(false);

  const [clarificationMessage, setClarificationMessage] =
    useState("");

  const [clarificationsSaved, setClarificationsSaved] =
    useState(false);

  // Generation history state
  const [generations, setGenerations] =
    useState<GenerationSummary[]>([]);

  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState("");
  const [historyLoaded, setHistoryLoaded] = useState(false);

  // Selected architecture version state
  const [selectedArchitecture, setSelectedArchitecture] =
    useState<SavedArchitecture | null>(null);

  const [versionLoading, setVersionLoading] = useState(false);
  const [versionError, setVersionError] = useState("");

  useEffect(() => {
  if (!generating) return;

  const timer = setInterval(() => {
    setGenerationSeconds((seconds) => seconds + 1);
  }, 1000);

  return () => clearInterval(timer);
}, [generating]);


  // ----------------------------------
  // Fetch Project Details
  // ----------------------------------

  useEffect(() => {
    let cancelled = false;

    async function fetchProject() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(
          `http://localhost:8000/requirements/${projectId}`,
          {
            credentials: "include",
          }
        );

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        const data: Project = await response.json();

        if (!cancelled) {
          setProject(data);
        }
      } catch (err) {
        console.error("Failed to load project:", err);

        if (!cancelled) {
          setError("Unable to load project details.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchProject();

    return () => {
      cancelled = true;
    };
  }, [projectId]);

  // ----------------------------------
  // Generate Architecture
  // ----------------------------------

  async function handleGenerateArchitecture() {
  if (
    generationInProgressRef.current ||
    generating ||
    savingClarifications
  ) {
    return;
  }

  if (!geminiApiKey.trim()) {
  setGenerationError(
    "Please enter your Google Gemini API key before generating an architecture."
  );
  return;
  }
  generationInProgressRef.current = true;
  setGenerationSeconds(0);
  setGenerating(true);
  setGenerationError("");

  // Preserve the previous architecture while reanalysis runs.
  // Do not clear architectureResult here.

  try {
    const response = await fetch(
      `http://localhost:8000/ai/analyze/${projectId}`,
      {
        credentials: "include",
        method: "POST",
        headers: {
      "X-Gemini-API-Key": geminiApiKey.trim(),
      },
    cache: "no-store",
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data: ArchitectureResult = await response.json();

    // Update the displayed architecture only after success.
    setArchitectureResult(data);

    // Reset clarification state after successful generation.
    setClarificationAnswers({});
    setClarificationMessage("");
    setClarificationsSaved(false);

    // History may now contain a new generation.
    setHistoryLoaded(false);
  } catch (err) {
    console.error("Architecture generation failed:", err);

    setGenerationError(
  architectureResult
    ? "Reanalysis failed. Your previous architecture is still available. Please try again."
    : "Unable to generate architecture. Please check your connection and try again."
);
  } finally {
    generationInProgressRef.current = false;
    setGenerating(false);
  }
}

  // ----------------------------------
  // Save Human Clarifications
  // ----------------------------------

  async function handleSubmitClarifications() {
    if (
      !architectureResult ||
      savingClarifications ||
      clarificationsSaved
    ) {
      return;
    }

    const questions =
      architectureResult.requirements_analysis.clarification_questions;

    const answers = questions
      .map((question) => ({
        question,
        answer: (clarificationAnswers[question] || "").trim(),
      }))
      .filter((item) => item.answer.length >= 2);

    if (answers.length === 0) {
      setClarificationMessage(
        "Please answer at least one clarification question."
      );
      return;
    }

    setSavingClarifications(true);
    setClarificationMessage("");

    try {
      const response = await fetch(
        `http://localhost:8000/ai/clarify/${projectId}`,
        {
          credentials: "include",
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ answers }),
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      setClarificationsSaved(true);

      setClarificationMessage(
        "Clarifications saved successfully. You can now reanalyse the project."
      );
    } catch (err) {
      console.error("Clarification submission failed:", err);

      setClarificationMessage(
        "Unable to save clarification answers. Please try again."
      );
    } finally {
      setSavingClarifications(false);
    }
  }

  // ----------------------------------
  // Fetch Generation History
  // ----------------------------------

  async function fetchGenerationHistory() {
    setHistoryLoading(true);
    setHistoryError("");

    try {
      const response = await fetch(
        `http://localhost:8000/ai/generations/${projectId}`,
        {
          credentials: "include",
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data: GenerationHistoryResponse =
        await response.json();

      setGenerations(data.generations);
      setHistoryLoaded(true);
    } catch (err) {
      console.error("Failed to load generation history:", err);

      setHistoryError(
        "Unable to load architecture history."
      );
    } finally {
      setHistoryLoading(false);
    }
  }

  // ----------------------------------
  // Fetch Specific Architecture Version
  // ----------------------------------

  async function fetchArchitectureVersion(version: number) {
    if (versionLoading) return;

    setVersionLoading(true);
    setVersionError("");
    setSelectedArchitecture(null);

    try {
      const response = await fetch(
        `http://localhost:8000/ai/generations/${projectId}/${version}`,
        {
          
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data: SavedArchitecture = await response.json();

      setSelectedArchitecture(data);
    } catch (err) {
      console.error("Failed to load architecture version:", err);

      setVersionError(
        "Unable to load the selected architecture version."
      );
    } finally {
      setVersionLoading(false);
    }
  }

  // ----------------------------------
  // Render Page
  // ----------------------------------

  return (
    <main className="min-h-screen bg-slate-950 text-white">

      {/* Navigation */}
      <header className="border-b border-slate-800">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-5">
          <Link
            href="/"
            className="text-2xl font-bold text-cyan-400"
          >
            ArchMind AI
          </Link>

          <Link
            href="/"
            className="text-sm text-slate-300 hover:text-white"
          >
            Back to Dashboard
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-4xl px-6 py-12">

        {/* Loading */}
        {loading && (
          <p role="status" className="text-slate-400">
            Loading project details...
          </p>
        )}

        {/* Error */}
        {error && (
          <p role="alert" className="text-red-400">
            {error}
          </p>
        )}

        {!loading && !error && project && (
          <>

            {/* Project Header */}
            <div className="mb-10">
              <h1 className="text-3xl font-bold">
                {project.project_name}
              </h1>

              <p className="mt-3 text-slate-400">
                Project ID: {project.id}
              </p>
            </div>

            {/* Project Requirements */}
            <section className="rounded-xl border border-slate-800 bg-slate-900 p-8">
              <h2 className="mb-6 text-xl font-semibold">
                Project Requirements
              </h2>

              <div className="space-y-5">

                <div>
                  <p className="text-sm text-slate-400">
                    Industry
                  </p>
                  <p className="mt-1">{project.industry}</p>
                </div>

                <div>
                  <p className="text-sm text-slate-400">
                    Description
                  </p>
                  <p className="mt-1 whitespace-pre-wrap">
                    {project.description}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-slate-400">
                    Expected Users
                  </p>
                  <p className="mt-1">
                    {project.expected_users.toLocaleString()}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-slate-400">
                    Cloud Provider
                  </p>
                  <p className="mt-1">
                    {project.cloud_provider}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-slate-400">
                    Estimated Budget
                  </p>
                  <p className="mt-1">
                    £{project.budget.toLocaleString("en-GB")}
                  </p>
                </div>

              </div>
            </section>

            {/* AI Architecture Generation */}
            <section className="mt-8 rounded-xl border border-cyan-900 bg-slate-900 p-8">

              <h2 className="text-xl font-semibold">
                AI Architecture Generation
              </h2>

              <p className="mt-3 text-slate-400">
                Analyse your requirements and generate a software
                architecture using LangGraph and Google Gemini.
              </p>

              {/* User-provided Gemini API key */}
<div className="mt-6 rounded-lg border border-slate-700 bg-slate-950 p-5">
  <label
    htmlFor="gemini-api-key"
    className="block text-sm font-semibold text-cyan-300"
  >
    Your Google Gemini API Key
  </label>

  <p className="mt-2 text-sm text-slate-400">
    Enter your own Gemini API key to generate an architecture.
    Your key is held temporarily in this browser tab and is
    not saved with your project.
  </p>

  <div className="mt-4 flex flex-col gap-3 sm:flex-row">
    <input
      id="gemini-api-key"
      type={showApiKey ? "text" : "password"}
      value={geminiApiKey}
      onChange={(event) => setGeminiApiKey(event.target.value)}
      placeholder="Enter your Gemini API key"
      autoComplete="off"
      spellCheck={false}
      disabled={generating}
      className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
    />

    <button
      type="button"
      onClick={() => setShowApiKey((previous) => !previous)}
      disabled={generating}
      aria-label={showApiKey ? "Hide API key" : "Show API key"}
      className="rounded-lg border border-slate-600 px-4 py-3 text-sm font-medium text-slate-200 hover:bg-slate-800 disabled:opacity-50"
    >
      {showApiKey ? "Hide Key" : "Show Key"}
    </button>
  </div>

  <p className="mt-3 text-xs text-amber-300">
    Use your own API key. Never share it publicly or include it
    in screenshots.
  </p>
</div>

              <button
                type="button"
                onClick={handleGenerateArchitecture}
                disabled={generating ||savingClarifications ||!geminiApiKey.trim()
                }
                className="mt-6 rounded-lg bg-cyan-500 px-6 py-3 font-semibold text-slate-950 hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {generating
                  ? "Generating Architecture..."
                  : "Generate Architecture"}
              </button>
              
              {/* AI Generation Loading Indicator */}
{generating && (
  <div
    role="status"
    aria-live="polite"
    className="mt-5 rounded-xl border border-cyan-800 bg-cyan-950/40 p-6"
  >
    <div className="flex items-center gap-4">
      <div
        aria-hidden="true"
        className="h-6 w-6 animate-spin rounded-full border-2 border-slate-700 border-t-cyan-400"
      />

      <div>
        <h3 className="font-semibold text-cyan-300">
          ArchMind AI is analysing your project
        </h3>

        <p className="mt-2 text-sm text-slate-300">
          Processing requirements, evaluating architecture options,
          and preparing recommendations. This may take some time.
        </p>
      </div>
    </div>

    <p className="mt-3 text-sm font-medium text-cyan-300">
  Processing time: {generationSeconds}s
</p>

{generationSeconds >= 60 && (
  <p className="mt-3 text-sm text-amber-300">
    This request is taking longer than expected.
    ArchMind AI is still waiting for the backend response.
    Please avoid submitting another request.
  </p>
)}

    <p className="mt-4 text-xs text-slate-400">
      Please keep this page open while generation completes.
    </p>
  </div>
)}

             {/* Architecture Generation Error and Recovery */}
{generationError && (
  <div
    role="alert"
    className="mt-5 rounded-xl border border-red-900 bg-red-950/40 p-5"
  >
    <h3 className="font-semibold text-red-300">
      Architecture Generation Issue
    </h3>

    <p className="mt-2 text-sm text-slate-300">
      {generationError}
    </p>

    <p className="mt-3 text-sm text-slate-400">
      The backend may have completed the architecture generation
      even if the connection was interrupted.
      Check the saved generation history before trying again.
    </p>

    <button
      type="button"
      onClick={() => void fetchGenerationHistory()}
      disabled={historyLoading || generating}
      className="mt-4 rounded-lg bg-cyan-600 px-4 py-2 text-sm font-semibold text-white hover:bg-cyan-500 disabled:cursor-not-allowed disabled:opacity-50"
    >
      {historyLoading
        ? "Checking History..."
        : "Check Generation History"}
    </button>

    {historyError && (
      <p className="mt-3 text-sm text-red-300">
        {historyError}
      </p>
    )}
  </div>
)}

              {/* Generation Result */}
              {architectureResult && (
                <div className="mt-8 space-y-6">

                  <div className="rounded-lg border border-slate-700 bg-slate-950 p-5">
                    <h3 className="text-lg font-semibold text-cyan-400">
                      Generation Result
                    </h3>

                    <p className="mt-2">
                      Version: {architectureResult.generation_version}
                    </p>

                    <p className="mt-2">
                      Requirements Status:{" "}
                      {architectureResult.validation_status}
                    </p>

                    <p className="mt-2">
                      Review Status:{" "}
                      {architectureResult.final_review_status ??
                        "Not reviewed"}
                    </p>

                    <p className="mt-2">
                      Revisions: {architectureResult.revision_count}
                    </p>
                  </div>

                  {/* Clarification Questions */}
                  {architectureResult.validation_status ===
                    "needs_clarification" && (
                    <div className="rounded-lg border border-amber-700 bg-amber-950 p-5">

                      <h3 className="font-semibold text-amber-300">
                        Additional Information Required
                      </h3>

                      <p className="mt-2 text-sm text-amber-100">
                        Please answer the questions below before
                        generating the architecture.
                      </p>

                      <div className="mt-5 space-y-5">
                        {architectureResult.requirements_analysis.clarification_questions.map(
                          (question, index) => (
                            <div key={index}>
                              <label
                                htmlFor={`clarification-${index}`}
                                className="mb-2 block text-sm font-medium"
                              >
                                {question}
                              </label>

                              <textarea
                                id={`clarification-${index}`}
                                rows={3}
                                value={
                                  clarificationAnswers[question] || ""
                                }
                                onChange={(event) =>
                                  setClarificationAnswers((previous) => ({
                                    ...previous,
                                    [question]: event.target.value,
                                  }))
                                }
                                disabled={clarificationsSaved}
                                placeholder="Enter your answer..."
                                className="w-full rounded-lg border border-amber-800 bg-slate-950 p-3 text-white disabled:opacity-60"
                              />
                            </div>
                          )
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={handleSubmitClarifications}
                        disabled={
                          savingClarifications ||
                          clarificationsSaved ||
                          generating
                        }
                        className="mt-6 rounded-lg bg-amber-400 px-5 py-3 font-semibold text-slate-950 hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {savingClarifications
                          ? "Saving Answers..."
                          : clarificationsSaved
                            ? "Answers Saved"
                            : "Save Clarification Answers"}
                      </button>

                      {clarificationMessage && (
                        <p
                          role="status"
                          className="mt-4 text-sm text-amber-200"
                        >
                          {clarificationMessage}
                        </p>
                      )}

                      {clarificationsSaved && (
                        <button
                          type="button"
                          onClick={handleGenerateArchitecture}
                          disabled={generating}
                          className="mt-4 rounded-lg bg-cyan-500 px-5 py-3 font-semibold text-slate-950 hover:bg-cyan-400 disabled:opacity-50"
                        >
                          {generating
                            ? "Reanalysing..."
                            : "Reanalyse Project"}
                        </button>
                      )}

                    </div>
                  )}

                  {/* Generated Architecture */}
                  {/* Generated Architecture Report */}
                    {architectureResult.solution_architecture && (
                    <ArchitectureReport
                      architecture={architectureResult.solution_architecture}
                      review={architectureResult.architecture_review}
                      deterministicIssues={architectureResult.deterministic_issues}
                    />
            )}

                  </div>
                    )}

            </section>

            {/* Architecture History */}
            <section className="mt-8 rounded-xl border border-slate-800 bg-slate-900 p-8">

              <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 className="text-xl font-semibold">
                  Architecture History
                </h2>

                <button
                  type="button"
                  onClick={fetchGenerationHistory}
                  disabled={historyLoading}
                  className="rounded-lg bg-slate-700 px-4 py-2 text-sm font-semibold hover:bg-slate-600 disabled:opacity-50"
                >
                  {historyLoading
                    ? "Loading..."
                    : "Load History"}
                </button>
              </div>

              {historyError && (
                <p role="alert" className="mt-4 text-red-400">
                  {historyError}
                </p>
              )}

              {historyLoaded &&
                !historyLoading &&
                generations.length === 0 &&
                !historyError && (
                  <p className="mt-5 text-sm text-slate-400">
                    No architecture generations found.
                  </p>
                )}

              {!historyLoaded && !historyLoading && (
                <p className="mt-5 text-sm text-slate-400">
                  Click Load History to view saved generations.
                </p>
              )}

              {generations.length > 0 && (
                <div className="mt-6 space-y-4">

                  {generations.map((generation) => (
                    <div
                      key={generation.generation_id}
                      className="rounded-lg border border-slate-700 bg-slate-950 p-5"
                    >
                      <h3 className="font-semibold text-cyan-400">
                        Version {generation.version}
                      </h3>

                      <p className="mt-2 text-sm">
                        Requirements: {generation.validation_status}
                      </p>

                      <p className="mt-1 text-sm">
                        Review:{" "}
                        {generation.final_review_status ??
                          "Not reviewed"}
                      </p>

                      <p className="mt-1 text-sm">
                        Revisions: {generation.revision_count}
                      </p>

                      <p className="mt-2 text-xs text-slate-500">
                        Created:{" "}
                        {new Date(
                          generation.created_at
                        ).toLocaleString("en-GB")}
                      </p>

                      <button
                        type="button"
                        onClick={() =>
                          fetchArchitectureVersion(generation.version)
                        }
                        disabled={versionLoading}
                        className="mt-4 rounded-lg bg-cyan-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-400 disabled:opacity-50"
                      >
                        View Architecture
                      </button>
                    </div>
                  ))}

                </div>
              )}

            </section>

            {/* Selected Architecture Version */}

            {versionLoading && (
              <p role="status" className="mt-6 text-slate-400">
                Loading architecture version...
              </p>
            )}

            {versionError && (
              <p role="alert" className="mt-6 text-red-400">
                {versionError}
              </p>
            )}

            {selectedArchitecture && (
  selectedArchitecture.solution_architecture ? (
    <ArchitectureReport
      architecture={selectedArchitecture.solution_architecture}
      review={selectedArchitecture.architecture_review}
      deterministicIssues={selectedArchitecture.deterministic_issues}
      projectId={String(params.id)}
      projectName={project?.project_name}
      version={selectedArchitecture.version}
    />
  ) : (
    <p className="mt-5 text-amber-300">
      No architecture was generated for this version.
      The requirements may have needed clarification.
    </p>
  )
)}

          </>
        )}

      </section>
    </main>
  );
}
