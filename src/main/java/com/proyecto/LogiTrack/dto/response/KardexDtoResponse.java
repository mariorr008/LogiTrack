package com.proyecto.LogiTrack.dto.response;

import com.proyecto.LogiTrack.model.TipoMovimiento;
import java.time.LocalDateTime;

public record KardexDtoResponse(Integer movimientoId, LocalDateTime fecha, TipoMovimiento tipo,
                                Integer entrada, Integer salida, String registradoPor) {}
