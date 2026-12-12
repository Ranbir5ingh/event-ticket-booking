import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

let user: { id: string; email: string; role: "USER" | "ADMIN" } | null = null;
let pathname = "/";
const logout = vi.fn();
const push = vi.fn();
vi.mock("next/navigation", () => ({ usePathname: () => pathname, useRouter: () => ({ push }) }));
vi.mock("@/context/AuthContext", () => ({ useAuth: () => ({ user, logout }) }));
import Navbar, { visibleLinks } from "./Navbar";

beforeEach(() => { user = null; pathname = "/"; logout.mockClear(); push.mockClear(); });

describe("Navbar", () => {
  it("is a single bar: one banner, one navigation landmark", () => {
    render(<Navbar />);
    expect(screen.getAllByRole("banner")).toHaveLength(1);
    expect(screen.getAllByRole("navigation")).toHaveLength(1);
  });

  it("signed out: logo home link and Sign in only — no decorative Events pill", () => {
    render(<Navbar />);
    expect(screen.getByRole("link", { name: /eventhub — home/i })).toHaveAttribute("href", "/");
    expect(screen.getByRole("link", { name: "Sign in" })).toHaveAttribute("href", "/login");
    expect(screen.queryByRole("link", { name: "Events" })).toBeNull();
    expect(screen.queryByRole("link", { name: "My Bookings" })).toBeNull();
    expect(screen.queryByRole("button", { name: /open menu/i })).toBeNull();
  });

  it("does not repeat the page's own action: /login offers Create account instead of Sign in", () => {
    pathname = "/login";
    render(<Navbar />);
    expect(screen.queryByRole("link", { name: "Sign in" })).toBeNull();
    expect(screen.getByRole("link", { name: "Create account" })).toHaveAttribute("href", "/register");
  });

  it("renders the real logo image", () => {
    const { container } = render(<Navbar />);
    expect(container.querySelector('img[src="/brand/logo-192.png"]')).not.toBeNull();
  });

  it("signed in: links are real and the current page is marked", () => {
    user = { id: "1", email: "user@eventhub.dev", role: "USER" };
    pathname = "/bookings";
    render(<Navbar />);
    const mine = screen.getByRole("link", { name: "My Bookings" });
    expect(mine).toHaveAttribute("href", "/bookings");
    expect(mine).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Events" })).not.toHaveAttribute("aria-current");
    expect(screen.queryByRole("link", { name: "Admin" })).toBeNull();
  });

  it("only admins get the Admin link", () => {
    expect(visibleLinks({ role: "USER" }).map((l) => l.label)).toEqual(["Events", "My Bookings"]);
    expect(visibleLinks({ role: "ADMIN" }).map((l) => l.label)).toEqual(["Events", "My Bookings", "Admin"]);
    expect(visibleLinks(null)).toEqual([]);
  });

  it("mobile menu toggles, lists the links and closes on Escape", async () => {
    user = { id: "1", email: "admin@eventhub.dev", role: "ADMIN" };
    render(<Navbar />);
    const toggle = screen.getByRole("button", { name: /open menu/i });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(toggle);
    const menu = document.getElementById("mobile-menu")!;
    expect(within(menu).getByRole("link", { name: "Admin" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /close menu/i })).toHaveAttribute("aria-expanded", "true");
    await userEvent.keyboard("{Escape}");
    await vi.waitFor(() => expect(document.getElementById("mobile-menu")).toBeNull());
  });

  it("logs out and returns home", async () => {
    user = { id: "1", email: "user@eventhub.dev", role: "USER" };
    render(<Navbar />);
    await userEvent.click(screen.getByRole("button", { name: /open menu/i }));
    await userEvent.click(within(document.getElementById("mobile-menu")!).getByRole("button", { name: "Log out" }));
    expect(logout).toHaveBeenCalled();
    expect(push).toHaveBeenCalledWith("/");
  });
});
