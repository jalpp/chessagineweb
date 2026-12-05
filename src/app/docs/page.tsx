import type { Metadata } from "next";
import DocsClient from "./DocsClient";

export const metadata: Metadata = {
  title: "ChessAgine Docs – Features, FAQ, MCP & Credits",
  description:
    "Full documentation for ChessAgine: features, FAQs, guest chat setup, MCP setup, and credits for the services and open-source projects we use.",
  alternates: { canonical: "https://www.chessagine.xyz/docs" },
  openGraph: {
    title: "ChessAgine Docs – Features, FAQ, MCP & Credits",
    description:
      "Learn about ChessAgine features, guest chat setup, FAQs, MCP setup, and project credits.",
    url: "https://www.chessagine.xyz/docs",
  },
};

export default function DocsPage() {
  return <DocsClient />;
}
