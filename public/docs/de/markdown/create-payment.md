# Checkout erstellen

Erstellen Sie eine gehostete Zahlungsseite fÃ¼r eine Bestellung.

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
  "cancelUrl": "https://example.com/payment/cancel"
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
  "cancelUrl": "https://example.com/payment/cancel"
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
  "cancelUrl": "https://example.com/payment/cancel"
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
    json={'amount': 2499, 'currency': 'EUR', 'productName': 'Ma commande', 'orderId': 'ORDER-DEMO-001', 'successUrl': 'https://example.com/payment/return', 'cancelUrl': 'https://example.com/payment/cancel'},
    timeout=20,
)
response.raise_for_status()
result = response.json()
if not result.get("success"):
    raise RuntimeError(result.get("error", "API request failed"))
print(result)
```

## Parameter

| Parameter | Beschreibung | 
| --- | --- |

| `amount Â· integer Â· erforderlich` | Positiver Betrag in kleinsten WÃ¤hrungseinheiten. Beispiel: `15000` fÃ¼r 150 PLN. | 
| `currency Â· string` | WÃ¤hrung, standardmÃ¤ÃŸig `EUR`. VerfÃ¼gbarkeit abhÃ¤ngig von Konto und konfigurierter Verarbeitung. | 
| `orderId Â· string` | Ihre Bestellreferenz. Erneute Verwendung kann den bestehenden Link liefern; nicht fÃ¼r eine neue Bestellung verwenden. | 
| `productName Â· string` | Dem Kunden angezeigte Bezeichnung. | 
| `productDescription Â· string` | Text unter dem Produktnamen in der BestellÃ¼bersicht. HÃ¶chstens 5.000 Zeichen. | 
| `productImage Â· string` | Produktbild, als Vorschaubild in der BestellÃ¼bersicht angezeigt. Ã–ffentliche `https://`-URL (hÃ¶chstens 2.048 Zeichen) oder ein `data:image/â€¦;base64`-Bild (PNG, JPEG, WebP, GIF, AVIF) bis 8 MB. Ein unbrauchbarer Wert wird ignoriert und in `warnings` gemeldet. | 
| `productSku Â· string` | Ihre Produktreferenz, mit dem Link gespeichert und dem Kunden nicht angezeigt. HÃ¶chstens 100 Zeichen. | 
| `customerEmail / customerName` | E-Mail und Name des Zahlers. Allein gesendet, werden sie im Formular vorgeschlagen und bleiben vom Zahler Ã¤nderbar. | 
| `billingAddress Â· object` | Rechnungsadresse des Zahlers: `countryCode` (zweistelliger ISO-LÃ¤ndercode), `streetLine1`, `streetLine2`, `city`, `region`, `postcode`. | 
| `prefillCustomer Â· boolean` | `true` speichert E-Mail, Name und Adresse mit dem Link: Der Zahler gelangt direkt zur Zahlung. Ein ungÃ¼ltiger Wert ergibt HTTP 400. `false` behÃ¤lt das Kontaktformular bei. Bei einem `reusable`-Link abgelehnt. | 
| `paymentMethods Â· string[]` | SchrÃ¤nkt angebotene Methoden ein. Aktiviert keine fÃ¼r Ihr Konto nicht verfÃ¼gbare Methode. | 
| `theme_id Â· string` | Kennung eines aktiven Designs Ihres Kontos. Siehe Checkout Studio. | 
| `successUrl / cancelUrl` | RÃ¼ckkehradressen Ihres Shops. Zahlungen werden serverseitig bestÃ¤tigt. | 
| `testMode Â· boolean` | Aktiviert den Testablauf. Ein TestschlÃ¼ssel erzwingt diesen Modus ebenfalls. | 

## Antwort

Beispielauszug Â· fiktive Domain
```
{
  "success": true,
  "token": "pay_EXAMPLE",
  "url": "https://checkout.example.com/checkout/pay_EXAMPLE",
  "orderId": "ORDER-DEMO-001",
  "test": false,
  "mode": "live"
}
```

Die Antwort kann zusÃ¤tzlich `fallbackUrl`, `routing`, `ghostSite` und `theme_id` enthalten. Verwenden Sie `url` als Ziel und speichern Sie Ihre Bestellreferenz.

Die Antwort enthÃ¤lt auÃŸerdem `product` mit den gespeicherten Produktdaten sowie `warnings`, wenn ein Wert angepasst wurde: zu langer Text gekÃ¼rzt (`truncated`), Bild ignoriert (`image_ignored`) oder Bild Ã¼ber `http://` (`image_not_https`). Der Link wird in jedem Fall erstellt.

Direkte Zahlung: EnthÃ¤lt die Anfrage eine gÃ¼ltige `customerEmail`, einen `customerName` mit mindestens 2 Zeichen und eine vollstÃ¤ndige `billingAddress` (`countryCode`, `streetLine1`, `city`, `postcode`), Ã¼berspringt der Checkout den Kontaktschritt und Ã¶ffnet direkt die Zahlung, auch ohne `prefillCustomer`. Die Antwort zeigt dann `customerPrefill: "auto"`, `"explicit"` mit `prefillCustomer: true` und sonst `null`. UnvollstÃ¤ndige oder ungÃ¼ltige Angaben fÃ¼hren nie zu einem Fehler: Das Ã¼bliche Formular wird angezeigt. Dieser Modus gilt nicht fÃ¼r `reusable`-Links.

## Wiederholen ohne Duplikate

Bei einem nicht wiederverwendbaren Link und vorhandener Referenz kann die API `reused: true` und `alreadyPaid` liefern. PrÃ¼fen Sie diese Felder und den Status vor einem erneuten Zahlungsversuch. Dies ist keine allgemeine Idempotenzgarantie fÃ¼r alle Endpunkte.
