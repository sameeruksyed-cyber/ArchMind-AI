"use client";

import { useState } from "react";
import Link from "next/link";

type ProjectForm = {
  project_name: string;
  industry: string;
  description: string;
  expected_users: string;
  cloud_provider: string;
  budget: string;
};

type CreateProjectResponse = {
  message: string;
  project_id: number;
  project_name: string;
  status: string;
};

export default function NewProjectPage() {
  const [formData, setFormData] = useState<ProjectForm>({
    project_name: "",
    industry: "",
    description: "",
    expected_users: "",
    cloud_provider: "Not Sure",
    budget: "",
  });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [createdProjectId, setCreatedProjectId] = useState<number | null>(
    null
  );

  function handleChange(
    event: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (submitting) return;

    setMessage("");
    setError("");
    setCreatedProjectId(null);

    const expectedUsers = Number(formData.expected_users);
    const budget = Number(formData.budget);

    if (
      formData.expected_users.trim() === "" ||
      formData.budget.trim() === "" ||
      !Number.isSafeInteger(expectedUsers) ||
      expectedUsers <= 0 ||
      !Number.isFinite(budget) ||
      budget < 0
    ) {
      setError("Please enter valid user and budget values.");
      return;
    }

    const projectRequirements = {
      project_name: formData.project_name.trim(),
      industry: formData.industry.trim(),
      description: formData.description.trim(),
      expected_users: expectedUsers,
      cloud_provider: formData.cloud_provider,
      budget,
    };

    if (
      projectRequirements.project_name.length < 3 ||
      projectRequirements.industry.length < 2 ||
      projectRequirements.description.length < 10
    ) {
      setError("Please complete all required fields correctly.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch(
        "http://localhost:8000/requirements/",
        {
          credentials: "include",
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(projectRequirements),
        }
      );

      if (!response.ok) {
        throw new Error(`Request failed: ${response.status}`);
      }

      const result: CreateProjectResponse = await response.json();

      setCreatedProjectId(result.project_id);

      setMessage(
        `Project "${result.project_name}" created successfully!`
      );
    } catch (error) {
      console.error("Project creation failed:", error);

      setError(
        "Unable to create the project. Please check that FastAPI is running and try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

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

      {/* Form Section */}
      <section className="mx-auto max-w-3xl px-6 py-12">
        <h1 className="text-3xl font-bold">
          Create New Project
        </h1>

        <p className="mt-3 text-slate-400">
          Describe your application requirements to begin designing
          your software architecture.
        </p>

        <form
          onSubmit={handleSubmit}
          className="mt-8 space-y-6 rounded-xl border border-slate-800 bg-slate-900 p-8"
        >
          {/* Project Name */}
          <div>
            <label
              htmlFor="project_name"
              className="mb-2 block text-sm font-medium"
            >
              Project Name
            </label>

            <input
              id="project_name"
              type="text"
              name="project_name"
              value={formData.project_name}
              onChange={handleChange}
              required
              minLength={3}
              maxLength={100}
              placeholder="Customer Support Portal"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3 text-white"
            />
          </div>

          {/* Industry */}
          <div>
            <label
              htmlFor="industry"
              className="mb-2 block text-sm font-medium"
            >
              Industry
            </label>

            <input
              id="industry"
              type="text"
              name="industry"
              value={formData.industry}
              onChange={handleChange}
              required
              minLength={2}
              maxLength={100}
              placeholder="Technology"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3 text-white"
            />
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="description"
              className="mb-2 block text-sm font-medium"
            >
              Project Description
            </label>

            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              required
              minLength={10}
              rows={5}
              placeholder="Describe features, integrations, security, and scalability requirements..."
              className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3 text-white"
            />
          </div>

          {/* Expected Users */}
          <div>
            <label
              htmlFor="expected_users"
              className="mb-2 block text-sm font-medium"
            >
              Expected Users
            </label>

            <input
              id="expected_users"
              type="number"
              name="expected_users"
              value={formData.expected_users}
              onChange={handleChange}
              required
              min={1}
              step={1}
              placeholder="50000"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3 text-white"
            />
          </div>

          {/* Cloud Provider */}
          <div>
            <label
              htmlFor="cloud_provider"
              className="mb-2 block text-sm font-medium"
            >
              Preferred Cloud Provider
            </label>

            <select
              id="cloud_provider"
              name="cloud_provider"
              value={formData.cloud_provider}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3 text-white"
            >
              <option value="AWS">AWS</option>
              <option value="Azure">Azure</option>
              <option value="GCP">Google Cloud</option>
              <option value="Not Sure">Not Sure</option>
            </select>
          </div>

          {/* Budget */}
          <div>
            <label
              htmlFor="budget"
              className="mb-2 block text-sm font-medium"
            >
              Estimated Budget (GBP)
            </label>

            <input
              id="budget"
              type="number"
              name="budget"
              value={formData.budget}
              onChange={handleChange}
              required
              min={0}
              step="0.01"
              placeholder="25000"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3 text-white"
            />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={submitting || createdProjectId !== null}
            className="w-full rounded-lg bg-cyan-500 px-6 py-3 font-semibold text-slate-950 hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting
              ? "Creating Project..."
              : createdProjectId !== null
                ? "Project Created"
                : "Create Project"}
          </button>

          {/* Success Message */}
          {message && (
            <div
              role="status"
              className="rounded-lg border border-green-800 bg-green-950 p-4 text-sm text-green-300"
            >
              <p>{message}</p>

              {createdProjectId !== null && (
                <p className="mt-2">
                  Project ID: {createdProjectId}
                </p>
              )}

              <Link
                href="/"
                className="mt-4 inline-block font-semibold text-cyan-400 hover:underline"
              >
                View Project Dashboard →
              </Link>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <p
              role="alert"
              className="rounded-lg border border-red-800 bg-red-950 p-4 text-sm text-red-300"
            >
              {error}
            </p>
          )}
        </form>
      </section>
    </main>
  );
}