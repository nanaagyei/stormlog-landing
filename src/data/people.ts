/**
 * Maintainers are curated here. Contributors are fetched from the GitHub API at
 * runtime (see `useContributors`).
 */
export interface Person {
  name: string;
  github: string;
  avatar: string;
  kind: "maintainer" | "contributor";
  role?: string;
  contributions?: number;
}

export const MAINTAINERS: Person[] = [
  {
    name: "Prince Agyei Tuffour",
    github: "nanaagyei",
    avatar: "https://github.com/nanaagyei.png",
    role: "Core Maintainer",
    kind: "maintainer",
  },
  {
    name: "Silas Asamoah",
    github: "Silas-Asamoah",
    avatar: "https://github.com/Silas-Asamoah.png",
    role: "Core Maintainer",
    kind: "maintainer",
  },
  {
    name: "Derrick Dwamena",
    github: "dwamenad",
    avatar: "https://github.com/dwamenad.png",
    role: "Core Maintainer",
    kind: "maintainer",
  },
];
