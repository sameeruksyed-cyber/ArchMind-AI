import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import Home from "./page";

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    ...props
  }: React.PropsWithChildren<{
    href: string;
    className?: string;
  }>) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

const mockProject = {
  id: 5,
  project_name: "Customer Support Platform",
  industry: "Technology",
  description: "Customer support application",
  expected_users: 500,
  cloud_provider: "Azure",
  budget: 25000,
  created_at: "2026-12-01T10:00:00",
};

describe("ArchMind AI Dashboard", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("shows a loading indicator while fetching projects", () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() => new Promise(() => {}))
    );

    render(<Home />);

    expect(
      screen.getByText("Loading your projects...")
    ).toBeInTheDocument();
  });

  it("displays projects after a successful API response", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          total_projects: 1,
          projects: [mockProject],
        }),
      })
    );

    render(<Home />);

    expect(
      await screen.findByText("Customer Support Platform")
    ).toBeInTheDocument();

    expect(screen.getByText("Azure")).toBeInTheDocument();
    expect(screen.getByText("500")).toBeInTheDocument();
  });

  it("shows an error when the API request fails", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockRejectedValue(new Error("Connection refused"))
    );

    render(<Home />);

    expect(
      await screen.findByText("Unable to Load Projects")
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: "Try Again" })
    ).toBeInTheDocument();
  });

  it("retries loading projects after a failed request", async () => {
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(new Error("Connection refused"))
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          total_projects: 1,
          projects: [mockProject],
        }),
      });

    vi.stubGlobal("fetch", fetchMock);

    render(<Home />);

    const retryButton = await screen.findByRole("button", {
      name: "Try Again",
    });

    fireEvent.click(retryButton);

    await waitFor(() => {
      expect(
        screen.getByText("Customer Support Platform")
      ).toBeInTheDocument();
    });

    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});