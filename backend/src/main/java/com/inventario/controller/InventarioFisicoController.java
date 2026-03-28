package com.inventario.controller;

import com.inventario.dto.InventarioFisicoItemDTO;
import com.inventario.dto.InventarioFisicoResumenDTO;
import com.inventario.dto.InventarioFisicoResumenItemDTO;
import com.inventario.service.InventarioFisicoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/inventario-fisico")
@RequiredArgsConstructor
@Tag(name = "Inventario Fisico", description = "Conteo fisico de inventario")
public class InventarioFisicoController {

    private final InventarioFisicoService inventarioFisicoService;

    @PostMapping("/sesion")
    @Operation(summary = "Crear una nueva sesion de inventario fisico")
    public ResponseEntity<Map<String, String>> crearSesion() {
        return ResponseEntity.ok(Map.of("sesionId", inventarioFisicoService.crearSesion()));
    }

    @PostMapping("/item")
    @Operation(summary = "Registrar un item contado en inventario fisico")
    public ResponseEntity<InventarioFisicoResumenItemDTO> registrarItem(@Valid @RequestBody InventarioFisicoItemDTO dto) {
        return ResponseEntity.ok(inventarioFisicoService.registrarItem(dto));
    }

    @GetMapping("/sesion/{id}/resumen")
    @Operation(summary = "Obtener resumen de una sesion")
    public ResponseEntity<InventarioFisicoResumenDTO> obtenerResumen(@PathVariable("id") String sesionId) {
        return ResponseEntity.ok(inventarioFisicoService.obtenerResumen(sesionId));
    }
}
