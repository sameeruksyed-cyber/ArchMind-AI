"use client";

import { useRef, useState } from "react";
import { exportArchitecturePdf } from "@/lib/exportArchitecturePdf";
import ArchitectureDiagram from "@/components/ArchitectureDiagram";
import { generateArchitectureDiagram } from "@/lib/architectureDiagram";

type TechnologyRecommendation = {
  technology: string;
  justification: string;
};

type ArchitectureDecision = {
  decision: string;
  justification: string;
  trade_offs: string[];
};

type SolutionArchitecture = {
  architecture_overview: string;

  frontend: TechnologyRecommendation;
  backend: TechnologyRecommendation;
  database: TechnologyRecommendation;

  cloud_infrastructure: TechnologyRecommendation[];

  security_recommendations: string[];
  scalability_strategy: string[];

  architecture_decisions: ArchitectureDecision[];

  assumptions: string[];
};

type ArchitectureIssue = {
  category: string;
  severity: string;
  description: string;
  recommendation: string;
};

type ArchitectureReview = {
  review_status: string;
  recommended_improvements: string[];
  issues: ArchitectureIssue[];
};

type ArchitectureReportProps = {
  architecture: SolutionArchitecture;
  review?: ArchitectureReview | null;
  deterministicIssues?: ArchitectureIssue[];
  projectId?: string | number;
  projectName?: string;
  version?: string | number;
};

