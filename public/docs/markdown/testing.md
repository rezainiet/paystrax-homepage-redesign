# Mode test

Validez votre parcours avant dâ€™encaisser un paiement rÃ©el.

## CrÃ©er un checkout de test

POST`/checkout/create.php`

Terminal
```
curl "https://circus-pay.com/api/checkout/create.php" \
  -H "Authorization: Bearer $CIRCUSPAY_SECRET_KEY" \
  -H "Content-Type: application/json" \
  --data '{
  "amount": 1000,
  "currency": "EUR",
  "orderId": "TEST-DEMO-001",
  "testMode": true
}'
```

JavaScript
```
const response = await fetch("https://circus-pay.com/api/checkout/create.php", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.CIRCUSPAY_SECRET_KEY}`,
    "Content-Type": "application/json"
  },
  body: JSON.stringify({
  "amount": 1000,
  "currency": "EUR",
  "orderId": "TEST-DEMO-001",
  "testMode": true
})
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
$ch = curl_init("https://circus-pay.com/api/checkout/create.php");
curl_setopt_array($ch, [
  CURLOPT_RETURNTRANSFER => true,
  CURLOPT_TIMEOUT => 20,
  CURLOPT_HTTPHEADER => [
    "Authorization: Bearer " . getenv("CIRCUSPAY_SECRET_KEY"),
    "Content-Type: application/json",
  ],
  CURLOPT_POST => true,
  CURLOPT_POSTFIELDS => '{
  "amount": 1000,
  "currency": "EUR",
  "orderId": "TEST-DEMO-001",
  "testMode": true
}',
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

response = requests.post(
    "https://circus-pay.com/api/checkout/create.php",
    headers={"Authorization": "Bearer " + os.environ["CIRCUSPAY_SECRET_KEY"]},
    json={'amount': 1000, 'currency': 'EUR', 'orderId': 'TEST-DEMO-001', 'testMode': True},
    timeout=20,
)
response.raise_for_status()
result = response.json()
if not result.get("success"):
    raise RuntimeError(result.get("error", "API request failed"))
print(result)
```

Une clÃ© de test impose ce mode. La rÃ©ponse indique `test: true`, `mode: "test"` et une URL de sandbox. VÃ©rifiez ces valeurs avant de poursuivre.

## VÃ©rifier votre intÃ©gration

- CrÃ©er une nouvelle commande avec une rÃ©fÃ©rence unique.
- Ouvrir lâ€™URL de sandbox renvoyÃ©e et suivre son parcours de simulation.
- VÃ©rifier la rÃ©ception de la notification sur votre environnement de test.
- VÃ©rifier que plusieurs notifications ne produisent pas plusieurs livraisons.
- Tester lâ€™Ã©chec et le retour Ã  la boutique.

**Ã€ retenir**

Le mode test nâ€™encaisse pas auprÃ¨s dâ€™un prestataire rÃ©el. Il ne prouve pas quâ€™un moyen ou une devise est activÃ© pour votre compte de production. Les webhooks de test peuvent atteindre vos destinations configurÃ©es : isolez votre traitement de test.
