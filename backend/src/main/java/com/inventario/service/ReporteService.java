package com.inventario.service;

import com.inventario.dto.DashboardDTO;
import com.inventario.dto.InventarioPorCategoriaDTO;
import com.inventario.dto.ProductoDTO;
import com.inventario.dto.ProductoMasVendidoDTO;
import com.inventario.dto.ReporteInventarioDTO;
import com.inventario.dto.ReporteVentasDTO;
import com.inventario.dto.VentaDTO;
import com.inventario.dto.VentaDiariaDTO;
import com.inventario.entity.Producto;
import com.inventario.repository.CategoriaRepository;
import com.inventario.repository.DetalleVentaRepository;
import com.inventario.repository.ProductoRepository;
import com.inventario.repository.VentaRepository;
import com.inventario.util.PdfGenerator;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.IOException;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ReporteService {

    private final ProductoRepository productoRepository;
    private final VentaRepository ventaRepository;
    private final DetalleVentaRepository detalleVentaRepository;
    private final CategoriaRepository categoriaRepository;
    private final PdfGenerator pdfGenerator;

    public DashboardDTO obtenerDashboard() {
        long totalProductos = productoRepository.count();
        long productosStockBajo = productoRepository.countProductosStockBajo();
        long productosAgotados = productoRepository.countProductosAgotados();

        Long ventasHoy = ventaRepository.countVentasHoy();
        BigDecimal totalVentasHoy = ventaRepository.sumTotalVentasHoy();

        LocalDateTime inicioSemana = LocalDate.now().minusDays(7).atStartOfDay();
        LocalDateTime ahora = LocalDateTime.now();
        BigDecimal totalVentasSemana = ventaRepository.sumTotalVentasByFecha(inicioSemana, ahora);

        LocalDateTime inicioMes = LocalDate.now().withDayOfMonth(1).atStartOfDay();
        BigDecimal totalVentasMes = ventaRepository.sumTotalVentasByFecha(inicioMes, ahora);

        BigDecimal valorInventario = obtenerValorInventarioCompra();

        LocalDateTime hace30Dias = LocalDateTime.now().minusDays(30);
        List<ProductoMasVendidoDTO> productosMasVendidos = detalleVentaRepository
                .findProductosMasVendidosPorPeriodo(hace30Dias, LocalDateTime.now())
                .stream()
                .limit(5)
                .map(obj -> ProductoMasVendidoDTO.builder()
                        .codigoBarras((String) obj[0])
                        .nombre((String) obj[1])
                        .cantidadVendida(((Number) obj[2]).longValue())
                        .build())
                .collect(Collectors.toList());

        List<ProductoDTO> productosStockCritico = productoRepository.findProductosStockBajo()
                .stream()
                .limit(10)
                .map(this::convertirProductoADTO)
                .collect(Collectors.toList());

        return DashboardDTO.builder()
                .totalProductos(totalProductos)
                .productosStockBajo(productosStockBajo)
                .productosAgotados(productosAgotados)
                .ventasHoy(ventasHoy != null ? ventasHoy : 0L)
                .totalVentasHoy(totalVentasHoy != null ? totalVentasHoy : BigDecimal.ZERO)
                .totalVentasSemana(totalVentasSemana != null ? totalVentasSemana : BigDecimal.ZERO)
                .totalVentasMes(totalVentasMes != null ? totalVentasMes : BigDecimal.ZERO)
                .valorInventario(valorInventario)
                .productosMasVendidos(productosMasVendidos)
                .productosStockCritico(productosStockCritico)
                .build();
    }

    public ReporteInventarioDTO generarReporteInventario() {
        List<Producto> productos = productoRepository.findByActivoTrue();

        long totalProductos = productos.size();
        long productosConStock = productos.stream().filter(p -> p.getStockActual() > 0).count();
        long productosAgotados = productos.stream().filter(p -> p.getStockActual() == 0).count();
        long productosStockBajo = productos.stream().filter(Producto::isStockBajo).count();

        BigDecimal valorTotal = productos.stream()
                .map(p -> {
                    BigDecimal base = p.getPrecioCompra() != null ? p.getPrecioCompra() : BigDecimal.ZERO;
                    return base.multiply(BigDecimal.valueOf(p.getStockActual()));
                })
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        List<InventarioPorCategoriaDTO> inventarioPorCategoria = categoriaRepository.findByActivoTrue()
                .stream()
                .map(cat -> {
                    List<Producto> productosCategoria = productos.stream()
                            .filter(p -> p.getCategoria() != null && p.getCategoria().getId().equals(cat.getId()))
                            .collect(Collectors.toList());

                    long cantidadProductos = productosCategoria.size();
                    long totalUnidades = productosCategoria.stream().mapToLong(Producto::getStockActual).sum();
                    BigDecimal valorCategoria = productosCategoria.stream()
                            .map(p -> {
                                BigDecimal base = p.getPrecioCompra() != null ? p.getPrecioCompra() : BigDecimal.ZERO;
                                return base.multiply(BigDecimal.valueOf(p.getStockActual()));
                            })
                            .reduce(BigDecimal.ZERO, BigDecimal::add);

                    return InventarioPorCategoriaDTO.builder()
                            .categoriaId(cat.getId())
                            .categoriaNombre(cat.getNombre())
                            .cantidadProductos(cantidadProductos)
                            .totalUnidades(totalUnidades)
                            .valorTotal(valorCategoria)
                            .build();
                })
                .filter(inv -> inv.getCantidadProductos() > 0)
                .collect(Collectors.toList());

        return ReporteInventarioDTO.builder()
                .totalProductos(totalProductos)
                .productosConStock(productosConStock)
                .productosAgotados(productosAgotados)
                .productosStockBajo(productosStockBajo)
                .valorTotalInventario(valorTotal)
                .inventarioPorCategoria(inventarioPorCategoria)
                .build();
    }

    public ReporteVentasDTO generarReporteVentas(LocalDate fechaInicio, LocalDate fechaFin) {
        LocalDateTime inicio = fechaInicio.atStartOfDay();
        LocalDateTime fin = fechaFin.atTime(LocalTime.MAX);

        BigDecimal totalVentas = ventaRepository.sumTotalVentasByFecha(inicio, fin);
        if (totalVentas == null) {
            totalVentas = BigDecimal.ZERO;
        }

        List<VentaDiariaDTO> ventasDiarias = obtenerVentasPorDia(fechaInicio, fechaFin);

        long cantidadVentas = ventaRepository.findByFechaHoraBetween(inicio, fin).size();

        List<ProductoMasVendidoDTO> productosMasVendidos = obtenerTopProductos(fechaInicio, fechaFin);

        long cantidadProductosVendidos = productosMasVendidos.stream()
                .mapToLong(ProductoMasVendidoDTO::getCantidadVendida)
                .sum();

        BigDecimal promedioVenta = cantidadVentas > 0
                ? totalVentas.divide(BigDecimal.valueOf(cantidadVentas), 2, RoundingMode.HALF_UP)
                : BigDecimal.ZERO;

        return ReporteVentasDTO.builder()
                .fechaInicio(fechaInicio)
                .fechaFin(fechaFin)
                .totalVentas(totalVentas)
                .cantidadVentas(cantidadVentas)
                .cantidadProductosVendidos(cantidadProductosVendidos)
                .promedioVenta(promedioVenta)
                .ventasDiarias(ventasDiarias)
                .productosMasVendidos(productosMasVendidos)
                .build();
    }

    public List<VentaDiariaDTO> obtenerVentasPorDia(LocalDate desde, LocalDate hasta) {
        LocalDateTime inicio = desde.atStartOfDay();
        LocalDateTime fin = hasta.atTime(LocalTime.MAX);
        return ventaRepository.getVentasDiarias(inicio, fin).stream()
                .map(obj -> VentaDiariaDTO.builder()
                        .fecha(((java.sql.Date) obj[0]).toLocalDate())
                        .total((BigDecimal) obj[1])
                        .cantidadVentas(1L)
                        .build())
                .collect(Collectors.toList());
    }

    public List<ProductoMasVendidoDTO> obtenerTopProductos(LocalDate desde, LocalDate hasta) {
        LocalDateTime inicio = desde.atStartOfDay();
        LocalDateTime fin = hasta.atTime(LocalTime.MAX);
        return detalleVentaRepository.findProductosMasVendidosPorPeriodo(inicio, fin).stream()
                .limit(10)
                .map(obj -> ProductoMasVendidoDTO.builder()
                        .codigoBarras((String) obj[0])
                        .nombre((String) obj[1])
                        .cantidadVendida(((Number) obj[2]).longValue())
                        .build())
                .collect(Collectors.toList());
    }

    public BigDecimal obtenerValorInventarioCompra() {
        return productoRepository.findByActivoTrue().stream()
                .map(p -> {
                    BigDecimal base = p.getPrecioCompra() != null ? p.getPrecioCompra() : BigDecimal.ZERO;
                    return base.multiply(BigDecimal.valueOf(p.getStockActual()));
                })
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    public byte[] generarPdfInventario() throws IOException {
        List<ProductoDTO> productos = productoRepository.findByActivoTrue().stream()
                .map(this::convertirProductoADTO)
                .collect(Collectors.toList());
        ReporteInventarioDTO resumen = generarReporteInventario();
        return pdfGenerator.generarReporteInventario(productos, resumen);
    }

    public byte[] generarPdfVentas(LocalDate fechaInicio, LocalDate fechaFin) throws IOException {
        ReporteVentasDTO reporte = generarReporteVentas(fechaInicio, fechaFin);
        return pdfGenerator.generarReporteVentas(reporte);
    }

    public byte[] generarPdfTicketVenta(VentaDTO venta) throws IOException {
        return pdfGenerator.generarTicketVenta(venta);
    }

    private ProductoDTO convertirProductoADTO(Producto producto) {
        ProductoDTO dto = ProductoDTO.builder()
                .codigoBarras(producto.getCodigoBarras())
                .codigoInterno(producto.getCodigoInterno())
                .nombre(producto.getNombre())
                .descripcion(producto.getDescripcion())
                .marca(producto.getMarca())
                .modeloCompatible(producto.getModeloCompatible())
                .modelosCompatibles(producto.getModelosCompatibles())
                .precioVenta(producto.getPrecioVenta())
                .precioCompra(producto.getPrecioCompra())
                .unidad(producto.getUnidad())
                .stockActual(producto.getStockActual())
                .stockMinimo(producto.getStockMinimo())
                .fechaIngreso(producto.getFechaIngreso())
                .fechaUltimaVenta(producto.getFechaUltimaVenta())
                .ubicacion(producto.getUbicacion())
                .imagenUrl(producto.getImagenUrl())
                .activo(producto.getActivo())
                .stockBajo(producto.isStockBajo())
                .agotado(producto.isAgotado())
                .build();

        if (producto.getCategoria() != null) {
            dto.setCategoriaId(producto.getCategoria().getId());
            dto.setCategoriaNombre(producto.getCategoria().getNombre());
        }

        if (producto.getProveedor() != null) {
            dto.setProveedorId(producto.getProveedor().getId());
            dto.setProveedorNombre(producto.getProveedor().getNombre());
        }

        return dto;
    }
}
