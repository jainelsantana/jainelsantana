export type PortfolioProject = {
  id: number;
  name: string;
  displayName: string;
  description: string;
  htmlUrl: string;
  homepage?: string;
  language?: string;
  stars: number;
  pushedAt?: string;
  technologies: string[];
  featured: boolean;
};

export type GitHubPortfolioData = {
  projects: PortfolioProject[];
  publicRepos: number;
  totalStars: number;
  languages: string[];
  source: "live" | "fallback";
};

type GitHubRepo = {
  id: number;
  name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  stargazers_count: number;
  pushed_at: string | null;
  fork: boolean;
  archived: boolean;
  disabled: boolean;
  size: number;
  topics?: string[];
};

type GitHubProfile = {
  public_repos: number;
};

type CuratedProject = Pick<
  PortfolioProject,
  "displayName" | "description" | "technologies"
> & {
  order: number;
  homepage?: string;
};

const curatedProjects: Record<string, CuratedProject> = {
  feedrh: {
    order: 0,
    displayName: "FeedRH",
    description:
      "Sistema full stack para requisições de vagas e gestão do funil seletivo, com perfis de RH e liderança.",
    technologies: ["Angular", "FastAPI", "PostgreSQL", "Docker"],
  },
  ofxconvert: {
    order: 1,
    displayName: "ConvertOFX",
    description:
      "Conversão de extratos OFX em PDF e Excel, com acompanhamento de tarefas, downloads e integração SMTP.",
    technologies: ["Next.js", "React", "TypeScript", "Docker"],
  },
  catalago_ora: {
    order: 2,
    displayName: "Catálogo ORA",
    description:
      "Vitrine pública com painel administrativo, autenticação, upload de imagens e APIs internas.",
    technologies: ["Next.js", "Prisma", "PostgreSQL", "NextAuth"],
  },
  leitura_br: {
    order: 3,
    displayName: "Literatura Fácil",
    description:
      "Experiência responsiva para descobrir autores brasileiros por nome ou movimento literário.",
    technologies: ["JavaScript", "CSS", "HTML", "JSON"],
    homepage: "https://jainelsantana.github.io/leitura_br/",
  },
};

const fallbackProjects: PortfolioProject[] = [
  {
    id: 1,
    name: "feedrh",
    displayName: curatedProjects.feedrh.displayName,
    description: curatedProjects.feedrh.description,
    htmlUrl: "https://github.com/jainelsantana/feedrh",
    language: "TypeScript",
    stars: 0,
    pushedAt: "2026-06-22T00:00:00Z",
    technologies: curatedProjects.feedrh.technologies,
    featured: true,
  },
  {
    id: 2,
    name: "ofxconvert",
    displayName: curatedProjects.ofxconvert.displayName,
    description: curatedProjects.ofxconvert.description,
    htmlUrl: "https://github.com/jainelsantana/ofxconvert",
    language: "TypeScript",
    stars: 0,
    pushedAt: "2026-06-30T00:00:00Z",
    technologies: curatedProjects.ofxconvert.technologies,
    featured: true,
  },
  {
    id: 3,
    name: "catalago_ora",
    displayName: curatedProjects.catalago_ora.displayName,
    description: curatedProjects.catalago_ora.description,
    htmlUrl: "https://github.com/jainelsantana/catalago_ora",
    language: "TypeScript",
    stars: 0,
    pushedAt: "2026-06-18T00:00:00Z",
    technologies: curatedProjects.catalago_ora.technologies,
    featured: true,
  },
  {
    id: 4,
    name: "leitura_br",
    displayName: curatedProjects.leitura_br.displayName,
    description: curatedProjects.leitura_br.description,
    htmlUrl: "https://github.com/jainelsantana/leitura_br",
    homepage: curatedProjects.leitura_br.homepage,
    language: "JavaScript",
    stars: 0,
    technologies: curatedProjects.leitura_br.technologies,
    featured: true,
  },
];

