import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { EventItem } from "@/lib/api";
import EventCard from "./EventCard";

const day = 86_400_000;
const make = (over: Partial<EventItem> = {}): EventItem => ({
  id: "e1", name: "Jazz Night", eventCode: "JAZZ1", venue: "Blue Hall", category: "concert",
  description: null, dateTime: new Date(Date.now() + day).toISOString(),
  price: 500, totalSeats: 100, seatsAvailable: 60, ...over,
});

describe("EventCard", () => {
  it("shows the event details and price", () => {
    render(<EventCard ev={make()} canBook onBook={() => {}} />);
    expect(screen.getByRole("heading", { name: "Jazz Night" })).toBeInTheDocument();
    expect(screen.getByText("Blue Hall")).toBeInTheDocument();
    expect(screen.getByText("concert")).toBeInTheDocument();
    expect(screen.getByText("₹500")).toBeInTheDocument();
    expect(screen.getByText(/60 of 100 left/i)).toBeInTheDocument();
  });

  it("lets a signed-in user start a booking", async () => {
    const onBook = vi.fn();
    const ev = make();
    render(<EventCard ev={ev} canBook onBook={onBook} />);
    await userEvent.click(screen.getByRole("button", { name: /book tickets/i }));
    expect(onBook).toHaveBeenCalledWith(ev);
  });

  it("disables booking when sold out", () => {
    render(<EventCard ev={make({ seatsAvailable: 0 })} canBook onBook={() => {}} />);
    expect(screen.getByRole("button", { name: /sold out/i })).toBeDisabled();
  });

  it("disables booking once the event has started", () => {
    render(<EventCard ev={make({ dateTime: new Date(Date.now() - 1000).toISOString() })} canBook onBook={() => {}} />);
    expect(screen.getByRole("button", { name: /event started/i })).toBeDisabled();
  });

  it("asks anonymous visitors to sign in", () => {
    render(<EventCard ev={make()} canBook={false} onBook={() => {}} />);
    expect(screen.getByRole("button", { name: /sign in to book/i })).toBeDisabled();
  });

  // New behaviour: urgency cue when few seats remain.
  it("shows an 'only N left' cue when 10% or fewer seats remain", () => {
    render(<EventCard ev={make({ seatsAvailable: 8 })} canBook onBook={() => {}} />);
    expect(screen.getByText(/only 8 left/i)).toBeInTheDocument();
  });

  it("shows no urgency cue when plenty of seats remain or the event is sold out", () => {
    const { rerender } = render(<EventCard ev={make({ seatsAvailable: 60 })} canBook onBook={() => {}} />);
    expect(screen.queryByText(/only \d+ left/i)).not.toBeInTheDocument();
    rerender(<EventCard ev={make({ seatsAvailable: 0 })} canBook onBook={() => {}} />);
    expect(screen.queryByText(/only \d+ left/i)).not.toBeInTheDocument();
  });
});
