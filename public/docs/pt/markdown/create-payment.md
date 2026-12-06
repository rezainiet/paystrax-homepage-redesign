# Criar um checkout

Gere uma pÃ¡gina de pagamento alojada para uma encomenda.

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

## ParÃ¢metros

| ParÃ¢metro | DescriÃ§Ã£o | 
| --- | --- |

| `amount Â· integer Â· obrigatÃ³rio` | Montante positivo em unidades menores. Exemplo: `15000` para 150 PLN. | 
| `currency Â· string` | Moeda, `EUR` por predefiniÃ§Ã£o. Disponibilidade segundo a conta e o processamento configurado. | 
| `orderId Â· string` | A referÃªncia da encomenda. ReutilizÃ¡-la pode devolver o link existente; nÃ£o a use numa nova encomenda. | 
| `productName Â· string` | Texto apresentado ao cliente. | 
| `productDescription Â· string` | Texto apresentado sob o nome do produto no resumo. AtÃ© 5000 caracteres. | 
| `productImage Â· string` | Imagem do produto, apresentada como miniatura no resumo. URL pÃºblica `https://` (atÃ© 2048 caracteres) ou imagem `data:image/â€¦;base64` (PNG, JPEG, WebP, GIF, AVIF) atÃ© 8 MB. Um valor inutilizÃ¡vel Ã© ignorado e indicado em `warnings`. | 
| `productSku Â· string` | A sua referÃªncia de produto, guardada com o link e nÃ£o apresentada ao cliente. AtÃ© 100 caracteres. | 
| `customerEmail / customerName` | E-mail e nome do pagador. Enviados sozinhos, sÃ£o sugeridos no formulÃ¡rio e o pagador pode alterÃ¡-los. | 
| `billingAddress Â· object` | Morada de faturaÃ§Ã£o do pagador: `countryCode` (cÃ³digo de paÃ­s ISO de 2 letras), `streetLine1`, `streetLine2`, `city`, `region`, `postcode`. | 
| `prefillCustomer Â· boolean` | `true` guarda o e-mail, o nome e a morada com o link: o pagador chega diretamente ao pagamento. Um valor invÃ¡lido devolve HTTP 400. `false` mantÃ©m o formulÃ¡rio de contacto. Recusado num link `reusable`. | 
| `paymentMethods Â· string[]` | Restringe os mÃ©todos apresentados. NÃ£o ativa mÃ©todos indisponÃ­veis para a conta. | 
| `theme_id Â· string` | Identificador de um tema ativo da sua conta. Consulte Checkout Studio. | 
| `successUrl / cancelUrl` | EndereÃ§os de retorno Ã  loja. O pagamento Ã© confirmado no servidor. | 
| `testMode Â· boolean` | Ativa o fluxo de teste. Uma chave de teste tambÃ©m impÃµe este modo. | 

## Resposta

Excerto ilustrativo Â· domÃ­nio fictÃ­cio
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

A resposta tambÃ©m pode incluir `fallbackUrl`, `routing`, `ghostSite` e `theme_id`. Use `url` como destino e conserve a referÃªncia da encomenda.

A resposta inclui tambÃ©m `product`, os dados do produto guardados, e `warnings` quando um valor foi corrigido: texto demasiado longo cortado (`truncated`), imagem ignorada (`image_ignored`) ou imagem em `http://` (`image_not_https`). O link Ã© criado em todos os casos.

Pagamento direto: se o pedido contiver um `customerEmail` vÃ¡lido, um `customerName` com pelo menos 2 caracteres e uma `billingAddress` completa (`countryCode`, `streetLine1`, `city`, `postcode`), o checkout salta o passo de contacto e abre diretamente o pagamento, mesmo sem `prefillCustomer`. A resposta indica entÃ£o `customerPrefill: "auto"`, `"explicit"` com `prefillCustomer: true` e `null` nos restantes casos. Dados incompletos ou invÃ¡lidos nunca causam erro: Ã© mostrado o formulÃ¡rio habitual. Este modo nÃ£o se aplica a links `reusable`.

## Repetir sem duplicar

Para um link nÃ£o reutilizÃ¡vel e uma referÃªncia existente, a API pode devolver `reused: true` e `alreadyPaid`. Verifique estes campos e o estado antes de reiniciar o pagamento. NÃ£o Ã© uma garantia geral de idempotÃªncia para todos os endpoints.
