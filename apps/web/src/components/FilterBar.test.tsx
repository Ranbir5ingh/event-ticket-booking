import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import FilterBar from "./FilterBar";

describe("FilterBar", () => {
  it("keeps advanced date and price filters collapsed by default", () => {
    render(<FilterBar filters={{}} onChange={() => {}} onSearch={() => {}} onClear={() => {}} />);
    expect(screen.queryByLabelText("From date")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /more filters/i })).toBeInTheDocument();
  });

  it("expands the advanced row when asked", async () => {
    render(<FilterBar filters={{}} onChange={() => {}} onSearch={() => {}} onClear={() => {}} />);
    await userEvent.click(screen.getByRole("button", { name: /more filters/i }));
    expect(screen.getByLabelText("From date")).toBeInTheDocument();
    expect(screen.getByLabelText("Minimum price")).toBeInTheDocument();
  });

  it("submits a search from the compact bar", async () => {
    const onSearch = vi.fn();
    render(<FilterBar filters={{ name: "jazz" }} onChange={() => {}} onSearch={onSearch} onClear={() => {}} />);
    await userEvent.click(screen.getByRole("button", { name: /^search$/i }));
    expect(onSearch).toHaveBeenCalled();
  });
});
