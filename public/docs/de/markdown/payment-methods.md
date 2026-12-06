# Zahlungsmethoden

Bieten Sie Methoden an, die mit Konto, WÃ¤hrung und Checkout kompatibel sind.

## Kontokonfiguration lesen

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

Die Antwort enthÃ¤lt `methods`. PrÃ¼fen Sie je Eintrag insbesondere `id`, `enabled`, `available`, `currencies` und `unavailableReason`. Die endgÃ¼ltige VerfÃ¼gbarkeit hÃ¤ngt auch vom gewÃ¤hlten Verarbeitungsablauf ab.

## Checkout einschrÃ¤nken

JSON
```
{
  "paymentMethods": ["card", "blik"]
}
```

**Wichtig**

Diese Liste schrÃ¤nkt erlaubte Methoden ein; sie aktiviert sie nicht. Eine leere Liste oder ausschlieÃŸlich unbekannte Werte deaktivieren nicht alle Zahlungen: Die Erstellung ignoriert dann diese EinschrÃ¤nkung.

## Beispiel nur mit BLIK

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

Das Konto muss BLIK erlauben und der gewÃ¤hlte Ablauf PLN unterstÃ¼tzen. FÃ¼r zusÃ¤tzliche Kartenzahlungen verwenden Sie `["blik", "card"]`.

## Katalogkennungen

| Parameter | Beschreibung | 
| --- | --- |

| `card / applepay / googlepay` | Karten und Wallets. KompatibilitÃ¤t abhÃ¤ngig von Ihrer Konfiguration und dem KundengerÃ¤t. | 
| `blik` | PLN | 
| `p24` | PLN, EUR | 
| `ideal / bancontact / eps` | EUR | 
| `twint` | CHF | 
| `multibanco / mb_way / satispay` | EUR | 
| `klarna` | AbhÃ¤ngig von WÃ¤hrungen und Kontoaktivierung. | 
| `sepa` | EUR Â· eingehende Ãœberweisung; keine SEPA-Lastschrift. | 
| `ach` | USD Â· eingehende Ãœberweisung. | 
| `crypto` | VerfÃ¼gbarkeit, VermÃ¶genswerte und Netzwerke abhÃ¤ngig vom Konto. | 

## Zahlungen mit Weiterleitung

Ãœberlassen Sie dem Checkout die Weiterleitung zur Bank oder zum Anbieter sowie die RÃ¼ckkehr. Ihr Shop erhÃ¤lt anschlieÃŸend die ServerbestÃ¤tigung. URL-Parameter oder BrowserrÃ¼ckkehr sind kein Erfolgsnachweis.
