import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import ArchitectureReport from "./ArchitectureReport";
import { exportArchitecturePdf } from "@/lib/exportArchitecturePdf";

vi.mock("@/components/ArchitectureDiagram", () => ({
  default: () => <div>Mock Architecture Diagram</div>,
}));

vi.mock("@/lib/exportArchitecturePdf", () => ({
  exportArchitecturePdf: vi.fn(),
}));

const architecture = {
  architecture_overview: "Customer support platform architecture",
  frontend: {
    technology: "React",
    justification: "Web interface",
  },
  backend: {
    technology: "FastAPI",
    justification: "REST API",
  },
  database: {
    technology: "PostgreSQL",
    justification: "Relational database",
  },
  cloud_infrastructure: [],
  security_recommendations: ["Use OAuth 2.0"],
  scalability_strategy: ["Horizontal scaling"],
  architecture_decisions: [],
  assumptions: ["Cloud hosting is available"],
};

describe("ArchitectureReport", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders architecture overview and technology stack", () => {
    render(<ArchitectureReport architecture={architecture} />);

    expect(
      screen.getByText("Customer support platform architecture")
    ).toBeInTheDocument();

    expect(screen.getByText("React")).toBeInTheDocument();
    expect(screen.getByText("FastAPI")).toBeInTheDocument();
    expect(screen.getByText("PostgreSQL")).toBeInTheDocument();
  });

  it("renders security and scalability recommendations", () => {
    render(<ArchitectureReport architecture={architecture} />);

    expect(screen.getByText("Use OAuth 2.0")).toBeInTheDocument();
    expect(screen.getByText("Horizontal scaling")).toBeInTheDocument();
  });

  it("renders the architecture diagram", () => {
    render(<ArchitectureReport architecture={architecture} />);

    expect(
      screen.getByText("Mock Architecture Diagram")
    ).toBeInTheDocument();
  });

  it("renders the PDF download button", () => {
    render(<ArchitectureReport architecture={architecture} />);

    expect(
      screen.getByRole("button", { name: "Download PDF" })
    ).toBeInTheDocument();
  });

  it("calls PDF export when download is clicked", async () => {
    render(
      <ArchitectureReport
        architecture={architecture}
        projectId={5}
        projectName="Customer Support Platform"
        version={1}
      />
    );

    fireEvent.click(
      screen.getByRole("button", { name: "Download PDF" })
    );

    await waitFor(() => {
      expect(exportArchitecturePdf).toHaveBeenCalledTimes(1);
    });
  });
});