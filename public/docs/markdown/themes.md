# Checkout Studio & thÃ¨mes

Conservez votre identitÃ© visuelle dans chaque lien crÃ©Ã© par API.

## Utiliser un thÃ¨me enregistrÃ©

CrÃ©ez et activez votre thÃ¨me dans Checkout Studio. Copiez son identifiant, puis transmettez-le dans `theme_id` lors de la crÃ©ation du checkout.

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

## Un design conservÃ© pour le lien

Lâ€™API vÃ©rifie que le thÃ¨me est actif et appartient Ã  votre compte. Sa configuration est enregistrÃ©e avec le lien. Une configuration de marque imposÃ©e Ã  votre compte peut prendre la prioritÃ©.

## Format et erreurs

| ParamÃ¨tre | Description | 
| --- | --- |

| `theme_id` | 1 Ã  40 caractÃ¨res : lettres minuscules, chiffres et tirets. | 
| `invalid_theme_id` | Identifiant mal formÃ©. | 
| `theme_not_found` | ThÃ¨me absent, inactif ou non accessible pour ce compte. | 
| `conflicting_theme_id` | Les paramÃ¨tres theme_id, themeId ou template fournis se contredisent. | 
| `theme_unavailable` | Le thÃ¨me ne peut pas Ãªtre chargÃ© ou conservÃ© pour le lien. | 

**Ã€ retenir**

Sans `theme_id`, votre intÃ©gration continue dâ€™utiliser son comportement habituel. Le paramÃ¨tre historique `template` conserve son traitement de compatibilitÃ© ; pour un thÃ¨me enregistrÃ©, privilÃ©giez `theme_id`.
