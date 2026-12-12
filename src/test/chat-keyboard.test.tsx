import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { UploadPopover } from "@/components/digiflex/UploadPopover";

afterEach(cleanup);

describe("Chat attachment keyboard navigation", () => {
  it("moves between attachment sources with arrow keys", async () => {
    render(<UploadPopover documents={[]} tasks={[]} onUploadFiles={vi.fn()} onAttachSpaceFile={vi.fn()} onPickTask={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "Attach" }));
    const device = screen.getByRole("tab", { name: "💻 From Device" });
    device.focus();
    fireEvent.keyDown(device, { key: "ArrowRight" });
    const space = screen.getByRole("tab", { name: "🗂️ From Space" });
    await waitFor(() => expect(space).toHaveFocus());
    expect(space).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tabpanel")).toHaveTextContent("No files in Space yet");
  });

  it("closes on Escape and restores focus to Attach", async () => {
    render(<UploadPopover documents={[]} tasks={[]} onUploadFiles={vi.fn()} onAttachSpaceFile={vi.fn()} onPickTask={vi.fn()} />);
    const attach = screen.getByRole("button", { name: "Attach" });
    attach.focus();
    fireEvent.click(attach);
    await waitFor(() => expect(screen.getByRole("tab", { name: "💻 From Device" })).toHaveFocus());
    fireEvent.keyDown(document.activeElement ?? document.body, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await waitFor(() => expect(attach).toHaveFocus());
  });
});