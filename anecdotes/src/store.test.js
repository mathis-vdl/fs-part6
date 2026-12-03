import { describe, it, expect, beforeEach, vi } from "vitest";
import { renderHook, act } from '@testing-library/react'

vi.mock("./services/anecdotes", () => ({
  default: {
    getAll: vi.fn(),
    update: vi.fn(),
  },
}));

import anecdoteService from "./services/anecdotes";
import useAnecdoteStore, { useAnecdotes, useAnecdoteActions } from './store'

beforeEach(() => {
  useAnecdoteStore.setState({ anecdotes: [], filter: "" });
  vi.clearAllMocks();
});

describe("anecdote store", () => {
  it("initialize sets the anecdotes returned by the backend", async () => {
    const mockAnecdotes = [
      { id: "1", content: "First anecdote", votes: 3 },
      { id: "2", content: "Second anecdote", votes: 0 },
    ];
    anecdoteService.getAll.mockResolvedValue(mockAnecdotes);

    await useAnecdoteStore.getState().actions.initialize();

    expect(anecdoteService.getAll).toHaveBeenCalledTimes(1);
    expect(useAnecdoteStore.getState().anecdotes).toEqual(mockAnecdotes);
  });
});

describe("useAnecdotes", () => {
  it("returns the anecdotes sorted by votes", async () => {
    anecdoteService.getAll.mockResolvedValue([
      { id: "1", content: "Few votes", votes: 1 },
      { id: "2", content: "Most votes", votes: 7 },
      { id: "3", content: "No votes", votes: 0 },
      { id: "4", content: "Some votes", votes: 3 },
    ]);
    await useAnecdoteStore.getState().actions.initialize();

    const { result } = renderHook(() => useAnecdotes());

    expect(result.current.map((a) => a.content)).toEqual([
      "Most votes",
      "Some votes",
      "Few votes",
      "No votes",
    ]);
  });
  it("returns only the anecdotes matching the filter", async () => {
    anecdoteService.getAll.mockResolvedValue([
      { id: "1", content: "Untested code is broken code", votes: 3 },
      {
        id: "2",
        content: "Simplicity is the ultimate sophistication",
        votes: 5,
      },
      { id: "3", content: "Real artists ship code", votes: 7 },
    ]);
    await useAnecdoteStore.getState().actions.initialize();
    useAnecdoteStore.getState().actions.setFilter("code");

    const { result } = renderHook(() => useAnecdotes());

    expect(result.current.map((a) => a.content)).toEqual([
      "Real artists ship code",
      "Untested code is broken code",
    ]);
  });
});

describe('voting', () => {
  it('vote increases the votes of the anecdote by one', async () => {
    anecdoteService.getAll.mockResolvedValue([
      { id: '1', content: 'Voted anecdote', votes: 2 },
      { id: '2', content: 'Other anecdote', votes: 5 },
    ])
    anecdoteService.update.mockImplementation(
      async (id, anecdote) => anecdote
    )
    await useAnecdoteStore.getState().actions.initialize()

    const { result: anecdotes } = renderHook(() => useAnecdotes())
    const { result: actions } = renderHook(() => useAnecdoteActions())

    await act(async () => {
      await actions.current.vote('1')
    })

    expect(anecdoteService.update).toHaveBeenCalledWith(
      '1', { id: '1', content: 'Voted anecdote', votes: 3 }
    )
    const voted = anecdotes.current.find(a => a.id === '1')
    const other = anecdotes.current.find(a => a.id === '2')
    expect(voted.votes).toBe(3)
    expect(other.votes).toBe(5)
  })
})