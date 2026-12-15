import { describe, it, expect, vi, beforeEach } from "vitest";
import type { Mock } from "vitest";
import React, { type ReactNode } from "react";
import { renderHook, act, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useCriarPauta } from "@/presentation/hooks/useCriarPauta";
import { makeCriarPautaUseCase } from "@/app/factories/PautaFactory";
import { Pauta } from "@/core/entities/Pauta";

vi.mock("@/app/factories/PautaFactory", () => ({
  makeCriarPautaUseCase: vi.fn(),
}));

describe("useCriarPauta", () => {
  const mockExecute = vi.fn();

  const createWrapper = () => {
    const queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
        mutations: { retry: false },
      },
    });
    return ({ children }: { children: ReactNode }) =>
      React.createElement(
        QueryClientProvider,
        { client: queryClient },
        children,
      );
  };

  beforeEach(() => {
    vi.clearAllMocks();
    (makeCriarPautaUseCase as Mock).mockReturnValue({
      execute: mockExecute,
    });
  });

  it("deve repassar a descricao para o UseCase e atualizar o estado da mutação", async () => {
    // Arrange
    const descricao = "Reforma do estatuto social";
    const mockPauta = new Pauta("pauta-9", descricao, new Date());
    mockExecute.mockResolvedValue(mockPauta);
    const wrapper = createWrapper();

    // Act
    const { result } = renderHook(() => useCriarPauta(), { wrapper });

    await act(async () => {
      await result.current.mutateAsync(descricao);
    });

    // Assert
    expect(mockExecute).toHaveBeenCalledTimes(1);
    expect(mockExecute).toHaveBeenCalledWith(descricao);
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toBe(mockPauta);
  });
});
