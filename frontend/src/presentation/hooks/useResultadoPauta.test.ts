import { describe, it, expect, vi, beforeEach } from "vitest";
import type { Mock } from "vitest";
import React, { type ReactNode } from "react";
import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useResultadoPauta } from "@/presentation/hooks/useResultadoPauta";
import { makeObterResultadoUseCase } from "@/app/factories/ResultadoFactory";
import { Resultado } from "@/core/entities/Resultado";

vi.mock("@/app/factories/ResultadoFactory", () => ({
  makeObterResultadoUseCase: vi.fn(),
}));

describe("useResultadoPauta", () => {
  const mockExecute = vi.fn();

  const createWrapper = () => {
    const queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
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
    (makeObterResultadoUseCase as Mock).mockReturnValue({
      execute: mockExecute,
    });
  });

  it("deve buscar o resultado da pauta através do UseCase", async () => {
    // Arrange
    const pautaId = "pauta-88";
    const mockResultado = new Resultado(
      pautaId,
      "sessao-1",
      30,
      10,
      "APROVADA",
    );
    mockExecute.mockResolvedValue(mockResultado);
    const wrapper = createWrapper();

    // Act
    const { result } = renderHook(() => useResultadoPauta(pautaId), {
      wrapper,
    });

    // Assert
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(mockExecute).toHaveBeenCalledTimes(1);
    expect(mockExecute).toHaveBeenCalledWith(pautaId);
    expect(result.current.data).toBe(mockResultado);
  });
});
