import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import BroadcastList from "@/componets/broadcast/BroadcastList";
import { fetchTopBroadcasts } from "@/libs/lichess/broadcast";
import { makeEntry } from "./fixtures";

jest.mock("@/libs/lichess/broadcast", () => ({
  ...jest.requireActual("@/libs/lichess/broadcast"),
  fetchTopBroadcasts: jest.fn(),
}));

const fetchTop = fetchTopBroadcasts as jest.Mock;
const liveEntry = makeEntry("live", { ongoing: true });

beforeEach(() => {
  fetchTop.mockReset().mockResolvedValue({
    active: [liveEntry, makeEntry("soon")],
    upcoming: [],
    past: { currentPageResults: [makeEntry("old")], nextPage: 2 },
  });
});

it("groups broadcasts and opens the selected one", async () => {
  const onSelect = jest.fn();
  render(<BroadcastList onSelect={onSelect} />);

  const live = await screen.findByRole("region", { name: "Live now" });
  expect(within(live).queryByText("Tour soon")).not.toBeInTheDocument();
  await userEvent.click(within(live).getByText("Tour live"));
  expect(onSelect).toHaveBeenCalledWith(liveEntry);
});

it("appends the next page of past broadcasts", async () => {
  render(<BroadcastList onSelect={jest.fn()} />);
  await screen.findByText("Tour old");
  fetchTop.mockResolvedValue({
    active: [], upcoming: [], past: { currentPageResults: [makeEntry("older")], nextPage: null },
  });

  await userEvent.click(screen.getByRole("button", { name: "Load more" }));

  expect(await screen.findByText("Tour older")).toBeInTheDocument();
  expect(screen.getByText("Tour old")).toBeInTheDocument();
  expect(screen.getByText("Tour live")).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Load more" })).not.toBeInTheDocument();
});

it("shows an error when Lichess fails", async () => {
  fetchTop.mockRejectedValue(new Error("Lichess is down"));
  render(<BroadcastList onSelect={jest.fn()} />);
  expect(await screen.findByText("Lichess is down")).toBeInTheDocument();
});
