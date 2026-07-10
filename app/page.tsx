import { getGitHubPortfolioData } from "@/lib/github";
import { Portfolio } from "./portfolio";

export const revalidate = 21_600;

export default async function Home() {
  const github = await getGitHubPortfolioData();

  return <Portfolio github={github} />;
}
