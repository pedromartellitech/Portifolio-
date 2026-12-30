"""API local para uma única instalação. PostgreSQL 16."""
import os
from contextlib import asynccontextmanager
from pathlib import Path
from uuid import UUID, uuid4

import psycopg
from psycopg.rows import dict_row
from psycopg.types.json import Jsonb
from fastapi import FastAPI, HTTPException
from fastapi.responses import HTMLResponse, JSONResponse
from starlette.middleware.trustedhost import TrustedHostMiddleware

from motor import Premissas, simular

VERSAO = "0.3.0"


def conectar():
    return psycopg.connect(os.getenv("DATABASE_URL", ""), row_factory=dict_row,
                           connect_timeout=4)


@asynccontextmanager
async def iniciar(app):
    with conectar() as db:
        db.execute("""CREATE TABLE IF NOT EXISTS nexus_cenarios (
            id uuid PRIMARY KEY, criado timestamptz NOT NULL DEFAULT now(),
            versao text NOT NULL, premissas jsonb NOT NULL, saldo double precision NOT NULL
        )""")
        db.execute("CREATE INDEX IF NOT EXISTS nexus_data ON nexus_cenarios(criado DESC)")
    yield


app = FastAPI(title="NEXUS • Simulação de operações", version=VERSAO, lifespan=iniciar)
app.add_middleware(TrustedHostMiddleware, allowed_hosts=["localhost", "127.0.0.1", "testserver"])


@app.exception_handler(psycopg.Error)
async def indisponivel(request, exc):
    return JSONResponse({"detail": "Banco de dados indisponível."}, status_code=503)


@app.get("/", response_class=HTMLResponse, include_in_schema=False)
def pagina():
    html = Path(__file__).with_name("index.html").read_text(encoding="utf-8")
    return html.replace('data-api="off"', 'data-api="on"', 1)


@app.get("/saude")
def saude():
    with conectar() as db:
        db.execute("SELECT id FROM nexus_cenarios LIMIT 1")
    return {"estado": "ok", "versao": VERSAO}


@app.post("/api/simular")
def calcular(p: Premissas):
    """Executa 300 pares sem salvar."""
    return simular(p)


@app.post("/api/cenarios", status_code=201)
def salvar(p: Premissas):
    """Calcula no servidor e salva premissas, versão e saldo médio."""
    resultado = simular(p)
    saldo = resultado["mean"][1][5] - resultado["mean"][0][5]
    with conectar() as db:
        item = db.execute("""INSERT INTO nexus_cenarios(id,versao,premissas,saldo)
            VALUES (%s,%s,%s,%s) RETURNING *""",
            (uuid4(), VERSAO, Jsonb(p.model_dump()), saldo)).fetchone()
    return {"cenario": item, "resultado": resultado}


@app.get("/api/cenarios")
def listar():
    """Lista os 20 cenários mais recentes desta instalação."""
    with conectar() as db:
        return db.execute("SELECT * FROM nexus_cenarios ORDER BY criado DESC LIMIT 20").fetchall()


@app.get("/api/cenarios/{identificador}")
def abrir(identificador: UUID):
    with conectar() as db:
        item = db.execute("SELECT * FROM nexus_cenarios WHERE id=%s", (identificador,)).fetchone()
    if item is None:
        raise HTTPException(404, "Cenário não encontrado.")
    if item["versao"] not in ("0.2.0", VERSAO):
        raise HTTPException(409, "Este cenário requer outra versão do motor.")
    return {"cenario": item, "resultado": simular(Premissas(**item["premissas"]))}
