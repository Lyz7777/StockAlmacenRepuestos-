package com.inventario.dto;

import lombok.*;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class InventarioPorCategoriaDTO {

    private Long categoriaId;
    private String categoriaNombre;
    private Long cantidadProductos;
    private Long totalUnidades;
    private BigDecimal valorTotal;
}

