package com.inventario.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "inventario_fisico", indexes = {
        @Index(name = "idx_invfis_sesion", columnList = "sesionId"),
        @Index(name = "idx_invfis_fecha", columnList = "fechaConteo")
})
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class InventarioFisico {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private LocalDateTime fechaConteo;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "codigo_barras", nullable = false)
    private Producto producto;

    @Column(nullable = false)
    private Integer cantidadSistema;

    @Column(nullable = false)
    private Integer cantidadFisica;

    @Column(nullable = false)
    private Integer diferencia;

    @Column(length = 500)
    private String observacion;

    @Column(nullable = false, length = 50)
    private String sesionId;
}
