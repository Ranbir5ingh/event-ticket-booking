import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ConfirmDialog from "./ConfirmDialog";

describe("ConfirmDialog", () => {
  it("is hidden when closed", () => {
    render(<ConfirmDialog open={false} title="Delete?" body="Gone forever." onConfirm={() => {}} onCancel={() => {}} />);
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
  });

  it("asks for confirmation and runs the chosen action", async () => {
    const onConfirm = vi.fn();
    const onCancel = vi.fn();
    render(<ConfirmDialog open title="Cancel booking?" body="Seats go back to the pool." confirmLabel="Cancel booking" risk onConfirm={onConfirm} onCancel={onCancel} />);
    expect(screen.getByRole("alertdialog")).toHaveAccessibleName("Cancel booking?");
    await userEvent.click(screen.getByRole("button", { name: "Keep it" }));
    expect(onCancel).toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "Cancel booking" }));
    expect(onConfirm).toHaveBeenCalled();
  });
});
