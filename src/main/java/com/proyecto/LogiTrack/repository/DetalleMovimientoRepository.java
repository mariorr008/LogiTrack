package com.proyecto.LogiTrack.repository;

import com.proyecto.LogiTrack.dto.response.KardexDtoResponse;
import com.proyecto.LogiTrack.model.DetalleMovimiento;
import org.springframework.data.jpa.repository.JpaRepository;
import com.proyecto.LogiTrack.dto.response.ProductoMasMovidoDtoResponse;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.Query;


import java.util.List;

public interface DetalleMovimientoRepository extends JpaRepository<DetalleMovimiento, Integer> {

    @Query("""
        select new com.proyecto.LogiTrack.dto.response.KardexDtoResponse(
            m.id, m.fecha, m.tipoMovimiento,
            case when destino.id = :bodegaId then d.cantidad else 0 end,
            case when origen.id = :bodegaId then d.cantidad else 0 end,
            m.usuarioResponsable.nombre)
        from DetalleMovimiento d join d.movimiento m
        left join m.bodegaOrigen origen left join m.bodegaDestino destino
        where d.producto.id = :productoId and (origen.id = :bodegaId or destino.id = :bodegaId)
        order by m.fecha desc, m.id desc
        """)
    List<KardexDtoResponse> consultarKardex(Integer bodegaId, Integer productoId);

    List<DetalleMovimiento> findByMovimientoId(Integer movimientoId);

    List<DetalleMovimiento> findByProductoId(Integer productoId);

    boolean existsByProductoId(Integer productoId);

    @Query("""
    SELECT new com.proyecto.LogiTrack.dto.response.ProductoMasMovidoDtoResponse(
        p.id,
        p.nombre,
        SUM(d.cantidad)
    )
    FROM DetalleMovimiento d
    JOIN d.producto p
    GROUP BY p.id, p.nombre
    ORDER BY SUM(d.cantidad) DESC
""")
    List<ProductoMasMovidoDtoResponse> obtenerProductosMasMovidos(
            Pageable pageable
    );

}