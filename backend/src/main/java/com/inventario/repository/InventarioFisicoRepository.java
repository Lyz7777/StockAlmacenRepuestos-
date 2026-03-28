package com.inventario.repository;

import com.inventario.entity.InventarioFisico;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface InventarioFisicoRepository extends JpaRepository<InventarioFisico, Long> {

    List<InventarioFisico> findBySesionIdOrderByFechaConteoAsc(String sesionId);
}
