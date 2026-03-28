package com.inventario.dto;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.util.List;

@Data
@Builder
public class InventarioFisicoResumenDTO {
    private String sesionId;
    private long totalContados;
    private long totalPendientes;
    private BigDecimal totalDiferenciaCosto;
    private List<InventarioFisicoResumenItemDTO> items;
}
