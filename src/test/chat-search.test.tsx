import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ChatSearchDialog } from "@/components/digiflex/ChatSearchDialog";
import { searchThreads } from "@/components/digiflex/api";

vi.mock("@/components/digiflex/api", () => ({ searchThreads: vi.fn() }));
afterEach(() => { cleanup(); vi.clearAllMocks(); });

describe("Chat search", () => {
  it.each(["title", "message"])("submits a query and opens a %s match", async (matchType) => {
    vi.mocked(searchThreads).mockResolvedValue({ results: [{ thread_id: "matched-chat", title: "Project planning", snippet: "The orchid deadline is Friday.", match_type: matchType }], hasMore: false });
    const select = vi.fn();
    render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <ChatSearchDialog onClose={vi.fn()} onSelect={select} />
    </QueryClientProvider>);
    const input = screen.getByRole("textbox", { name: "Search titles and messages" });
    fireEvent.change(input, { target: { value: " orchid " } });
    fireEvent.submit(input.closest("form")!);
    await waitFor(() => expect(searchThreads).toHaveBeenCalledWith("orchid", 0, expect.any(AbortSignal)));
    const result = await screen.findByRole("button", { name: /Project planning/ });
    fireEvent.click(result);
    expect(select).toHaveBeenCalledWith("matched-chat");
  });

  it("does not search with an empty query", () => {
    render(<QueryClientProvider client={new QueryClient()}><ChatSearchDialog onClose={vi.fn()} onSelect={vi.fn()} /></QueryClientProvider>);
    expect(searchThreads).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: /^Search$/ })).toBeDisabled();
  });
});