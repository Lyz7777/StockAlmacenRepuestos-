package com.inventario.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class InventarioFisicoItemDTO {

    @NotBlank
    private String sesionId;

    @NotBlank
    private String codigoBarras;

    @NotNull
    @Min(0)
    private Integer cantidadFisica;

    private String observacion;
}
