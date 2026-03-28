package com.inventario.controller;

import com.inventario.dto.DashboardDTO;
import com.inventario.dto.ProductoMasVendidoDTO;
import com.inventario.dto.ReporteInventarioDTO;
import com.inventario.dto.ReporteVentasDTO;
import com.inventario.dto.VentaDiariaDTO;
import com.inventario.service.ReporteService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.io.IOException;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/reportes")
@RequiredArgsConstructor
@Tag(name = "Reportes", description = "Generacion de reportes y dashboard")
public class ReporteController {

    private final ReporteService reporteService;

    @GetMapping("/dashboard")
    @Operation(summary = "Obtener datos del dashboard")
    public ResponseEntity<DashboardDTO> obtenerDashboard() {
        return ResponseEntity.ok(reporteService.obtenerDashboard());
    }

    @GetMapping("/inventario")
    @Operation(summary = "Generar reporte de inventario")
    public ResponseEntity<ReporteInventarioDTO> generarReporteInventario() {
        return ResponseEntity.ok(reporteService.generarReporteInventario());
    }

    @GetMapping("/ventas")
    @Operation(summary = "Generar reporte de ventas por periodo")
    public ResponseEntity<ReporteVentasDTO> generarReporteVentas(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fechaInicio,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fechaFin) {
        return ResponseEntity.ok(reporteService.generarReporteVentas(fechaInicio, fechaFin));
    }

    @GetMapping("/ventas-por-dia")
    @Operation(summary = "Obtener ventas por dia para un periodo")
    public ResponseEntity<List<VentaDiariaDTO>> ventasPorDia(
            @RequestParam("desde") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate desde,
            @RequestParam("hasta") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate hasta) {
        return ResponseEntity.ok(reporteService.obtenerVentasPorDia(desde, hasta));
    }

    @GetMapping("/top-productos")
    @Operation(summary = "Obtener top productos vendidos para un periodo")
    public ResponseEntity<List<ProductoMasVendidoDTO>> topProductos(
            @RequestParam("desde") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate desde,
            @RequestParam("hasta") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate hasta) {
        return ResponseEntity.ok(reporteService.obtenerTopProductos(desde, hasta));
    }

    @GetMapping("/valor-inventario")
    @Operation(summary = "Obtener valor total del inventario a precio de compra")
    public ResponseEntity<BigDecimal> valorInventario() {
        return ResponseEntity.ok(reporteService.obtenerValorInventarioCompra());
    }

    @GetMapping("/inventario/pdf")
    @Operation(summary = "Generar reporte de inventario en PDF")
    public ResponseEntity<byte[]> generarPdfInventario() throws IOException {
        byte[] pdf = reporteService.generarPdfInventario();

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_PDF);
        headers.setContentDispositionFormData("attachment", "reporte-inventario.pdf");

        return new ResponseEntity<>(pdf, headers, HttpStatus.OK);
    }

    @GetMapping("/ventas/pdf")
    @Operation(summary = "Generar reporte de ventas en PDF")
    public ResponseEntity<byte[]> generarPdfVentas(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fechaInicio,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fechaFin) throws IOException {
        byte[] pdf = reporteService.generarPdfVentas(fechaInicio, fechaFin);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_PDF);
        headers.setContentDispositionFormData("attachment",
                "reporte-ventas-" + fechaInicio + "-a-" + fechaFin + ".pdf");

        return new ResponseEntity<>(pdf, headers, HttpStatus.OK);
    }
}
