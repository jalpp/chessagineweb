import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import SideNav from "@/componets/SideNav";

const mockPush = jest.fn();

jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
  usePathname: () => "/game",
}));
jest.mock("@/context/NavigationContext", () => ({
  useNavigation: () => ({ startNavigation: jest.fn() }),
}));
jest.mock("@/context/LichessGuardContext", () => ({
  useLichessGuard: () => ({ requestNavigation: () => true }),
}));

it("links to the broadcasts page", async () => {
  render(<SideNav />);
  await userEvent.click(screen.getByLabelText("Broadcasts"));
  expect(mockPush).toHaveBeenCalledWith("/broadcast");
});
