package com.inventario.service;

import com.inventario.dto.InventarioFisicoItemDTO;
import com.inventario.dto.InventarioFisicoResumenDTO;
import com.inventario.dto.InventarioFisicoResumenItemDTO;
import com.inventario.entity.InventarioFisico;
import com.inventario.entity.Producto;
import com.inventario.exception.ResourceNotFoundException;
import com.inventario.repository.InventarioFisicoRepository;
import com.inventario.repository.ProductoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class InventarioFisicoService {

    private final InventarioFisicoRepository inventarioFisicoRepository;
    private final ProductoRepository productoRepository;

    public String crearSesion() {
        return "INV-" + LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMddHHmmss"));
    }

    public InventarioFisicoResumenItemDTO registrarItem(InventarioFisicoItemDTO dto) {
        Producto producto = productoRepository.findById(dto.getCodigoBarras())
                .orElseThrow(() -> new ResourceNotFoundException("Producto", "codigo de barras", dto.getCodigoBarras()));

        int cantidadSistema = producto.getStockActual() != null ? producto.getStockActual() : 0;
        int diferencia = dto.getCantidadFisica() - cantidadSistema;

        InventarioFisico item = InventarioFisico.builder()
                .fechaConteo(LocalDateTime.now())
                .sesionId(dto.getSesionId())
                .producto(producto)
                .cantidadSistema(cantidadSistema)
                .cantidadFisica(dto.getCantidadFisica())
                .diferencia(diferencia)
                .observacion(dto.getObservacion())
                .build();

        inventarioFisicoRepository.save(item);

        BigDecimal precioCompra = producto.getPrecioCompra() != null ? producto.getPrecioCompra() : BigDecimal.ZERO;
        return InventarioFisicoResumenItemDTO.builder()
                .codigoBarras(producto.getCodigoBarras())
                .productoNombre(producto.getNombre())
                .cantidadSistema(cantidadSistema)
                .cantidadFisica(dto.getCantidadFisica())
                .diferencia(diferencia)
                .costoDiferencia(precioCompra.multiply(BigDecimal.valueOf(diferencia)))
                .pendiente(false)
                .observacion(dto.getObservacion())
                .build();
    }

    @Transactional(readOnly = true)
    public InventarioFisicoResumenDTO obtenerResumen(String sesionId) {
        List<InventarioFisico> contados = inventarioFisicoRepository.findBySesionIdOrderByFechaConteoAsc(sesionId);
        List<Producto> activos = productoRepository.findByActivoTrue();

        Set<String> codigosContados = contados.stream()
                .map(i -> i.getProducto().getCodigoBarras())
                .collect(Collectors.toSet());

        List<InventarioFisicoResumenItemDTO> items = new ArrayList<>();
        BigDecimal totalDiferencia = BigDecimal.ZERO;

        for (InventarioFisico item : contados) {
            BigDecimal precioCompra = item.getProducto().getPrecioCompra() != null
                    ? item.getProducto().getPrecioCompra()
                    : BigDecimal.ZERO;
            BigDecimal costoDif = precioCompra.multiply(BigDecimal.valueOf(item.getDiferencia()));
            totalDiferencia = totalDiferencia.add(costoDif);

            items.add(InventarioFisicoResumenItemDTO.builder()
                    .codigoBarras(item.getProducto().getCodigoBarras())
                    .productoNombre(item.getProducto().getNombre())
                    .cantidadSistema(item.getCantidadSistema())
                    .cantidadFisica(item.getCantidadFisica())
                    .diferencia(item.getDiferencia())
                    .costoDiferencia(costoDif)
                    .pendiente(false)
                    .observacion(item.getObservacion())
                    .build());
        }

        long pendientes = 0;
        for (Producto p : activos) {
            if (!codigosContados.contains(p.getCodigoBarras())) {
                pendientes++;
                items.add(InventarioFisicoResumenItemDTO.builder()
                        .codigoBarras(p.getCodigoBarras())
                        .productoNombre(p.getNombre())
                        .cantidadSistema(p.getStockActual())
                        .cantidadFisica(null)
                        .diferencia(null)
                        .costoDiferencia(BigDecimal.ZERO)
                        .pendiente(true)
                        .observacion("PENDIENTE")
                        .build());
            }
        }

        return InventarioFisicoResumenDTO.builder()
                .sesionId(sesionId)
                .totalContados(contados.size())
                .totalPendientes(pendientes)
                .totalDiferenciaCosto(totalDiferencia)
                .items(items)
                .build();
    }
}