export default function ArchitectureReport({
  architecture,
  review,
  deterministicIssues = [],
  projectId,
  projectName,
  version,
}: ArchitectureReportProps) {
  const reportRef = useRef<HTMLDivElement>(null);
  const [exporting, setExporting] = useState(false);

  async function handleDownloadPdf() {
    if (!reportRef.current || exporting) return;

    try {
      setExporting(true);

      const date = new Date().toISOString().slice(0, 10);

      const safeProjectName = (projectName || "Unknown-Project")
        .replace(/[^a-zA-Z0-9-_]/g, "-")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "");

      const filename =
        `ArchMind-${safeProjectName}` +
        `-Project-${projectId ?? "Unknown"}` +
        `-Version-${version ?? "Latest"}` +
        `-${date}.pdf`;


      await exportArchitecturePdf(reportRef.current, filename, {
        projectId,
        projectName,
        version,
        reviewStatus: review?.review_status,
      });
    } catch (error) {
      console.error("PDF export failed:", error);
      alert("Unable to generate PDF. Please try again.");
    } finally {
      setExporting(false);
    }
  }

  return (
    <div className="space-y-6 mt-6">
      {/* Download PDF Button */}
      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleDownloadPdf}
          disabled={exporting}
          className="rounded-lg bg-cyan-600 px-5 py-3 font-semibold text-white transition-colors hover:bg-cyan-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {exporting ? "Generating PDF..." : "Download PDF"}
        </button>
      </div>

      {/* Report content captured for PDF export */}
      <div ref={reportRef} className="space-y-8">
        {/* Architecture Diagram */}
        <ArchitectureDiagram
          chart={generateArchitectureDiagram(architecture)}
        />

        {/* Architecture Overview */}
        <section className="rounded-xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="text-xl font-semibold text-cyan-400">
            Architecture Overview
          </h2>

          <p className="mt-4 leading-7 text-slate-300">
            {architecture.architecture_overview}
          </p>
        </section>

        {/* Technology Stack */}
        <section className="rounded-xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="text-xl font-semibold text-cyan-400">
            Technology Stack
          </h2>

          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {[
              { label: "Frontend", item: architecture.frontend },
              { label: "Backend", item: architecture.backend },
              { label: "Database", item: architecture.database },
            ].map(({ label, item }) => (
              <div
                key={label}
                className="rounded-lg border border-slate-700 bg-slate-950 p-5"
              >
                <h3 className="text-sm text-slate-400">
                  {label}
                </h3>

                <p className="mt-2 font-semibold text-white">
                  {item.technology}
                </p>

                <p className="mt-3 text-sm leading-6 text-slate-400">
                  {item.justification}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Cloud Infrastructure */}
        <section className="rounded-xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="text-xl font-semibold text-cyan-400">
            Cloud Infrastructure
          </h2>

          <div className="mt-5 space-y-4">
            {architecture.cloud_infrastructure.map((service, index) => (
              <div
                key={index}
                className="rounded-lg border border-slate-700 bg-slate-950 p-5"
              >
                <h3 className="font-semibold text-white">
                  {service.technology}
                </h3>

                <p className="mt-2 text-sm text-slate-400">
                  {service.justification}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Security Recommendations */}
        <section className="rounded-xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="text-xl font-semibold text-cyan-400">
            Security Recommendations
          </h2>

          <ul className="mt-5 list-disc space-y-3 pl-5 text-slate-300">
            {architecture.security_recommendations.map(
              (item, index) => (
                <li key={index}>{item}</li>
              )
            )}
          </ul>
        </section>

        {/* Scalability Strategy */}
        <section className="rounded-xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="text-xl font-semibold text-cyan-400">
            Scalability Strategy
          </h2>

          <ul className="mt-5 list-disc space-y-3 pl-5 text-slate-300">
            {architecture.scalability_strategy.map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>
        </section>

        {/* Architecture Decisions */}
        <section className="rounded-xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="text-xl font-semibold text-cyan-400">
            Architecture Decisions
          </h2>

          <div className="mt-5 space-y-5">
            {architecture.architecture_decisions.map(
              (decision, index) => (
                <div
                  key={index}
                  className="rounded-lg border border-slate-700 bg-slate-950 p-5"
                >
                  <h3 className="font-semibold text-white">
                    {decision.decision}
                  </h3>

                  <p className="mt-3 text-sm text-slate-300">
                    {decision.justification}
                  </p>

                  <h4 className="mt-4 text-sm font-semibold text-slate-400">
                    Trade-offs
                  </h4>

                  <ul className="mt-2 list-disc space-y-2 pl-5 text-sm text-slate-400">
                    {decision.trade_offs.map(
                      (tradeOff, tradeIndex) => (
                        <li key={tradeIndex}>{tradeOff}</li>
                      )
                    )}
                  </ul>
                </div>
              )
            )}
          </div>
        </section>

        {/* Architecture Assumptions */}
        <section className="rounded-xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="text-xl font-semibold text-cyan-400">
            Architecture Assumptions
          </h2>

          {architecture.assumptions.length > 0 ? (
            <ul className="mt-5 list-disc space-y-3 pl-5 text-slate-300">
              {architecture.assumptions.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-slate-400">
              No assumptions recorded.
            </p>
          )}
        </section>

        {/* Architecture Review */}
        {review && (
          <section className="rounded-xl border border-slate-800 bg-slate-900 p-6">
            <h2 className="text-xl font-semibold text-cyan-400">
              Architecture Review
            </h2>

            <p className="mt-4 text-slate-300">
              Review Status:{" "}
              <span className="font-semibold text-white">
                {review.review_status}
              </span>
            </p>

            {review.issues.length > 0 && (
              <div className="mt-5 space-y-4">
                {review.issues.map((issue, index) => (
                  <div
                    key={index}
                    className="rounded-lg border border-amber-900 bg-amber-950 p-4"
                  >
                    <p className="font-semibold text-amber-300">
                      {issue.category} ({issue.severity})
                    </p>

                    <p className="mt-2 text-sm text-slate-300">
                      {issue.description}
                    </p>

                    <p className="mt-2 text-sm text-amber-200">
                      Recommendation: {issue.recommendation}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {review.recommended_improvements.length > 0 && (
              <>
                <h3 className="mt-6 font-semibold text-white">
                  Recommended Improvements
                </h3>

                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-slate-300">
                  {review.recommended_improvements.map(
                    (improvement, index) => (
                      <li key={index}>{improvement}</li>
                    )
                  )}
                </ul>
              </>
            )}
          </section>
        )}

        {/* Deterministic Validation Findings */}
        {deterministicIssues.length > 0 && (
          <section className="rounded-xl border border-red-900 bg-red-950 p-6">
            <h2 className="text-xl font-semibold text-red-300">
              Deterministic Validation Findings
            </h2>

            <div className="mt-5 space-y-4">
              {deterministicIssues.map((issue, index) => (
                <div key={index}>
                  <p className="font-semibold text-white">
                    {issue.category} ({issue.severity})
                  </p>

                  <p className="mt-2 text-sm text-slate-300">
                    {issue.description}
                  </p>

                  <p className="mt-2 text-sm text-red-200">
                    Recommendation: {issue.recommendation}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}