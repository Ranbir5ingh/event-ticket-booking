import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { EventItem } from "@/lib/api";

vi.mock("@/lib/api", async (orig) => {
  const actual = await orig<typeof import("@/lib/api")>();
  return { ...actual, api: { ...actual.api, book: vi.fn() } };
});
import { api, ApiError } from "@/lib/api";
import BookingModal from "./BookingModal";

const ev: EventItem = {
  id: "e1", name: "Jazz Night", eventCode: "JAZZ1", venue: "Blue Hall", category: "concert",
  description: null, dateTime: new Date(Date.now() + 86_400_000).toISOString(),
  price: 500, totalSeats: 100, seatsAvailable: 5,
};
const bookMock = vi.mocked(api.book);

function setup() {
  const onClose = vi.fn();
  const onBooked = vi.fn();
  render(<BookingModal ev={ev} onClose={onClose} onBooked={onBooked} />);
  return { onClose, onBooked, input: screen.getByLabelText(/number of tickets/i) };
}

describe("BookingModal validation", () => {
  beforeEach(() => bookMock.mockReset());

  it("starts at one ticket with the matching total", () => {
    const { input } = setup();
    expect(input).toHaveValue(1);
    expect(screen.getByText("₹500")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /confirm booking/i })).toBeEnabled();
  });

  it("blocks zero tickets with a clear message", async () => {
    const { input } = setup();
    await userEvent.clear(input);
    await userEvent.type(input, "0");
    expect(screen.getByRole("alert")).toHaveTextContent(/at least 1/i);
    expect(screen.getByRole("button", { name: /confirm booking/i })).toBeDisabled();
  });

  it("blocks more tickets than seats available", async () => {
    const { input } = setup();
    await userEvent.clear(input);
    await userEvent.type(input, "9");
    expect(screen.getByRole("alert")).toHaveTextContent(/only 5/i);
    expect(screen.getByRole("button", { name: /confirm booking/i })).toBeDisabled();
    expect(bookMock).not.toHaveBeenCalled();
  });

  it("blocks an empty field", async () => {
    const { input } = setup();
    await userEvent.clear(input);
    expect(screen.getByRole("alert")).toHaveTextContent(/whole number/i);
    expect(screen.getByRole("button", { name: /confirm booking/i })).toBeDisabled();
  });

  it("updates the total and books the chosen number of tickets", async () => {
    bookMock.mockResolvedValue({} as never);
    setup();
    await userEvent.click(screen.getByRole("button", { name: /increase/i }));
    expect(screen.getByText("₹1000")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /confirm booking/i }));
    expect(bookMock).toHaveBeenCalledWith("e1", 2);
    expect(await screen.findByText(/booking confirmed/i)).toBeInTheDocument();
  });

  it("does not confirm when the server rejects the booking", async () => {
    // vitest's vi.fn() derives an extra promise from rejected results, which surfaces as an
    // unhandled rejection. Use a plain function so only the component observes the rejection.
    const original = api.book;
    const calls: unknown[][] = [];
    api.book = ((...args: unknown[]) => {
      calls.push(args);
      return Promise.reject(new ApiError(400, "VALIDATION", "Not enough seats"));
    }) as typeof api.book;
    try {
      setup();
      await userEvent.click(screen.getByRole("button", { name: /confirm booking/i }));
      await waitFor(() => expect(screen.getByRole("button", { name: /confirm booking/i })).toBeEnabled());
      expect(calls).toEqual([["e1", 1]]);
      expect(screen.queryByText(/booking confirmed/i)).not.toBeInTheDocument();
    } finally {
      api.book = original;
    }
  });
});
