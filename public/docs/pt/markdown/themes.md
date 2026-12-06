# Checkout Studio e temas

Mantenha a identidade visual em cada link criado pela API.

## Usar um tema guardado

Crie e ative o tema no Checkout Studio. Copie o identificador e envie-o em `theme_id` ao criar o checkout.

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

## Um design preservado para o link

A API verifica se o tema estÃ¡ ativo e pertence Ã  conta. A configuraÃ§Ã£o Ã© guardada com o link. Uma configuraÃ§Ã£o de marca imposta Ã  conta pode ter prioridade.

## Formato e erros

| ParÃ¢metro | DescriÃ§Ã£o | 
| --- | --- |

| `theme_id` | Entre 1 e 40 caracteres: letras minÃºsculas, algarismos e hÃ­fenes. | 
| `invalid_theme_id` | Identificador com formato invÃ¡lido. | 
| `theme_not_found` | Tema inexistente, inativo ou inacessÃ­vel para esta conta. | 
| `conflicting_theme_id` | Os parÃ¢metros theme_id, themeId ou template fornecidos sÃ£o contraditÃ³rios. | 
| `theme_unavailable` | NÃ£o Ã© possÃ­vel carregar ou guardar o tema para o link. | 

**Importante**

Sem `theme_id`, a integraÃ§Ã£o mantÃ©m o comportamento habitual. O parÃ¢metro histÃ³rico `template` conserva o tratamento de compatibilidade; para um tema guardado, prefira `theme_id`.
