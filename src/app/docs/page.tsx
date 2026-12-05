import type { Metadata } from "next";
import DocsClient from "./DocsClient";

export const metadata: Metadata = {
  title: "ChessAgine Docs – Features, FAQ & MCP Setup",
  description:
    "Full documentation for ChessAgine: features, FAQs, guest chat setup with your own API key, and how to set up the ChessAgine MCP server for Claude Desktop.",
  alternates: { canonical: "https://www.chessagine.xyz/docs" },
  openGraph: {
    title: "ChessAgine Docs – Features, FAQ & MCP Guide",
    description:
      "Learn about ChessAgine features, guest chat setup, FAQs, and MCP server setup.",
    url: "https://www.chessagine.xyz/docs",
  },
};

export default function DocsPage() {
  return <DocsClient />;
}
