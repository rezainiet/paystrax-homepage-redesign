# MÃ©todos de pagamento

Disponibilize mÃ©todos compatÃ­veis com a conta, a moeda e o checkout.

## Consultar a configuraÃ§Ã£o da conta

GET`/payment-methods.php`

Terminal
```
curl "https://circus-pay.com/api/payment-methods.php" \
  -H "Authorization: Bearer $CIRCUSPAY_SECRET_KEY"
```

JavaScript
```
const response = await fetch("https://circus-pay.com/api/payment-methods.php", {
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
$ch = curl_init("https://circus-pay.com/api/payment-methods.php");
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
    "https://circus-pay.com/api/payment-methods.php",
    headers={"Authorization": "Bearer " + os.environ["CIRCUSPAY_SECRET_KEY"]},
    timeout=20,
)
response.raise_for_status()
result = response.json()
if not result.get("success"):
    raise RuntimeError(result.get("error", "API request failed"))
print(result)
```

A resposta contÃ©m `methods`. Em cada entrada, consulte `id`, `enabled`, `available`, `currencies` e `unavailableReason`. A disponibilidade final tambÃ©m depende do fluxo de processamento selecionado.

## Restringir um checkout

JSON
```
{
  "paymentMethods": ["card", "blik"]
}
```

**Importante**

Esta lista restringe os mÃ©todos autorizados; nÃ£o os ativa. Uma lista vazia ou apenas com valores desconhecidos nÃ£o desativa todos os pagamentos: a criaÃ§Ã£o ignora essa restriÃ§Ã£o.

## Exemplo apenas BLIK

POST`/checkout/create.php`

Terminal
```
curl "https://circus-pay.com/api/checkout/create.php" \
  -H "Authorization: Bearer $CIRCUSPAY_SECRET_KEY" \
  -H "Content-Type: application/json" \
  --data '{
  "amount": 15000,
  "currency": "PLN",
  "productName": "Commande BLIK",
  "orderId": "BLIK-DEMO-001",
  "paymentMethods": [
    "blik"
  ]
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
  "amount": 15000,
  "currency": "PLN",
  "productName": "Commande BLIK",
  "orderId": "BLIK-DEMO-001",
  "paymentMethods": [
    "blik"
  ]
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
  "amount": 15000,
  "currency": "PLN",
  "productName": "Commande BLIK",
  "orderId": "BLIK-DEMO-001",
  "paymentMethods": [
    "blik"
  ]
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
    json={'amount': 15000, 'currency': 'PLN', 'productName': 'Commande BLIK', 'orderId': 'BLIK-DEMO-001', 'paymentMethods': ['blik']},
    timeout=20,
)
response.raise_for_status()
result = response.json()
if not result.get("success"):
    raise RuntimeError(result.get("error", "API request failed"))
print(result)
```

A conta deve permitir BLIK e o fluxo selecionado deve aceitar PLN. Para adicionar cartÃµes, use `["blik", "card"]`.

## Identificadores do catÃ¡logo

| ParÃ¢metro | DescriÃ§Ã£o | 
| --- | --- |

| `card / applepay / googlepay` | CartÃµes e carteiras. Compatibilidade segundo a configuraÃ§Ã£o e o dispositivo do cliente. | 
| `blik` | PLN | 
| `p24` | PLN, EUR | 
| `ideal / bancontact / eps` | EUR | 
| `twint` | CHF | 
| `multibanco / mb_way / satispay` | EUR | 
| `klarna` | Segundo as moedas e a ativaÃ§Ã£o da conta. | 
| `sepa` | EUR Â· transferÃªncia recebida; nÃ£o Ã© um dÃ©bito direto SEPA. | 
| `ach` | USD Â· transferÃªncia recebida. | 
| `crypto` | Disponibilidade, ativos e redes segundo a conta. | 

## Pagamentos com redirecionamento

Deixe o checkout gerir a ida para o banco ou prestador e o retorno. A loja recebe depois a confirmaÃ§Ã£o do servidor; um parÃ¢metro no URL ou o retorno do navegador nÃ£o comprovam o sucesso.
