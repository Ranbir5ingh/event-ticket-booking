import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { act, render, screen } from "@testing-library/react";
import LiveBoard from "./LiveBoard";
import type { EventItem } from "@/lib/api";

const day = 86_400_000;
const make = (code: string, seats: number, name = code): EventItem => ({
  id: code, eventCode: code, name, venue: "Hall", category: "concert",
  dateTime: new Date(Date.now() + day).toISOString(), ticketPrice: 500, seatsAvailable: seats,
});

describe("LiveBoard", () => {
  beforeEach(() => { vi.useFakeTimers(); });
  afterEach(() => { vi.useRealTimers(); });

  it("shows a live scan header and rows for upcoming events", () => {
    render(<LiveBoard events={[make("A1", 9, "Jazz"), make("A2", 80, "Rock"), make("A3", 0, "Gone")]} />);
    expect(screen.getByText(/live board/i)).toBeInTheDocument();
    expect(screen.getByText("Jazz")).toBeInTheDocument();
  });

  it("flags low stock as HIGH urgency and plenty as LOW", () => {
    render(<LiveBoard events={[make("L1", 5, "Scarce"), make("L2", 100, "Plenty")]} />);
    expect(screen.getByText("HIGH")).toBeInTheDocument();
    expect(screen.getByText("LOW")).toBeInTheDocument();
  });

  it("rotates the feed on an interval", () => {
    const many = Array.from({ length: 6 }, (_, i) => make("E" + i, 20 + i, "Show " + i));
    render(<LiveBoard events={many} />);
    expect(screen.getByText("Show 0")).toBeInTheDocument();
    act(() => { vi.advanceTimersByTime(2600); });
    expect(screen.getByText("Show 1")).toBeInTheDocument();
  });

  it("shows skeleton rows — not the empty message — while the API is loading or waking", () => {
    const { rerender } = render(<LiveBoard events={[]} status="loading" />);
    expect(screen.getByTestId("board-skeleton")).toBeInTheDocument();
    expect(screen.queryByText(/no upcoming events/i)).toBeNull();
    rerender(<LiveBoard events={[]} status="waking" />);
    expect(screen.getByText(/waking the demo server/i)).toBeInTheDocument();
    expect(screen.queryByText(/no upcoming events/i)).toBeNull();
  });

  it("says the board is empty only when the API answered with zero events", () => {
    render(<LiveBoard events={[]} status="ready" />);
    expect(screen.getByText(/no upcoming events yet/i)).toBeInTheDocument();
  });

  it("does not claim emptiness when loading failed", () => {
    render(<LiveBoard events={[]} status="error" />);
    expect(screen.getByText(/couldn't load the board/i)).toBeInTheDocument();
    expect(screen.queryByText(/no upcoming events/i)).toBeNull();
  });
});
