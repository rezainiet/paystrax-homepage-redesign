# TransaÃ§Ãµes e estados

Encontre uma encomenda e verifique o estado no servidor.

## Pesquisar uma encomenda

GET`/transactions.php?order_id=ORDER-DEMO-001`

Terminal
```
curl "https://circus-pay.com/api/transactions.php?order_id=ORDER-DEMO-001" \
  -H "Authorization: Bearer $CIRCUSPAY_SECRET_KEY"
```

JavaScript
```
const response = await fetch("https://circus-pay.com/api/transactions.php?order_id=ORDER-DEMO-001", {
  method: "GET",
  headers: {
    Authorization: `Bearer ${process.env.CIRCUSPAY_SECRET_KEY}`
  }
});
const result = await response.json();
if (!response.ok || !result.success) {
  throw new Error(result.error || "API request failed");
}
console.log(result);
```

PHP
```
<?php
$ch = curl_init("https://circus-pay.com/api/transactions.php?order_id=ORDER-DEMO-001");
curl_setopt_array($ch, [
  CURLOPT_RETURNTRANSFER => true,
  CURLOPT_TIMEOUT => 20,
  CURLOPT_HTTPHEADER => [
    "Authorization: Bearer " . getenv("CIRCUSPAY_SECRET_KEY"),
    "Content-Type: application/json",
  ],
]);
$raw = curl_exec($ch);
if ($raw === false) { throw new RuntimeException(curl_error($ch)); }
$status = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);
$result = json_decode($raw, true, 512, JSON_THROW_ON_ERROR);
if ($status >= 400 || empty($result["success"])) {
  throw new RuntimeException($result["error"] ?? "API request failed");
}
```

Python
```
import os, requests

response = requests.get(
    "https://circus-pay.com/api/transactions.php?order_id=ORDER-DEMO-001",
    headers={"Authorization": "Bearer " + os.environ["CIRCUSPAY_SECRET_KEY"]},
    timeout=20,
)
response.raise_for_status()
result = response.json()
if not result.get("success"):
    raise RuntimeError(result.get("error", "API request failed"))
print(result)
```

Exemplo Â· sem transaÃ§Ã£o finalizada
```
{
  "success": true,
  "orderId": "ORDER-DEMO-001",
  "status": "pending",
  "paid": false,
  "url": null
}
```

## Interpretar o resultado

Quando existe uma transaÃ§Ã£o, a resposta contÃ©m `transaction`, incluindo `id`, `order_id`, `amount`, `currency` e `status`. Nesta pesquisa, `paid` Ã© verdadeiro se o estado for `success`.

| ParÃ¢metro | DescriÃ§Ã£o | 
| --- | --- |

| `success` | Pagamento concluÃ­do. Verifique tambÃ©m a referÃªncia, o montante e a moeda. | 
| `pending` | Pagamento nÃ£o finalizado. NÃ£o inicie a entrega. | 
| `failed` | Tentativa falhada. | 
| `refunded` | Pagamento reembolsado. | 

## Outras consultas

Endpoints
```
GET /transactions.php?id=123
GET /transactions.php
```

A consulta por ID devolve `transaction`. A lista devolve `transactions`, limitada Ã s 200 entradas mais recentes. O formato depende da consulta utilizada.
