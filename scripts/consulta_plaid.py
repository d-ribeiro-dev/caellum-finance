import json, time, getpass, urllib.request, urllib.error
from datetime import date, timedelta
from collections import defaultdict
from pathlib import Path


BASE = "https://sandbox.plaid.com"
print("Os dados abaixo são FICTÍCIOS (Plaid Sandbox")
client_id = input("Client ID (xxxxxxxxxxxxxxxxxx): ").strip()
secret = getpass.getpass("Secret do Sandbox (xxxxxxxxxxxxxxx): ").strip()


def post(path, body):
    body = dict(body, client_id=client_id, secret=secret)
    req = urllib.request.Request(
        BASE + path,
        data=json.dumps(body).encode(),
        headers={"Content-Type": "application/json"},
    )
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return json.load(r)
    except urllib.error.HTTPError as e:
        err = json.load(e)
        return {"error": err.get("error_code"), "message": err.get("error_message")}


def parar(r, etapa):
    if "error" in r:
        print("Falhou em:", etapa, "->", r["error"], "|", r.get("message"))
        raise SystemExit(1)


# 1) Cria um Item de teste (First Platypus Bank) com o produto transactions
r = post(
    "/sandbox/public_token/create",
    {"institution_id": "ins_109508", "initial_products": ["transactions"]},
)
parar(r, "criar Item")
r = post("/item/public_token/exchange", {"public_token": r["public_token"]})
parar(r, "trocar token")
token = r["access_token"]  # nunca é impresso
print("Item criado. Token obtido (oculto).")

# 2) Contas e saldos
r = post("/accounts/get", {"access_token": token})
parar(r, "contas")
contas = {}
resumo_contas = []
for a in r["accounts"]:
    contas[a["account_id"]] = a["name"]
    b = a["balances"]
    resumo_contas.append(
        {
            "conta": a["name"],
            "tipo": a["type"],
            "subtipo": a.get("subtype"),
            "saldo_atual": b.get("current"),
            "disponivel": b.get("available"),
            "moeda": b.get("iso_currency_code"),
        }
    )

# 3) Transações dos últimos 90 dias (incluindo hoje), com paginação
fim = date.today()
ini = fim - timedelta(days=89)
corpo = {
    "access_token": token,
    "start_date": str(ini),
    "end_date": str(fim),
    "options": {"count": 100, "offset": 0},
}
for tentativa in range(5):
    r = post("/transactions/get", corpo)
    if r.get("error") == "PRODUCT_NOT_READY":
        print("Dados ainda não prontos, aguardando...")
        time.sleep(5)
        continue
    break
parar(r, "transações")
transacoes = r["transactions"]
total = r["total_transactions"]
while len(transacoes) < total:
    corpo["options"]["offset"] = len(transacoes)
    r = post("/transactions/get", corpo)
    parar(r, "transações (páginas)")
    transacoes += r["transactions"]

transacoes.sort(key=lambda t: t["date"], reverse=True)
recentes = [
    {
        "data": t["date"],
        "descricao": t["name"],
        "valor": t["amount"],
        "conta": contas.get(t["account_id"]),
        "pendente": t["pending"],
    }
    for t in transacoes[:5]
]

cat = defaultdict(lambda: [0, 0.0])
entradas = saidas = 0.0
for t in transacoes:
    if t["pending"]:
        continue
    if t["amount"] > 0:
        saidas += t["amount"]
        pfc = t.get("personal_finance_category") or {}
        nome = pfc.get("primary") or ((t.get("category") or ["SEM_CATEGORIA"])[0])
        cat[nome][0] += 1
        cat[nome][1] += t["amount"]
    else:
        entradas += -t["amount"]

saida = {
    "aviso": "Dados fictícios - Plaid Sandbox",
    "periodo": [str(ini), str(fim)],
    "total_transacoes": len(transacoes),
    "pendentes": sum(1 for t in transacoes if t["pending"]),
    "entradas_confirmadas": round(entradas, 2),
    "saidas_confirmadas": round(saidas, 2),
    "contas": resumo_contas,
    "cinco_mais_recentes": recentes,
    "saidas_por_categoria": {
        k: {"registros": v[0], "total": round(v[1], 2)}
        for k, v in sorted(cat.items(), key=lambda x: -x[1][1])
    },
}
texto = json.dumps(saida, ensure_ascii=True, indent=2)
print(texto)
arquivo_saida = Path(__file__).resolve().parent / "resultado_plaid.json"
arquivo_saida.write_text(texto, encoding="utf-8")
print("\nResultado salvo em resultado_plaid.json (sem chaves e sem token).")
