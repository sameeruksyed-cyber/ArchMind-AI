"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";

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

type ProjectsResponse = {
  total_projects: number;
  projects: Project[];
};

const API_URL = "http://localhost:8000";

export default function Home() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const controllerRef = useRef<AbortController | null>(null);
  const requestIdRef = useRef(0);

  const fetchProjects = useCallback(async () => {
    // Cancel any previous request.
    controllerRef.current?.abort();

    const controller = new AbortController();
    controllerRef.current = controller;

    const requestId = ++requestIdRef.current;

    setLoading(true);
    setError("");

    const timeout = setTimeout(() => {
      controller.abort();
    }, 15000);

    try {
      const response = await fetch(`${API_URL}/requirements/`, {
        credentials: "include",
        signal: controller.signal,
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data: ProjectsResponse = await response.json();

      if (!Array.isArray(data.projects)) {
        throw new Error("Invalid projects response");
      }

      if (requestId !== requestIdRef.current) return;

      setProjects(data.projects);
      setLastUpdated(new Date());
    } catch (err) {
      if (requestId !== requestIdRef.current) return;

      console.error("Failed to load projects:", err);

      if (controller.signal.aborted) {
        setError("The request was cancelled or timed out. Please retry.");
      } else {
        setError(
          "Unable to load projects. Check your connection and ensure FastAPI is running."
        );
      }
    } finally {
      clearTimeout(timeout);

      if (requestId === requestIdRef.current) {
        setLoading(false);
        controllerRef.current = null;
      }
    }
  }, []);

  useEffect(() => {
  const timer = setTimeout(() => {
    void fetchProjects();
  }, 0);

  const requestId = requestIdRef;
  const controller = controllerRef;

  return () => {
    clearTimeout(timer);
    requestId.current++;
    controller.current?.abort();
  };
}, [fetchProjects]);

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      {/* Navigation */}
      <header className="border-b border-slate-800">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <Link href="/" className="text-2xl font-bold text-cyan-400">
            ArchMind AI
          </Link>

          <nav className="flex gap-6 text-sm text-slate-300">
            <Link href="/" className="hover:text-white">
              Dashboard
            </Link>

            <Link href="/projects/new" className="hover:text-white">
              New Project
            </Link>
          </nav>
        </div>
      </header>

      {/* Dashboard */}
      <section className="mx-auto max-w-7xl px-6 py-12">
        <div className="mb-10">
          <h1 className="text-3xl font-bold">
            Architecture Dashboard
          </h1>

          <p className="mt-3 text-slate-400">
            Transform software requirements into professional
            AI-powered architecture recommendations.
          </p>
        </div>

        {/* Create Project Card */}
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-8">
          <h2 className="text-xl font-semibold">
            Start a New Architecture
          </h2>

          <p className="mt-3 text-slate-400">
            Submit your requirements and let ArchMind AI analyse,
            design, and review your software architecture.
          </p>

          <Link
            href="/projects/new"
            className="mt-6 inline-block rounded-lg bg-cyan-500 px-6 py-3 font-semibold text-slate-950 hover:bg-cyan-400"
          >
            Create Project
          </Link>
        </div>

        {/* Saved Projects */}
        <section className="mt-12">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold">
                Your Projects
              </h2>

              {lastUpdated && (
                <p className="mt-2 text-xs text-slate-500">
                  Last updated: {lastUpdated.toLocaleTimeString("en-GB")}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={() => void fetchProjects()}
              disabled={loading}
              className="rounded-lg border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-200 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Refreshing..." : "Refresh Projects"}
            </button>
          </div>

          {/* Loading State */}
          {loading && (
            <div
              role="status"
              aria-live="polite"
              className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900 p-6"
            >
              <div
                aria-hidden="true"
                className="h-5 w-5 animate-spin rounded-full border-2 border-slate-600 border-t-cyan-400"
              />

              <p className="text-slate-300">
                Loading your projects...
              </p>
            </div>
          )}

          {/* Error State */}
          {!loading && error && (
            <div
              role="alert"
              className="rounded-xl border border-red-900 bg-red-950/40 p-6"
            >
              <h3 className="font-semibold text-red-300">
                Unable to Load Projects
              </h3>

              <p className="mt-2 text-sm text-slate-300">
                {error}
              </p>

              <button
                type="button"
                onClick={() => void fetchProjects()}
                className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-500"
              >
                Try Again
              </button>
            </div>
          )}

          {/* Empty State */}
          {!loading && !error && projects.length === 0 && (
            <div className="rounded-xl border border-dashed border-slate-700 p-10 text-center">
              <h3 className="text-lg font-semibold text-white">
                No Projects Yet
              </h3>

              <p className="mt-3 text-slate-400">
                Create your first project to generate an AI-powered
                software architecture.
              </p>

              <Link
                href="/projects/new"
                className="mt-5 inline-block rounded-lg bg-cyan-500 px-5 py-3 font-semibold text-slate-950 hover:bg-cyan-400"
              >
                Create Your First Project
              </Link>
            </div>
          )}

          {/* Project Cards */}
          {!loading && !error && projects.length > 0 && (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {projects.map((project) => (
                <article
                  key={project.id}
                  className="rounded-xl border border-slate-800 bg-slate-900 p-6"
                >
                  <h3 className="text-lg font-semibold text-cyan-400">
                    {project.project_name}
                  </h3>

                  <p className="mt-2 text-sm text-slate-400">
                    {project.industry}
                  </p>

                  <div className="mt-4 space-y-2 text-sm">
                    <p>
                      <span className="text-slate-400">
                        Expected Users:
                      </span>{" "}
                      {project.expected_users.toLocaleString()}
                    </p>

                    <p>
                      <span className="text-slate-400">
                        Cloud:
                      </span>{" "}
                      {project.cloud_provider}
                    </p>

                    <p>
                      <span className="text-slate-400">
                        Budget:
                      </span>{" "}
                      £{project.budget.toLocaleString("en-GB")}
                    </p>
                  </div>

                  <p className="mt-4 text-xs text-slate-500">
                    Project ID: {project.id}
                  </p>

                  <Link
                    href={`/projects/${project.id}`}
                    className="mt-5 inline-block rounded-lg bg-cyan-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-400"
                  >
                    View Project
                  </Link>
                </article>
              ))}
            </div>
          )}
        </section>
      </section>
    </main>
  );
}