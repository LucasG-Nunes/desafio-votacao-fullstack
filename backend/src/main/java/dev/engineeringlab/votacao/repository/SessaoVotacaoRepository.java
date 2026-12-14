package dev.engineeringlab.votacao.repository;

import dev.engineeringlab.votacao.domain.SessaoVotacao;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface SessaoVotacaoRepository extends JpaRepository<SessaoVotacao, UUID> {

    Optional<SessaoVotacao> findByPautaId(UUID pautaId);
    Optional<SessaoVotacao> findFirstByPautaId(UUID pautaId);
}
