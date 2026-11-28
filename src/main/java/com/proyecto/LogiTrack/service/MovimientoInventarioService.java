
package com.proyecto.LogiTrack.service;

import com.proyecto.LogiTrack.dto.response.KardexDtoResponse;
import com.proyecto.LogiTrack.dto.request.MovimientoInventarioDtoRequest;
import com.proyecto.LogiTrack.dto.response.MovimientoInventarioDtoResponse;
import com.proyecto.LogiTrack.model.TipoMovimiento;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

public interface MovimientoInventarioService {

    List<KardexDtoResponse> consultarKardex(Integer bodegaId, Integer productoId);

    MovimientoInventarioDtoResponse registrar(MovimientoInventarioDtoRequest dto, String correo);

    List<MovimientoInventarioDtoResponse> listar();

    MovimientoInventarioDtoResponse buscarId(Integer id);

    List<MovimientoInventarioDtoResponse> listarPorUsuario(Integer usuarioId);

    List<MovimientoInventarioDtoResponse> listarPorTipo(TipoMovimiento tipo);

    List<MovimientoInventarioDtoResponse> listarPorFechas(
            LocalDateTime fechaInicio,
            LocalDateTime fechaFin
    );

    List<MovimientoInventarioDtoResponse> listarRecientes();

    Map<String, Long> reporteMovimientos();

}
