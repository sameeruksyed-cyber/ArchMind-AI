type TechnologyRecommendation = {
  technology: string;
  justification: string;
};

type SolutionArchitecture = {
  frontend: TechnologyRecommendation;
  backend: TechnologyRecommendation;
  database: TechnologyRecommendation;
  cloud_infrastructure: TechnologyRecommendation[];
};

function safeLabel(value: string): string {
  return value
    .replace(/["<>[\]{}|]/g, "")
    .replace(/\r?\n/g, " ")
    .trim()
    .slice(0, 70);
}

export function generateArchitectureDiagram(
  architecture: SolutionArchitecture
): string {
  const frontend = safeLabel(architecture.frontend.technology);
  const backend = safeLabel(architecture.backend.technology);
  const database = safeLabel(architecture.database.technology);

  const lines = [
    "flowchart TD",

    '  user["User"]',
    `  frontend["Frontend: ${frontend}"]`,
    `  backend["Backend API: ${backend}"]`,
    `  database[("Database: ${database}")]`,

    "  user --> frontend",
    "  frontend --> backend",
    "  backend --> database",
  ];

  architecture.cloud_infrastructure.forEach((service, index) => {
    const label = safeLabel(service.technology);

    lines.push(`  cloud${index}["Cloud Service: ${label}"]`);
    lines.push(`  backend --> cloud${index}`);
  });

  lines.push(
    "  classDef userStyle fill:#334155,stroke:#94a3b8,color:#ffffff",
    "  classDef frontendStyle fill:#164e63,stroke:#22d3ee,color:#ffffff",
    "  classDef backendStyle fill:#1e3a8a,stroke:#60a5fa,color:#ffffff",
    "  classDef databaseStyle fill:#14532d,stroke:#4ade80,color:#ffffff",
    "  classDef cloudStyle fill:#581c87,stroke:#c084fc,color:#ffffff",

    "  class user userStyle",
    "  class frontend frontendStyle",
    "  class backend backendStyle",
    "  class database databaseStyle"
  );

  architecture.cloud_infrastructure.forEach((_, index) => {
    lines.push(`  class cloud${index} cloudStyle`);
  });

  return lines.join("\n");
}