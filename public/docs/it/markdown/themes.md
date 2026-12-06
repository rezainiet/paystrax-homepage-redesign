# Checkout Studio e temi

Conserva la tua identitÃ  visiva in ogni link creato tramite API.

## Usare un tema salvato

Crea e attiva il tema in Checkout Studio. Copia lâ€™identificativo e invialo in `theme_id` quando crei il checkout.

POST`/checkout/create.php`

Terminal
```
curl "https://circus-pay.com/api/checkout/create.php" \
  -H "Authorization: Bearer $CIRCUSPAY_SECRET_KEY" \
  -H "Content-Type: application/json" \
  --data '{
  "amount": 2499,
  "currency": "EUR",
  "productName": "Ma commande",
  "orderId": "ORDER-DEMO-001",
  "successUrl": "https://example.com/payment/return",
  "cancelUrl": "https://example.com/payment/cancel",
  "theme_id": "ma-boutique"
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
  "amount": 2499,
  "currency": "EUR",
  "productName": "Ma commande",
  "orderId": "ORDER-DEMO-001",
  "successUrl": "https://example.com/payment/return",
  "cancelUrl": "https://example.com/payment/cancel",
  "theme_id": "ma-boutique"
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
  "amount": 2499,
  "currency": "EUR",
  "productName": "Ma commande",
  "orderId": "ORDER-DEMO-001",
  "successUrl": "https://example.com/payment/return",
  "cancelUrl": "https://example.com/payment/cancel",
  "theme_id": "ma-boutique"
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
    json={'amount': 2499, 'currency': 'EUR', 'productName': 'Ma commande', 'orderId': 'ORDER-DEMO-001', 'successUrl': 'https://example.com/payment/return', 'cancelUrl': 'https://example.com/payment/cancel', 'theme_id': 'ma-boutique'},
    timeout=20,
)
response.raise_for_status()
result = response.json()
if not result.get("success"):
    raise RuntimeError(result.get("error", "API request failed"))
print(result)
```

## Un design conservato per il link

Lâ€™API verifica che il tema sia attivo e appartenga allâ€™account. La configurazione viene salvata con il link. Unâ€™impostazione di marchio imposta allâ€™account puÃ² avere prioritÃ .

## Formato ed errori

| Parametro | Descrizione | 
| --- | --- |

| `theme_id` | Da 1 a 40 caratteri: lettere minuscole, cifre e trattini. | 
| `invalid_theme_id` | Identificativo non valido. | 
| `theme_not_found` | Tema assente, inattivo o non accessibile allâ€™account. | 
| `conflicting_theme_id` | I parametri theme_id, themeId o template forniti sono in conflitto. | 
| `theme_unavailable` | Impossibile caricare o salvare il tema per il link. | 

**Da ricordare**

Senza `theme_id`, lâ€™integrazione mantiene il comportamento abituale. Il parametro storico `template` conserva la gestione di compatibilitÃ ; per un tema salvato, preferisci `theme_id`.
