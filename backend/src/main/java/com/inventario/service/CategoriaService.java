package com.inventario.service;

import com.inventario.dto.CategoriaDTO;
import com.inventario.entity.Categoria;
import com.inventario.exception.DuplicateResourceException;
import com.inventario.exception.ResourceNotFoundException;
import com.inventario.repository.CategoriaRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class CategoriaService {

	private final CategoriaRepository categoriaRepository;

	public List<CategoriaDTO> listarTodas() {
		return categoriaRepository.findByActivoTrue().stream()
				.map(this::convertirADTO)
				.collect(Collectors.toList());
	}

	public CategoriaDTO obtenerPorId(Long id) {
		Categoria categoria = categoriaRepository.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("Categoría", "id", id));
		return convertirADTO(categoria);
	}

	public CategoriaDTO crear(CategoriaDTO dto) {
		if (categoriaRepository.existsByNombreIgnoreCase(dto.getNombre())) {
			throw new DuplicateResourceException("Categoría", "nombre", dto.getNombre());
		}

		Categoria categoria = Categoria.builder()
				.nombre(dto.getNombre())
				.descripcion(dto.getDescripcion())
				.activo(true)
				.build();

		categoria = categoriaRepository.save(categoria);
		return convertirADTO(categoria);
	}

	public CategoriaDTO actualizar(Long id, CategoriaDTO dto) {
		Categoria categoria = categoriaRepository.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("Categoría", "id", id));

		categoriaRepository.findByNombreIgnoreCase(dto.getNombre())
				.ifPresent(c -> {
					if (!c.getId().equals(id)) {
						throw new DuplicateResourceException("Categoría", "nombre", dto.getNombre());
					}
				});

		categoria.setNombre(dto.getNombre());
		categoria.setDescripcion(dto.getDescripcion());

		categoria = categoriaRepository.save(categoria);
		return convertirADTO(categoria);
	}

	public void eliminar(Long id) {
		Categoria categoria = categoriaRepository.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("Categoría", "id", id));

		categoria.setActivo(false);
		categoriaRepository.save(categoria);
	}

	public List<CategoriaDTO> buscarPorNombre(String nombre) {
		return categoriaRepository.buscarPorNombre(nombre).stream()
				.map(this::convertirADTO)
				.collect(Collectors.toList());
	}

	private CategoriaDTO convertirADTO(Categoria categoria) {
		return CategoriaDTO.builder()
				.id(categoria.getId())
				.nombre(categoria.getNombre())
				.descripcion(categoria.getDescripcion())
				.activo(categoria.getActivo())
				.cantidadProductos((long) categoria.getProductos().size())
				.build();
	}
}
