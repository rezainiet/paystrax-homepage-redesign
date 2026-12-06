# Creare un checkout

Genera una pagina di pagamento ospitata per un ordine.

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

## Parametri

| Parametro | Descrizione | 
| --- | --- |

| `amount Â· integer Â· obbligatorio` | Importo positivo in unitÃ  minori. Esempio: `15000` per 150 PLN. | 
| `currency Â· string` | Valuta, `EUR` per impostazione predefinita. DisponibilitÃ  secondo account ed elaborazione configurata. | 
| `orderId Â· string` | Il riferimento dellâ€™ordine. Riutilizzarlo puÃ² restituire il link esistente; non usarlo per un nuovo ordine. | 
| `productName Â· string` | Etichetta mostrata al cliente. | 
| `productDescription Â· string` | Testo mostrato sotto il nome del prodotto nel riepilogo. Massimo 5.000 caratteri. | 
| `productImage Â· string` | Immagine del prodotto, mostrata come miniatura nel riepilogo. URL pubblico `https://` (massimo 2.048 caratteri) o immagine `data:image/â€¦;base64` (PNG, JPEG, WebP, GIF, AVIF) fino a 8 MB. Un valore inutilizzabile viene ignorato e segnalato in `warnings`. | 
| `productSku Â· string` | Il tuo riferimento prodotto, salvato con il link e non mostrato al cliente. Massimo 100 caratteri. | 
| `customerEmail / customerName` | Email e nome del pagatore. Inviati da soli, vengono proposti nel modulo e il pagatore puÃ² modificarli. | 
| `billingAddress Â· object` | Indirizzo di fatturazione del pagatore: `countryCode` (codice paese ISO di 2 lettere), `streetLine1`, `streetLine2`, `city`, `region`, `postcode`. | 
| `prefillCustomer Â· boolean` | `true` salva email, nome e indirizzo con il link: il pagatore arriva direttamente al pagamento. Un valore non valido restituisce HTTP 400. `false` mantiene il modulo di contatto. Rifiutato su un link `reusable`. | 
| `paymentMethods Â· string[]` | Limita i metodi proposti. Non abilita un metodo non disponibile per lâ€™account. | 
| `theme_id Â· string` | Identificativo di un tema attivo del tuo account. Vedi Checkout Studio. | 
| `successUrl / cancelUrl` | Indirizzi di ritorno al negozio. Il pagamento viene confermato lato server. | 
| `testMode Â· boolean` | Attiva il flusso di test. Anche una chiave di test impone questa modalitÃ . | 

## Risposta

Estratto illustrativo Â· dominio fittizio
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

La risposta puÃ² contenere anche `fallbackUrl`, `routing`, `ghostSite` e `theme_id`. Usa `url` come destinazione e conserva il riferimento dellâ€™ordine.

La risposta contiene anche `product`, i dati prodotto salvati, e `warnings` quando un valore Ã¨ stato corretto: testo troppo lungo troncato (`truncated`), immagine ignorata (`image_ignored`) o immagine su `http://` (`image_not_https`). Il link viene creato in ogni caso.

Pagamento diretto: se la richiesta contiene una `customerEmail` valida, un `customerName` di almeno 2 caratteri e un `billingAddress` completo (`countryCode`, `streetLine1`, `city`, `postcode`), il checkout salta il passaggio dei contatti e apre direttamente il pagamento, anche senza `prefillCustomer`. La risposta indica allora `customerPrefill: "auto"`, `"explicit"` con `prefillCustomer: true` e `null` negli altri casi. Dati incompleti o non validi non causano errori: viene mostrato il modulo abituale. Questa modalitÃ  non si applica ai link `reusable`.

## Riprovare senza duplicare

Per un link non riutilizzabile e un riferimento esistente, lâ€™API puÃ² restituire `reused: true` e `alreadyPaid`. Controlla questi campi e lo stato prima di riavviare il pagamento. Non Ã¨ una garanzia generale di idempotenza per tutti gli endpoint.
