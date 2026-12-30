"""Árvore de regressão com uma divisão e validação em meses separados."""


def treinar(amostras):
    treino = sorted(amostras[:200])
    teste = amostras[200:]
    total = sum(y for _, y in treino)
    media = total / 200
    melhor = total**2 / 200
    parcial = 0
    limite, baixo, alto = None, media, media
    for i, (x, y) in enumerate(treino, 1):
        parcial += y
        if not 20 <= i <= 180 or x == treino[i][0]:
            continue
        # Maximizar esta soma equivale a minimizar o erro quadrático.
        valor = parcial**2 / i + (total - parcial)**2 / (200 - i)
        if valor > melhor + 1e-8:
            melhor = valor
            limite, baixo, alto = x, parcial / i, (total - parcial) / (200 - i)
    # Somar em ordem como no JavaScript, inclusive no Python 3.12+.
    erro = referencia = 0.0
    for x, y in teste:
        erro += abs(y - (baixo if limite is None or x <= limite else alto))
        referencia += abs(y - media)
    erro /= 100
    referencia /= 100
    return dict(limite=limite, baixo=baixo, alto=alto, media=media, erro=erro,
                referencia=referencia, minimo=treino[0][0], maximo=treino[-1][0])
