package com.inventario.dto;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;

@Data
@Builder
public class InventarioFisicoResumenItemDTO {
    private String codigoBarras;
    private String productoNombre;
    private Integer cantidadSistema;
    private Integer cantidadFisica;
    private Integer diferencia;
    private BigDecimal costoDiferencia;
    private boolean pendiente;
    private String observacion;
}
