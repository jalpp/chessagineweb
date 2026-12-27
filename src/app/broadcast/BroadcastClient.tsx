"use client";

import { useState } from "react";
import { usePageReady } from "@/hooks/usePageReady";
import BroadcastList from "@/componets/broadcast/BroadcastList";
import BroadcastRoundView from "@/componets/broadcast/BroadcastRoundView";
import { BroadcastEntry } from "@/libs/lichess/broadcast";

export default function BroadcastClient() {
  usePageReady();
  const [entry, setEntry] = useState<BroadcastEntry | null>(null);

  return entry ? (
    <BroadcastRoundView entry={entry} onBack={() => setEntry(null)} />
  ) : (
    <BroadcastList onSelect={setEntry} />
  );
}
