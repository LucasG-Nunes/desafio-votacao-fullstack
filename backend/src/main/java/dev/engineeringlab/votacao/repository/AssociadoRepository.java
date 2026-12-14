package dev.engineeringlab.votacao.repository;

import dev.engineeringlab.votacao.domain.Associado;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface AssociadoRepository extends JpaRepository<Associado, UUID> {
}
