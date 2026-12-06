# Testmodus

PrÃ¼fen Sie Ihren Ablauf vor einer echten Zahlung.

## Test-Checkout erstellen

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

Ein TestschlÃ¼ssel erzwingt diesen Modus. Die Antwort enthÃ¤lt `test: true`, `mode: "test"` und eine Sandbox-URL. PrÃ¼fen Sie diese Werte, bevor Sie fortfahren.

## Integration prÃ¼fen

- Neue Bestellung mit eindeutiger Referenz erstellen.
- Die zurÃ¼ckgegebene Sandbox-URL Ã¶ffnen und den Simulationsablauf durchlaufen.
- Den Benachrichtigungsempfang in der Testumgebung prÃ¼fen.
- PrÃ¼fen, dass mehrere Benachrichtigungen nicht mehrere Auslieferungen auslÃ¶sen.
- Fehlschlag und RÃ¼ckkehr zum Shop testen.

**Wichtig**

Der Testmodus zieht kein Geld Ã¼ber einen echten Anbieter ein. Er beweist keine Aktivierung einer Methode oder WÃ¤hrung in Produktion. Test-Webhooks kÃ¶nnen konfigurierte Ziele erreichen: Trennen Sie die Testverarbeitung.
