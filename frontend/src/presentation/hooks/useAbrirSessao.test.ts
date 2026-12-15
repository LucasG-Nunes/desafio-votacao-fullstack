import { describe, it, expect, vi, beforeEach } from "vitest";
import type { Mock } from "vitest";
import React, { type ReactNode } from "react";
import { renderHook, act, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useAbrirSessao } from "@/presentation/hooks/useAbrirSessao";
import { makeAbrirSessaoUseCase } from "@/app/factories/SessaoFactory";
import { SessaoVotacao } from "@/core/entities/SessaoVotacao";

vi.mock("@/app/factories/SessaoFactory", () => ({
  makeAbrirSessaoUseCase: vi.fn(),
}));

describe("useAbrirSessao", () => {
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
    (makeAbrirSessaoUseCase as Mock).mockReturnValue({
      execute: mockExecute,
    });
  });

  it("deve repassar os parâmetros corretos para o UseCase e atualizar o estado da mutação", async () => {
    // Arrange
    const mockSessao = new SessaoVotacao(
      "sessao-123",
      "pauta-123",
      new Date(),
      new Date(Date.now() + 600000),
    );
    mockExecute.mockResolvedValue(mockSessao);
    const wrapper = createWrapper();

    // Act
    const { result } = renderHook(() => useAbrirSessao(), { wrapper });

    await act(async () => {
      await result.current.mutateAsync({
        pautaId: "pauta-123",
        duracaoMinutos: 10,
      });
    });

    // Assert
    expect(mockExecute).toHaveBeenCalledTimes(1);
    expect(mockExecute).toHaveBeenCalledWith("pauta-123", 10);
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toBe(mockSessao);
  });
});
