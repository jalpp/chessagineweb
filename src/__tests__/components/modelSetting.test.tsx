import React from "react";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom";

import ModelSetting from "@/componets/tabs/ModelSetting";
import { BYO_MODELS, DEFAULT_MODEL } from "@/libs/agine/modelConstants";

jest.mock("@/context/SettingContext", () => ({
  useSettings: jest.fn(),
}));

jest.mock("@/componets/lichess/LichessConnectButton", () => ({
  __esModule: true,
  default: () => <div data-testid="lichess-connect" />,
}));

// eslint-disable-next-line @typescript-eslint/no-var-requires
const { useSettings } = require("@/context/SettingContext");

function mockSettings(selectedModel: string) {
  const saveSettings = jest.fn();
  (useSettings as jest.Mock).mockReturnValue({ selectedModel, saveSettings });
  return saveSettings;
}

function findOption(model: string) {
  const listbox = screen.getByRole("listbox");
  const label = within(listbox).getByText(model, { exact: true });
  const option = label.closest('[role="option"]');
  if (!option) throw new Error(`No option ancestor found for "${model}"`);
  return option as HTMLElement;
}

beforeEach(() => {
  window.localStorage.clear();
});

afterEach(() => {
  jest.restoreAllMocks();
});

it("offers only models that require the user's own API key", async () => {
  const user = userEvent.setup();
  mockSettings(DEFAULT_MODEL);

  render(<ModelSetting />);
  await user.click(screen.getByRole("combobox"));

  for (const model of BYO_MODELS) {
    expect(findOption(model)).toBeEnabled();
  }
  expect(screen.queryByText(/paid|upgrade|free tier/i)).not.toBeInTheDocument();
});

it("requires the matching provider key before saving a model", async () => {
  const user = userEvent.setup();
  mockSettings(DEFAULT_MODEL);

  render(<ModelSetting />);
  await user.click(screen.getByRole("combobox"));
  await user.click(findOption("claude-sonnet-5"));
  await user.click(screen.getAllByRole("button", { name: /^save$/i })[0]);

  expect(
    await screen.findByText(/requires your own anthropic key/i),
  ).toBeInTheDocument();
});

it("saves a selected model when its provider key is present", async () => {
  const user = userEvent.setup();
  const saveSettings = mockSettings(DEFAULT_MODEL);
  window.localStorage.setItem("anthropic-token", JSON.stringify("sk-ant-my-own-key"));

  render(<ModelSetting />);
  await user.click(screen.getByRole("combobox"));
  await user.click(findOption("claude-sonnet-5"));
  await user.click(screen.getAllByRole("button", { name: /^save$/i })[0]);

  await waitFor(() => {
    expect(saveSettings).toHaveBeenCalledWith({ selected_model: "claude-sonnet-5" });
  });
});