function safeHttpsUrl(value: string | null | undefined) {
  if (!value) return undefined;

  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.toString() : undefined;
  } catch {
    return undefined;
  }
}

function scoreRepo(repo: GitHubRepo) {
  const pushedAt = repo.pushed_at ? new Date(repo.pushed_at).getTime() : 0;
  const recency = Math.max(0, pushedAt / 1_000_000_000_000);
  return (
    (repo.description ? 3 : 0) +
    (safeHttpsUrl(repo.homepage) ? 4 : 0) +
    Math.min(repo.stargazers_count, 5) +
    recency
  );
}

function toPortfolioProject(repo: GitHubRepo): PortfolioProject {
  const curated = curatedProjects[repo.name.toLowerCase()];
  const homepage = curated?.homepage ?? safeHttpsUrl(repo.homepage);

  return {
    id: repo.id,
    name: repo.name,
    displayName: curated?.displayName ?? repo.name.replaceAll("_", " "),
    description:
      curated?.description ??
      repo.description ??
      "Projeto público com código e histórico de evolução disponíveis no GitHub.",
    htmlUrl: repo.html_url,
    homepage,
    language: repo.language ?? undefined,
    stars: repo.stargazers_count,
    pushedAt: repo.pushed_at ?? undefined,
    technologies: curated?.technologies ?? (repo.language ? [repo.language] : []),
    featured: Boolean(curated),
  };
}

function selectProjects(repositories: GitHubRepo[]) {
  return repositories
    .filter(
      (repo) =>
        !repo.fork &&
        !repo.archived &&
        !repo.disabled &&
        repo.size > 0 &&
        repo.name.toLowerCase() !== "catora",
    )
    .sort((a, b) => {
      const curatedA = curatedProjects[a.name.toLowerCase()]?.order;
      const curatedB = curatedProjects[b.name.toLowerCase()]?.order;

      if (curatedA !== undefined || curatedB !== undefined) {
        if (curatedA === undefined) return 1;
        if (curatedB === undefined) return -1;
        return curatedA - curatedB;
      }

      const scoreDifference = scoreRepo(b) - scoreRepo(a);
      return scoreDifference || a.name.localeCompare(b.name);
    })
    .slice(0, 6)
    .map(toPortfolioProject);
}

export async function getGitHubPortfolioData(): Promise<GitHubPortfolioData> {
  const headers = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "jainelsantana-portfolio",
  };

  try {
    const [repositoriesResponse, profileResponse] = await Promise.all([
      fetch(
        "https://api.github.com/users/jainelsantana/repos?type=owner&sort=pushed&direction=desc&per_page=100",
        {
          headers,
          next: { revalidate: 21_600 },
          signal: AbortSignal.timeout(4_000),
        },
      ),
      fetch("https://api.github.com/users/jainelsantana", {
        headers,
        next: { revalidate: 21_600 },
        signal: AbortSignal.timeout(4_000),
      }),
    ]);

    if (!repositoriesResponse.ok || !profileResponse.ok) {
      throw new Error("GitHub API unavailable");
    }

    const repositories = (await repositoriesResponse.json()) as GitHubRepo[];
    const profile = (await profileResponse.json()) as GitHubProfile;

    if (!Array.isArray(repositories)) {
      throw new Error("Unexpected GitHub API payload");
    }

    const selectedProjects = selectProjects(repositories);
    const languages = Array.from(
      new Set(
        selectedProjects
          .map((project) => project.language)
          .filter((language): language is string => Boolean(language)),
      ),
    );

    return {
      projects: selectedProjects.length ? selectedProjects : fallbackProjects,
      publicRepos: profile.public_repos,
      totalStars: repositories.reduce(
        (total, repository) => total + repository.stargazers_count,
        0,
      ),
      languages,
      source: "live",
    };
  } catch {
    return {
      projects: fallbackProjects,
      publicRepos: 9,
      totalStars: 0,
      languages: ["TypeScript", "Python", "JavaScript", "CSS"],
      source: "fallback",
    };
  }
}
