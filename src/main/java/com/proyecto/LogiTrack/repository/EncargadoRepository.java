package com.proyecto.LogiTrack.repository;

import com.proyecto.LogiTrack.model.Encargado;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.EntityGraph;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import java.util.Optional;

public interface EncargadoRepository extends JpaRepository<Encargado, Integer> {
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select e from Encargado e join fetch e.persona where e.id = :id")
    Optional<Encargado> bloquearEmpleado(Integer id);

    @EntityGraph(attributePaths = "persona")
    Optional<Encargado> findByPersona_Correo(String correo);
}