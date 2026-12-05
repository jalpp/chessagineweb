import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";

import IntegrationSettings from "@/componets/tabs/IntegrationSetting";

jest.mock("@/componets/lichess/LichessConnectButton", () => ({
  __esModule: true,
  default: () => <div data-testid="lichess-connect" />,
}));

it.each([
  ["OpenRouter API Key", "sk-or-..."],
  ["Anthropic API Key", "your own claude key."],
  ["Google Gemini API Key", "your own gemini key"],
])("shows the %s field without requiring an account", (label, placeholder) => {
  render(<IntegrationSettings />);

  expect(screen.getByText(label)).toBeInTheDocument();
  expect(screen.getByPlaceholderText(placeholder)).toBeEnabled();
});

it("shows local chess integration fields without requiring an account", () => {
  render(<IntegrationSettings />);

  expect(screen.getByText("ChessboardMagic API Token")).toBeInTheDocument();
  expect(screen.getByText("ChessDojo API Token")).toBeInTheDocument();
  expect(screen.getAllByPlaceholderText("enter your token")).toHaveLength(2);
});

it("offers the Lichess integration without an account gate", () => {
  render(<IntegrationSettings />);

  expect(screen.getByTestId("lichess-connect")).toBeInTheDocument();
  expect(screen.queryByText(/sign in/i)).not.toBeInTheDocument();
});
