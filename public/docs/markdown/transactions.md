# Transactions & statuts

Retrouvez une commande et contrÃ´lez son statut cÃ´tÃ© serveur.

## Rechercher une commande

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

Exemple Â· aucune transaction finalisÃ©e
```
{
  "success": true,
  "orderId": "ORDER-DEMO-001",
  "status": "pending",
  "paid": false,
  "url": null
}
```

## InterprÃ©ter le rÃ©sultat

Quand une transaction existe, la rÃ©ponse contient `transaction` avec notamment `id`, `order_id`, `amount`, `currency` et `status`. Pour cette recherche, `paid` est vrai si le statut est `success`.

| ParamÃ¨tre | Description | 
| --- | --- |

| `success` | Paiement rÃ©ussi. VÃ©rifiez Ã©galement la rÃ©fÃ©rence, le montant et la devise. | 
| `pending` | Paiement non finalisÃ©. Ne dÃ©clenchez pas la livraison. | 
| `failed` | Tentative Ã©chouÃ©e. | 
| `refunded` | Paiement remboursÃ©. | 

## Autres lectures

Endpoints
```
GET /transactions.php?id=123
GET /transactions.php
```

La lecture par ID renvoie `transaction`. La liste renvoie `transactions`, limitÃ©e aux 200 entrÃ©es les plus rÃ©centes. Le format varie selon la recherche utilisÃ©e.
