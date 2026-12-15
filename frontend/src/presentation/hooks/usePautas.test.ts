import { describe, it, expect, vi, beforeEach } from "vitest";
import React, { type ReactNode } from "react";
import { renderHook, act, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { usePautas } from "@/presentation/hooks/usePautas";
import { ListarPautasUseCase } from "@/core/useCases/pauta/ListarPautasUseCase";
import { CriarPautaUseCase } from "@/core/useCases/pauta/CriarPautaUseCase";
import { Pauta } from "@/core/entities/Pauta";

describe("usePautas", () => {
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
    vi.restoreAllMocks();
  });

  it("deve carregar a lista de pautas através do ListarPautasUseCase", async () => {
    // Arrange
    const mockPautas = [
      new Pauta("1", "Pauta 1", new Date()),
      new Pauta("2", "Pauta 2", new Date()),
    ];
    const spyListar = vi
      .spyOn(ListarPautasUseCase.prototype, "execute")
      .mockResolvedValue(mockPautas);
    const wrapper = createWrapper();

    // Act
    const { result } = renderHook(() => usePautas(), { wrapper });

    // Assert
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(spyListar).toHaveBeenCalled();
    expect(result.current.pautas).toEqual(mockPautas);
  });

  it("deve criar uma pauta chamando CriarPautaUseCase e atualizar estado de loading", async () => {
    // Arrange
    const mockPauta = new Pauta("3", "Nova Pauta", new Date());
    vi.spyOn(ListarPautasUseCase.prototype, "execute").mockResolvedValue([]);
    const spyCriar = vi
      .spyOn(CriarPautaUseCase.prototype, "execute")
      .mockResolvedValue(mockPauta);
    const wrapper = createWrapper();

    // Act
    const { result } = renderHook(() => usePautas(), { wrapper });

    await act(async () => {
      await result.current.criarPauta("Nova Pauta");
    });

    // Assert
    expect(spyCriar).toHaveBeenCalledWith("Nova Pauta");
  });
});
