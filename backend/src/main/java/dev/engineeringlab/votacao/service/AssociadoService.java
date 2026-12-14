package dev.engineeringlab.votacao.service;

import dev.engineeringlab.votacao.domain.Associado;
import dev.engineeringlab.votacao.dto.request.AssociadoRequestDTO;
import dev.engineeringlab.votacao.dto.response.AssociadoResponseDTO;
import dev.engineeringlab.votacao.facade.CpfValidationFacade;
import dev.engineeringlab.votacao.repository.AssociadoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AssociadoService {

    private final AssociadoRepository repository;
    private final CpfValidationFacade cpfValidationFacade;
    public AssociadoResponseDTO criarAssociado(AssociadoRequestDTO dto){
        // aqui chamamos o facade para validar o cpf [random] para criação
        cpfValidationFacade.validarElegibilidadeVoto(dto.cpf());

        Associado associado = new Associado();
        associado.setCpf(dto.cpf());

        Associado response = repository.save(associado);

        return new AssociadoResponseDTO(
                response.getId(),
                response.getCpf()
        );
    }
}
