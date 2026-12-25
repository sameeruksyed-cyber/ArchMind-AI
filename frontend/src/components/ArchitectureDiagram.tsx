"use client";

import { useEffect, useId, useState } from "react";

type ArchitectureDiagramProps = {
  chart: string;
};

export default function ArchitectureDiagram({
  chart,
}: ArchitectureDiagramProps) {
  const reactId = useId();
  const diagramId = `architecture-${reactId.replace(/[^a-zA-Z0-9_-]/g, "")}`;

  const [svg, setSvg] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function renderDiagram() {
      setLoading(true);
      setError("");
      setSvg("");

      try {
        const mermaid = (await import("mermaid")).default;

        mermaid.initialize({
          startOnLoad: false,
          securityLevel: "strict",
          theme: "dark",
        });

        const result = await mermaid.render(diagramId, chart);

        if (!cancelled) {
          setSvg(result.svg);
        }
      } catch (err) {
        console.error("Mermaid rendering failed:", err);

        if (!cancelled) {
          setError("Unable to render architecture diagram.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    renderDiagram();

    return () => {
      cancelled = true;
    };
  }, [chart, diagramId]);

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
      <h2 className="text-xl font-semibold text-cyan-400">
        Architecture Diagram
      </h2>

      {loading && (
        <p role="status" className="mt-4 text-slate-400">
          Rendering diagram...
        </p>
      )}

      {error && (
        <p role="alert" className="mt-4 text-red-400">
          {error}
        </p>
      )}

      {!loading && !error && (
        <div
          className="mt-6 overflow-x-auto rounded-lg bg-slate-950 p-6"
          dangerouslySetInnerHTML={{ __html: svg }}
        />
      )}
    </div>
  );
}