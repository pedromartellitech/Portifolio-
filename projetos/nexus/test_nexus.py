import os
import unittest
from uuid import uuid4
from pydantic import ValidationError
from motor import Premissas, simular


class Motor(unittest.TestCase):
    def test_saldo(self):
        a = simular(Premissas())
        self.assertEqual(a, simular(Premissas()))
        self.assertEqual(round(a["mean"][1][5] - a["mean"][0][5]), 9118)

    def test_filas(self):
        for carga in (40, 100, 180):
            for parada in (0, 1, 3):
                seq = simular(Premissas(demanda=carga, parada=parada))
                for x, y in seq["runs"]:
                    self.assertEqual(x[3]+x[4], y[3]+y[4])
                    self.assertEqual(sum(y[:3]), y[4])
                    self.assertEqual(y[5]-x[5], 25*(y[3]-x[3])-6500)

    def test_sem_mudanca(self):
        a = simular(Premissas(automacao=0, retrabalho=20, custo=0))
        self.assertEqual(a["mean"][0], a["mean"][1])

    def test_limites(self):
        for p in [dict(demanda=41), dict(custo=-1), dict(automacao=105),
                  dict(parada=2), dict(saldo=300)]:
            with self.assertRaises(ValidationError):
                Premissas(**p)


@unittest.skipUnless(os.getenv("TESTAR_BANCO") == "1", "Requer PostgreSQL")
class Integracao(unittest.TestCase):
    def test_api(self):
        from main import app, conectar
        from fastapi.testclient import TestClient
        with TestClient(app) as api:
            self.assertEqual(api.get("/saude").status_code, 200)
            self.assertIn('data-api="on"', api.get("/").text)
            self.assertEqual(api.post("/api/simular", json={"demanda":0}).status_code, 422)
            self.assertEqual(api.get("/api/cenarios/"+str(uuid4())).status_code, 404)
            p = {"reforco":20, "custo":8500}
            antes = api.post("/api/simular", json=p).json()
            resp = api.post("/api/cenarios", json=p)
            self.assertEqual(resp.status_code, 201)
            item = resp.json()["cenario"]
            try:
                self.assertIn(item, api.get("/api/cenarios").json())
                depois = api.get("/api/cenarios/"+item["id"]).json()
                self.assertEqual(antes, depois["resultado"])
                self.assertEqual(item, depois["cenario"])
            finally:
                with conectar() as db:
                    db.execute("DELETE FROM nexus_cenarios WHERE id=%s", (item["id"],))


class Previsao(unittest.TestCase):
    def test_corte_e_teste_separado(self):
        from analise import treinar
        treino = [(1, 5)] * 100 + [(10, 100)] * 100
        m = treinar(treino + [(1, 5)] * 100)
        self.assertEqual((m['limite'], m['baixo'], m['alto']), (1, 5, 100))
        self.assertEqual(m['erro'], 0)
        outro = treinar(treino + [(1, 100)] * 100)
        self.assertGreater(outro['erro'], outro['referencia'])
        self.assertEqual(outro['baixo'], m['baixo'])

    def test_sem_variacao(self):
        from analise import treinar
        m = treinar([(0, 0)] * 300)
        self.assertIsNone(m['limite'])
        self.assertEqual(m['erro'], m['referencia'])
