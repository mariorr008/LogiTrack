
package com.proyecto.LogiTrack.service;

import com.proyecto.LogiTrack.dto.response.OpcionDtoResponse;
import com.proyecto.LogiTrack.dto.request.LoginRequest;
import com.proyecto.LogiTrack.dto.request.RegistroRequest;
import com.proyecto.LogiTrack.dto.response.LoginResponse;
import com.proyecto.LogiTrack.dto.response.EmpleadoDtoResponse;
import java.util.List;

public interface AuthService {

    LoginResponse iniciarSesion(LoginRequest request);

    void registrarEmpleado(RegistroRequest request);

    List<EmpleadoDtoResponse> listarEmpleadosPendientes();

    List<EmpleadoDtoResponse> listarEmpleados();
    void desactivarEmpleado(Integer id);
    void reactivarEmpleado(Integer id);
    void rechazarSolicitud(Integer id);

    void activarEmpleado(Integer id);

    List<OpcionDtoResponse> responsablesActivos();
    List<OpcionDtoResponse> encargadosActivos();
}
