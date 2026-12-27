import type { Metadata } from "next";
import BroadcastClient from "./BroadcastClient";

export const metadata: Metadata = {
  title: "Live Chess Broadcasts – Follow Tournaments with AI Analysis",
  description:
    "Watch live chess tournaments from Lichess broadcasts with Stockfish analysis, Maia move predictions, and move-by-move explanations from Agine.",
  alternates: { canonical: "https://www.chessagine.xyz/broadcast" },
  openGraph: {
    title: "Live Chess Broadcasts | ChessAgine",
    description:
      "Follow live chess tournaments with Stockfish, Maia, and Agine explanations for every move.",
    url: "https://www.chessagine.xyz/broadcast",
  },
};

export default function BroadcastPage() {
  return <BroadcastClient />;
}
