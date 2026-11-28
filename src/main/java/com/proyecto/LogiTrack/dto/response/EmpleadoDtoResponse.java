package com.proyecto.LogiTrack.dto.response;

public record EmpleadoDtoResponse(
        Integer id,
        String nombre,
        String correo,
        String telefono,
        String cedula,
        String estado
) {}