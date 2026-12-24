"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";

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
  const [generating, setGenerating] = useState(false);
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
          `http://127.0.0.1:8000/requirements/${projectId}`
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
    if (generating || savingClarifications) return;

    setGenerating(true);
    setGenerationError("");
    setArchitectureResult(null);

    setClarificationAnswers({});
    setClarificationMessage("");
    setClarificationsSaved(false);

    try {
      const response = await fetch(
        `http://127.0.0.1:8000/ai/analyze/${projectId}`,
        {
          method: "POST",
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data: ArchitectureResult = await response.json();

      setArchitectureResult(data);

      // History may now contain a new generation.
      setHistoryLoaded(false);
    } catch (err) {
      console.error("Architecture generation failed:", err);

      setGenerationError(
        "Unable to generate architecture. Please check the backend."
      );
    } finally {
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
        `http://127.0.0.1:8000/ai/clarify/${projectId}`,
        {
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
        `http://127.0.0.1:8000/ai/generations/${projectId}`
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
        `http://127.0.0.1:8000/ai/generations/${projectId}/${version}`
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

              <button
                type="button"
                onClick={handleGenerateArchitecture}
                disabled={generating || savingClarifications}
                className="mt-6 rounded-lg bg-cyan-500 px-6 py-3 font-semibold text-slate-950 hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {generating
                  ? "Generating Architecture..."
                  : "Generate Architecture"}
              </button>

              {generationError && (
                <p role="alert" className="mt-4 text-red-400">
                  {generationError}
                </p>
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
                  {architectureResult.solution_architecture && (
                    <div className="rounded-lg border border-slate-700 bg-slate-950 p-5">

                      <h3 className="text-lg font-semibold text-cyan-400">
                        Solution Architecture
                      </h3>

                      <p className="mt-4 text-sm leading-7 text-slate-300">
                        {
                          architectureResult.solution_architecture
                            .architecture_overview
                        }
                      </p>

                      <div className="mt-6 space-y-4">
                        <p>
                          <strong>Frontend:</strong>{" "}
                          {
                            architectureResult.solution_architecture
                              .frontend.technology
                          }
                        </p>

                        <p>
                          <strong>Backend:</strong>{" "}
                          {
                            architectureResult.solution_architecture
                              .backend.technology
                          }
                        </p>

                        <p>
                          <strong>Database:</strong>{" "}
                          {
                            architectureResult.solution_architecture
                              .database.technology
                          }
                        </p>
                      </div>

                    </div>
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
              <section className="mt-8 rounded-xl border border-cyan-900 bg-slate-900 p-8">

                <h2 className="text-2xl font-bold text-cyan-400">
                  Architecture Version {selectedArchitecture.version}
                </h2>

                <p className="mt-3 text-sm text-slate-400">
                  Review Status:{" "}
                  {selectedArchitecture.final_review_status ??
                    "Not reviewed"}
                </p>

                {selectedArchitecture.solution_architecture ? (
                  <div className="mt-6 space-y-6">

                    <div>
                      <h3 className="font-semibold">
                        Architecture Overview
                      </h3>

                      <p className="mt-2 text-slate-300">
                        {
                          selectedArchitecture.solution_architecture
                            .architecture_overview
                        }
                      </p>
                    </div>

                    <div>
                      <h3 className="font-semibold">
                        Technology Stack
                      </h3>

                      <ul className="mt-3 space-y-2 text-slate-300">
                        <li>
                          <strong>Frontend:</strong>{" "}
                          {
                            selectedArchitecture.solution_architecture
                              .frontend.technology
                          }
                        </li>

                        <li>
                          <strong>Backend:</strong>{" "}
                          {
                            selectedArchitecture.solution_architecture
                              .backend.technology
                          }
                        </li>

                        <li>
                          <strong>Database:</strong>{" "}
                          {
                            selectedArchitecture.solution_architecture
                              .database.technology
                          }
                        </li>
                      </ul>
                    </div>

                    <div>
                      <h3 className="font-semibold">
                        Assumptions
                      </h3>

                      {selectedArchitecture.solution_architecture
                        .assumptions.length > 0 ? (
                        <ul className="mt-3 list-disc space-y-2 pl-5 text-slate-300">
                          {selectedArchitecture.solution_architecture.assumptions.map(
                            (assumption, index) => (
                              <li key={index}>
                                {assumption}
                              </li>
                            )
                          )}
                        </ul>
                      ) : (
                        <p className="mt-2 text-slate-400">
                          No assumptions recorded.
                        </p>
                      )}
                    </div>

                  </div>
                ) : (
                  <p className="mt-5 text-amber-300">
                    No architecture was generated for this version.
                    The requirements may have needed clarification.
                  </p>
                )}

                {/* Architecture Review */}
                {selectedArchitecture.architecture_review && (
                  <div className="mt-8 border-t border-slate-700 pt-6">

                    <h3 className="font-semibold">
                      Architecture Review
                    </h3>

                    <p className="mt-2 text-slate-300">
                      Status:{" "}
                      {
                        selectedArchitecture.architecture_review
                          .review_status
                      }
                    </p>

                    {selectedArchitecture.architecture_review
                      .recommended_improvements.length > 0 && (
                      <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-slate-300">
                        {selectedArchitecture.architecture_review.recommended_improvements.map(
                          (improvement, index) => (
                            <li key={index}>
                              {improvement}
                            </li>
                          )
                        )}
                      </ul>
                    )}

                  </div>
                )}

                {/* Deterministic Issues */}
                {selectedArchitecture.deterministic_issues.length > 0 && (
                  <div className="mt-8 border-t border-slate-700 pt-6">

                    <h3 className="font-semibold text-amber-300">
                      Deterministic Validation Findings
                    </h3>

                    <ul className="mt-4 space-y-3">
                      {selectedArchitecture.deterministic_issues.map(
                        (issue, index) => (
                          <li
                            key={index}
                            className="rounded-lg border border-amber-900 bg-amber-950 p-4 text-sm"
                          >
                            <p className="font-semibold">
                              {issue.category} ({issue.severity})
                            </p>

                            <p className="mt-2">
                              {issue.description}
                            </p>

                            <p className="mt-2 text-amber-200">
                              Recommendation: {issue.recommendation}
                            </p>
                          </li>
                        )
                      )}
                    </ul>

                  </div>
                )}

              </section>
            )}

          </>
        )}

      </section>
    </main>
  );
}