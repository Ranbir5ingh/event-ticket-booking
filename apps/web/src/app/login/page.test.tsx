import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

const login = vi.fn().mockResolvedValue(undefined);
const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));
vi.mock("@/context/AuthContext", () => ({ useAuth: () => ({ login }) }));
import LoginPage from "./page";

describe("Login page", () => {
  it("exposes labelled email and password fields", () => {
    render(<LoginPage />);
    expect(screen.getByLabelText("Email")).toHaveAttribute("type", "email");
    expect(screen.getByLabelText("Password")).toHaveAttribute("type", "password");
  });

  it("submits the entered credentials and goes to the dashboard", async () => {
    render(<LoginPage />);
    await userEvent.type(screen.getByLabelText("Email"), "user@eventhub.dev");
    await userEvent.type(screen.getByLabelText("Password"), "Password123");
    await userEvent.click(screen.getByRole("button", { name: "Sign in" }));
    expect(login).toHaveBeenCalledWith("user@eventhub.dev", "Password123");
    expect(push).toHaveBeenCalledWith("/");
  });

  it("fills the demo credentials with one tap and has no logo of its own", async () => {
    const { container } = render(<LoginPage />);
    await userEvent.click(screen.getByRole("button", { name: "Admin" }));
    expect(screen.getByLabelText("Email")).toHaveValue("admin@eventhub.dev");
    expect(screen.getByLabelText("Password")).toHaveValue("Password123");
    expect(container.querySelector("img")).toBeNull();
    expect(screen.queryByText("EventHub")).toBeNull();
  });
});
