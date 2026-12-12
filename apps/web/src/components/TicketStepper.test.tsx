import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import TicketStepper from "./TicketStepper";

describe("TicketStepper", () => {
  it("shows the current value", () => {
    render(<TicketStepper value={3} max={10} onChange={() => {}} />);
    expect(screen.getByLabelText(/number of tickets/i)).toHaveValue(3);
  });

  it("increments and decrements by one", async () => {
    const onChange = vi.fn();
    render(<TicketStepper value={3} max={10} onChange={onChange} />);
    await userEvent.click(screen.getByRole("button", { name: /increase/i }));
    expect(onChange).toHaveBeenLastCalledWith(4);
    await userEvent.click(screen.getByRole("button", { name: /decrease/i }));
    expect(onChange).toHaveBeenLastCalledWith(2);
  });

  it("disables decrease at 1 and increase at max", () => {
    const { rerender } = render(<TicketStepper value={1} max={5} onChange={() => {}} />);
    expect(screen.getByRole("button", { name: /decrease/i })).toBeDisabled();
    rerender(<TicketStepper value={5} max={5} onChange={() => {}} />);
    expect(screen.getByRole("button", { name: /increase/i })).toBeDisabled();
  });

  it("reports typed values as numbers", async () => {
    // The input is controlled, so drive it through real state like the modal does.
    const onChange = vi.fn();
    function Harness() {
      const [v, setV] = useState(1);
      return <TicketStepper value={v} max={10} onChange={(n) => { onChange(n); setV(n); }} />;
    }
    render(<Harness />);
    const input = screen.getByLabelText(/number of tickets/i);
    await userEvent.clear(input);
    await userEvent.type(input, "7");
    expect(onChange).toHaveBeenLastCalledWith(7);
  });

  it("flags an invalid state for assistive tech", () => {
    render(<TicketStepper value={0} max={10} onChange={() => {}} invalid />);
    expect(screen.getByLabelText(/number of tickets/i)).toHaveAttribute("aria-invalid", "true");
  });
});
