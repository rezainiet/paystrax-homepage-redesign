# CrÃ©er un checkout

GÃ©nÃ©rez une page de paiement hÃ©bergÃ©e pour une commande.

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

## ParamÃ¨tres

| ParamÃ¨tre | Description | 
| --- | --- |

| `amount Â· integer Â· requis` | Montant positif en unitÃ©s mineures. Exemple : `15000` pour 150 PLN. | 
| `currency Â· string` | Devise, `EUR` par dÃ©faut. Sa disponibilitÃ© dÃ©pend du compte et du traitement configurÃ©. | 
| `orderId Â· string` | Votre rÃ©fÃ©rence de commande. RÃ©utiliser la mÃªme rÃ©fÃ©rence peut renvoyer le lien existant ; ne lâ€™utilisez pas pour une nouvelle commande. | 
| `productName Â· string` | LibellÃ© prÃ©sentÃ© au client. | 
| `productDescription Â· string` | Texte affichÃ© sous le nom du produit dans le rÃ©capitulatif. 5 000 caractÃ¨res au plus. | 
| `productImage Â· string` | Image du produit, affichÃ©e en vignette dans le rÃ©capitulatif. Adresse `https://` publique (2 048 caractÃ¨res au plus) ou image `data:image/â€¦;base64` (PNG, JPEG, WebP, GIF, AVIF) de 8 Mo au plus. Une valeur inutilisable est ignorÃ©e et signalÃ©e dans `warnings`. | 
| `productSku Â· string` | Votre rÃ©fÃ©rence produit, enregistrÃ©e avec le lien et non affichÃ©e au client. 100 caractÃ¨res au plus. | 
| `customerEmail / customerName` | E-mail et nom du payeur. EnvoyÃ©s seuls, ils sont proposÃ©s dans le formulaire et restent modifiables par le payeur. | 
| `billingAddress Â· object` | Adresse de facturation du payeur : `countryCode` (code pays ISO Ã  2 lettres), `streetLine1`, `streetLine2`, `city`, `region`, `postcode`. | 
| `prefillCustomer Â· boolean` | `true` enregistre lâ€™e-mail, le nom et lâ€™adresse avec le lien : le payeur arrive directement au paiement. Une valeur invalide renvoie HTTP 400. `false` garde le formulaire de contact. RefusÃ© sur un lien `reusable`. | 
| `paymentMethods Â· string[]` | Restriction des moyens proposÃ©s. Ne permet pas dâ€™activer un moyen indisponible pour votre compte. | 
| `theme_id Â· string` | Identifiant dâ€™un thÃ¨me actif appartenant Ã  votre compte. Voir Checkout Studio. | 
| `successUrl / cancelUrl` | Adresses de retour vers votre boutique. La confirmation du paiement se fait cÃ´tÃ© serveur. | 
| `testMode Â· boolean` | Active le parcours de test. Une clÃ© de test impose Ã©galement ce mode. | 

## RÃ©ponse

Extrait illustratif Â· domaine fictif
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

La rÃ©ponse peut aussi contenir `fallbackUrl`, `routing`, `ghostSite` et `theme_id`. Utilisez `url` comme destination et conservez votre rÃ©fÃ©rence de commande.

La rÃ©ponse contient aussi `product`, les informations produit enregistrÃ©es, et `warnings` quand une valeur a Ã©tÃ© corrigÃ©e : texte trop long coupÃ© (`truncated`), image ignorÃ©e (`image_ignored`) ou image en `http://` (`image_not_https`). Le lien est crÃ©Ã© dans tous les cas.

Paiement direct : si la requÃªte contient un `customerEmail` valide, un `customerName` dâ€™au moins 2 caractÃ¨res et une `billingAddress` complÃ¨te (`countryCode`, `streetLine1`, `city`, `postcode`), le checkout saute lâ€™Ã©tape de contact et ouvre directement le paiement, mÃªme sans `prefillCustomer`. La rÃ©ponse indique alors `customerPrefill: "auto"`, `"explicit"` avec `prefillCustomer: true`, et `null` sinon. Des informations incomplÃ¨tes ou invalides ne provoquent pas dâ€™erreur : le formulaire habituel sâ€™affiche. Ce mode ne sâ€™applique pas aux liens `reusable`.

## RÃ©essayer sans dupliquer

Pour un lien non rÃ©utilisable et une rÃ©fÃ©rence dÃ©jÃ  existante, lâ€™API peut renvoyer `reused: true` et `alreadyPaid`. VÃ©rifiez ces champs et le statut avant de relancer un paiement. Ce comportement ne constitue pas une garantie gÃ©nÃ©rale dâ€™idempotence pour tous les endpoints.
