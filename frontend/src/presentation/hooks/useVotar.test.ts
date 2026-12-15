import { describe, it, expect, vi, beforeEach } from "vitest";
import type { Mock } from "vitest";
import React, { type ReactNode } from "react";
import { renderHook, act, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useVotar } from "@/presentation/hooks/useVotar";
import { makeRegistrarVotoUseCase } from "@/app/factories/VotoFactory";
import { Voto } from "@/core/entities/Voto";

vi.mock("@/app/factories/VotoFactory", () => ({
  makeRegistrarVotoUseCase: vi.fn(),
}));

describe("useVotar", () => {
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
    (makeRegistrarVotoUseCase as Mock).mockReturnValue({
      execute: mockExecute,
    });
  });

  it("deve repassar sessaoId, associadoId e decisao para o UseCase e atualizar o estado da mutação", async () => {
    // Arrange
    const mockVoto = new Voto("voto-55", new Date());
    mockExecute.mockResolvedValue(mockVoto);
    const wrapper = createWrapper();

    // Act
    const { result } = renderHook(() => useVotar(), { wrapper });

    await act(async () => {
      await result.current.mutateAsync({
        sessaoId: "sessao-1",
        associadoId: "assoc-1",
        decisao: "SIM",
      });
    });

    // Assert
    expect(mockExecute).toHaveBeenCalledTimes(1);
    expect(mockExecute).toHaveBeenCalledWith("sessao-1", "assoc-1", "SIM");
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toBe(mockVoto);
  });
});
