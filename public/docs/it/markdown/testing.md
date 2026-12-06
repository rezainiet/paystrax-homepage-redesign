# ModalitÃ  test

Valida il flusso prima di incassare un pagamento reale.

## Creare un checkout di test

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

Una chiave di test impone questa modalitÃ . La risposta indica `test: true`, `mode: "test"` e un URL sandbox. Verifica questi valori prima di continuare.

## Verificare lâ€™integrazione

- Crea un nuovo ordine con riferimento univoco.
- Apri lâ€™URL sandbox restituito e segui il flusso di simulazione.
- Verifica la ricezione della notifica nellâ€™ambiente di test.
- Verifica che piÃ¹ notifiche non causino piÃ¹ evasioni dello stesso ordine.
- Testa il fallimento e il ritorno al negozio.

**Da ricordare**

La modalitÃ  test non incassa tramite un fornitore reale. Non dimostra che un metodo o una valuta siano abilitati in produzione. I webhook di test possono raggiungere le destinazioni configurate: isola lâ€™elaborazione di test.
