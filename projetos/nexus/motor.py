"""NEXUS 0.3 — mesmas sequências e arredondamentos do simulador web."""
from math import floor
from analise import treinar
from typing import Literal
from pydantic import BaseModel, ConfigDict, Field


class Premissas(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)
    demanda: int = Field(100, ge=40, le=180, multiple_of=5)
    automacao: int = Field(70, ge=0, le=100, multiple_of=5)
    retrabalho: int = Field(8, ge=0, le=50)
    reforco: int = Field(0, ge=0, le=70, multiple_of=5)
    margem: int = Field(25, ge=1, le=100)
    custo: int = Field(6500, ge=0, le=40000, multiple_of=500)
    parada: Literal[0, 1, 3] = 0


def simular(p: Premissas):
    amostras = []
    seed = 42
    meses = 300
    pares, saldos = [], []
    diario = [[0.0] * 22 for _ in range(2)]
    for _ in range(meses):
        entradas = []
        for dia in range(22):
            seed = (seed * 1664525 + 1013904223) % (2**32)
            entradas.append(floor(p.demanda * (.75 + .5 * seed / 2**32) + .5))
        par = []
        for k in (0, 1):
            capacidade = floor(80 / ((1 - .006 * p.automacao * k)
                               * (1 + (p.retrabalho if k else 20) / 100)))
            cadastro = conferencia = expedicao = entregas = dias = 0
            for dia, entrada in enumerate(entradas):
                cadastro += entrada
                qtd = min(cadastro, 125)
                cadastro -= qtd
                conferencia += qtd
                qtd = min(conferencia, capacidade)
                conferencia -= qtd
                expedicao += qtd
                limite = 0 if 9 <= dia < 9 + p.parada else 95 + p.reforco * k
                saida = min(expedicao, limite)
                expedicao -= saida
                entregas += saida
                dias += int(expedicao > 0)
                if k and dia == 9:
                    fila10 = cadastro + conferencia + expedicao
                diario[k][dia] += (cadastro + conferencia + expedicao) / meses
            par.append([cadastro, conferencia, expedicao, entregas,
                        cadastro + conferencia + expedicao,
                        entregas * p.margem - p.custo * k, dias, capacidade])
        amostras.append((fila10, par[1][4]))
        pares.append(par)
        saldos.append(par[1][5] - par[0][5])
    medias = [[sum(r[k][j] for r in pares) / meses for j in range(8)] for k in (0, 1)]
    return dict(mean=medias, daily=diario, runs=pares, gain=sorted(saldos), modelo=treinar(amostras))
