package dev.engineeringlab.votacao.repository;

import dev.engineeringlab.votacao.domain.Pauta;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface PautaRepository extends JpaRepository<Pauta, UUID> {
}
