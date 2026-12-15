import { describe, it, expect, vi, beforeEach } from "vitest";
import type { Mock } from "vitest";
import React, { type ReactNode } from "react";
import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { usePautaDetalhes } from "@/presentation/hooks/usePautaDetalhes";
import { makeBuscarDetalhesPautaUseCase } from "@/app/factories/PautaFactory";
import { PautaDetalhe, SessaoResumo } from "@/core/entities/PautaDetalhe";

vi.mock("@/app/factories/PautaFactory", () => ({
  makeBuscarDetalhesPautaUseCase: vi.fn(),
}));

describe("usePautaDetalhes", () => {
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
    (makeBuscarDetalhesPautaUseCase as Mock).mockReturnValue({
      execute: mockExecute,
    });
  });

  it("deve buscar os detalhes da pauta quando o ID estiver preenchido", async () => {
    // Arrange
    const pautaId = "pauta-123";
    const mockDetalhe = new PautaDetalhe(
      pautaId,
      "Pauta em Teste",
      new Date(),
      new SessaoResumo("sessao-1", true, new Date()),
    );
    mockExecute.mockResolvedValue(mockDetalhe);
    const wrapper = createWrapper();

    // Act
    const { result } = renderHook(() => usePautaDetalhes(pautaId), { wrapper });

    // Assert
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(mockExecute).toHaveBeenCalledTimes(1);
    expect(mockExecute).toHaveBeenCalledWith(pautaId);
    expect(result.current.data).toBe(mockDetalhe);
  });

  it("não deve executar a busca quando o ID for vazio (enabled: false)", async () => {
    // Arrange
    const wrapper = createWrapper();

    // Act
    const { result } = renderHook(() => usePautaDetalhes(""), { wrapper });

    // Assert
    expect(result.current.isFetching).toBe(false);
    expect(mockExecute).not.toHaveBeenCalled();
  });
});
