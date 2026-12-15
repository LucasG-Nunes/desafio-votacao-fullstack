import { describe, it, expect, vi, beforeEach } from "vitest";
import type { Mock } from "vitest";
import React, { type ReactNode } from "react";
import { renderHook, act, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useCadastrarAssociado } from "@/presentation/hooks/useCadastrarAssociado";
import { makeCadastrarAssociadoUseCase } from "@/app/factories/AssociadoFactory";
import { Associado } from "@/core/entities/Associado";

vi.mock("@/app/factories/AssociadoFactory", () => ({
  makeCadastrarAssociadoUseCase: vi.fn(),
}));

describe("useCadastrarAssociado", () => {
  const mockExecute = vi.fn();
  let queryClient: QueryClient;

  const createWrapper = () => {
    queryClient = new QueryClient({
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
    localStorage.clear();
    (makeCadastrarAssociadoUseCase as Mock).mockReturnValue({
      execute: mockExecute,
    });
  });

  it("deve cadastrar associado, atualizar localStorage e salvar em cache do react-query", async () => {
    // Arrange
    const cpf = "12345678901";
    const mockAssociado = new Associado("assoc-77", cpf);
    mockExecute.mockResolvedValue(mockAssociado);
    const wrapper = createWrapper();

    // Act
    const { result } = renderHook(() => useCadastrarAssociado(), { wrapper });

    await act(async () => {
      await result.current.mutateAsync(cpf);
    });

    // Assert
    expect(mockExecute).toHaveBeenCalledTimes(1);
    expect(mockExecute).toHaveBeenCalledWith(cpf);
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(localStorage.getItem("associadoId")).toBe("assoc-77");
    expect(queryClient.getQueryData(["associadoLogado"])).toEqual(
      mockAssociado,
    );
  });
});
