"""Prueba sobre LogiTrack local con una base de pruebas.
Uso: python tests/salidas_simultaneas.py ID_BODEGA ID_PRODUCTO
Requiere LOGITRACK_TEST_TOKEN y un registro activo con exactamente 10 unidades.
Las dos peticiones escriben movimientos reales en esa base.
"""
import argparse
import json
import os
from concurrent.futures import ThreadPoolExecutor
from threading import Barrier
from urllib.error import HTTPError
from urllib.request import Request, urlopen


def request(path, payload=None):
    headers = {"Authorization": "Bearer " + os.environ["LOGITRACK_TEST_TOKEN"]}
    data = None
    if payload is not None:
        headers["Content-Type"] = "application/json"
        data = json.dumps(payload).encode()
    req = Request("http://localhost:8080" + path, data=data, headers=headers)
    try:
        with urlopen(req, timeout=20) as response:
            return response.status, json.load(response)
    except HTTPError as error:
        return error.code, json.load(error)


def run(warehouse, product):
    def stock():
        status, rows = request(f"/inventarios/bodega/{warehouse}")
        assert status == 200, (status, rows)
        return next(row["stock"] for row in rows if row["productoId"] == product)

    def movement_ids():
        status, rows = request("/movimientos/tipo/SALIDA")
        assert status == 200, (status, rows)
        return {row["id"] for row in rows if row["bodegaOrigenId"] == warehouse
                and any(item["productoId"] == product for item in row["detalles"])}

    assert stock() == 10, "La prueba requiere 10 unidades iniciales."
    before = movement_ids()
    start = Barrier(2)

    def withdraw():
        start.wait(timeout=10)
        return request("/movimientos", {"tipoMovimiento": "SALIDA", "bodegaOrigenId": warehouse,
                       "detalles": [{"productoId": product, "cantidad": 7}]})

    with ThreadPoolExecutor(max_workers=2) as executor:
        jobs = [executor.submit(withdraw) for _ in range(2)]
        results = [job.result() for job in jobs]
    assert sorted(code for code, _ in results) == [201, 400], results
    rejected = next(body for code, body in results if code == 400)
    assert "Stock insuficiente" in json.dumps(rejected), rejected
    created = next(body for code, body in results if code == 201)
    assert movement_ids() - before == {created["id"]}
    assert stock() == 3
    print("Una salida registrada, una rechazada por stock insuficiente y 3 unidades restantes.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("bodega", type=int)
    parser.add_argument("producto", type=int)
    args = parser.parse_args()
    run(args.bodega, args.producto)
