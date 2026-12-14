package dev.engineeringlab.votacao.repository;

import dev.engineeringlab.votacao.domain.Voto;
import dev.engineeringlab.votacao.dto.VotoDecisao;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface VotoRepository extends JpaRepository<Voto, UUID> {

    long countBySessaoIdAndDecisao(UUID sessaoId, VotoDecisao decisao);
}
