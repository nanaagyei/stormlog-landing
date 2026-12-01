import { OG_SIZE, ogCard } from "@/lib/og-card";

export const alt = "The Stormlog blog. Writing on memory and inference performance.";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogCard({
    title: "Writing on memory and inference performance.",
    detail: "Stormlog blog",
    image: "/images/tui-overview-current.png",
  });
}
