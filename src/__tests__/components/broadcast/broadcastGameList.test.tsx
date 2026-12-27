import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import BroadcastGameList from "@/componets/broadcast/BroadcastGameList";
import { makeGame } from "./fixtures";

it("shows players and result, and selects a game", async () => {
  const onSelect = jest.fn();
  const game = makeGame("a", "1. e4", { WhiteTitle: "GM", WhiteElo: "2700", Result: "1-0" });
  render(<BroadcastGameList games={[game]} onSelect={onSelect} />);

  expect(screen.getByText("1-0")).toBeInTheDocument();
  await userEvent.click(screen.getByText("GM White a 2700"));
  expect(onSelect).toHaveBeenCalledWith("a");
});

it("disables unsupported variants", () => {
  render(<BroadcastGameList games={[makeGame("a", "", { Variant: "Chess960" })]} onSelect={jest.fn()} />);
  expect(screen.getByRole("button")).toHaveAttribute("aria-disabled", "true");
  expect(screen.getByText("Chess960 not supported")).toBeInTheDocument();
});

it("shows an empty state", () => {
  render(<BroadcastGameList games={[]} onSelect={jest.fn()} />);
  expect(screen.getByText(/no games in this round/i)).toBeInTheDocument();
});
