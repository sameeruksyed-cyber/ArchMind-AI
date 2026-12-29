import { describe, expect, it } from "vitest";
import { generateArchitectureDiagram } from "./architectureDiagram";

const architecture = {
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
  cloud_infrastructure: [
    {
      technology: "Azure App Service",
      justification: "Managed hosting",
    },
  ],
};

describe("Architecture Diagram Generator", () => {
  it("generates a Mermaid flowchart", () => {
    const diagram = generateArchitectureDiagram(architecture);

    expect(diagram).toContain("flowchart TD");
    expect(diagram).toContain("user --> frontend");
    expect(diagram).toContain("frontend --> backend");
    expect(diagram).toContain("backend --> database");
  });

  it("includes recommended technologies", () => {
    const diagram = generateArchitectureDiagram(architecture);

    expect(diagram).toContain("React");
    expect(diagram).toContain("FastAPI");
    expect(diagram).toContain("PostgreSQL");
    expect(diagram).toContain("Azure App Service");
  });

  it("includes cloud infrastructure relationships", () => {
    const diagram = generateArchitectureDiagram(architecture);

    expect(diagram).toContain("backend --> cloud0");
  });

  it("removes unsafe characters from technology labels", () => {
    const modifiedArchitecture = {
      ...architecture,
      frontend: {
        technology: 'React["Unsafe"]',
        justification: "Web interface",
      },
    };

    const diagram = generateArchitectureDiagram(modifiedArchitecture);

    expect(diagram).not.toContain('React["Unsafe"]');
    expect(diagram).toContain("ReactUnsafe");
  });

  it("includes component styling", () => {
    const diagram = generateArchitectureDiagram(architecture);

    expect(diagram).toContain("classDef frontendStyle");
    expect(diagram).toContain("classDef backendStyle");
    expect(diagram).toContain("classDef databaseStyle");
    expect(diagram).toContain("classDef cloudStyle");
  });
});