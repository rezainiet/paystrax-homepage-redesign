# Crear un checkout

Genera una pÃ¡gina de pago alojada para un pedido.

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

## ParÃ¡metros

| ParÃ¡metro | DescripciÃ³n | 
| --- | --- |

| `amount Â· integer Â· obligatorio` | Importe positivo en unidades menores. Ejemplo: `15000` para 150 PLN. | 
| `currency Â· string` | Moneda, `EUR` por defecto. La disponibilidad depende de la cuenta y del procesamiento configurado. | 
| `orderId Â· string` | Tu referencia de pedido. Reutilizarla puede devolver el enlace existente; no la uses para un pedido nuevo. | 
| `productName Â· string` | Texto que se muestra al cliente. | 
| `productDescription Â· string` | Texto que se muestra bajo el nombre del producto en el resumen. Hasta 5000 caracteres. | 
| `productImage Â· string` | Imagen del producto, mostrada como miniatura en el resumen. URL pÃºblica `https://` (hasta 2048 caracteres) o imagen `data:image/â€¦;base64` (PNG, JPEG, WebP, GIF, AVIF) de hasta 8 MB. Un valor inutilizable se ignora y se indica en `warnings`. | 
| `productSku Â· string` | Tu referencia de producto, guardada con el enlace y no mostrada al cliente. Hasta 100 caracteres. | 
| `customerEmail / customerName` | Correo y nombre del pagador. Enviados solos, se proponen en el formulario y el pagador puede modificarlos. | 
| `billingAddress Â· object` | DirecciÃ³n de facturaciÃ³n del pagador: `countryCode` (cÃ³digo de paÃ­s ISO de 2 letras), `streetLine1`, `streetLine2`, `city`, `region`, `postcode`. | 
| `prefillCustomer Â· boolean` | `true` guarda el correo, el nombre y la direcciÃ³n con el enlace: el pagador llega directamente al pago. Un valor no vÃ¡lido devuelve HTTP 400. `false` mantiene el formulario de contacto. Rechazado en un enlace `reusable`. | 
| `paymentMethods Â· string[]` | Restringe los mÃ©todos ofrecidos. No habilita mÃ©todos no disponibles para tu cuenta. | 
| `theme_id Â· string` | Identificador de un tema activo de tu cuenta. Consulta Checkout Studio. | 
| `successUrl / cancelUrl` | Direcciones de retorno a tu tienda. El pago se confirma en el servidor. | 
| `testMode Â· boolean` | Activa el flujo de prueba. Una clave de prueba tambiÃ©n impone este modo. | 

## Respuesta

Extracto ilustrativo Â· dominio ficticio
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

La respuesta tambiÃ©n puede incluir `fallbackUrl`, `routing`, `ghostSite` y `theme_id`. Usa `url` como destino y conserva tu referencia de pedido.

La respuesta tambiÃ©n incluye `product`, los datos de producto guardados, y `warnings` cuando se ha corregido un valor: texto demasiado largo recortado (`truncated`), imagen ignorada (`image_ignored`) o imagen en `http://` (`image_not_https`). El enlace se crea en todos los casos.

Pago directo: si la solicitud contiene un `customerEmail` vÃ¡lido, un `customerName` de al menos 2 caracteres y una `billingAddress` completa (`countryCode`, `streetLine1`, `city`, `postcode`), el checkout omite el paso de contacto y abre directamente el pago, incluso sin `prefillCustomer`. La respuesta indica entonces `customerPrefill: "auto"`, `"explicit"` con `prefillCustomer: true`, y `null` en otro caso. Los datos incompletos o no vÃ¡lidos no provocan ningÃºn error: se muestra el formulario habitual. Este modo no se aplica a los enlaces `reusable`.

## Reintentar sin duplicar

Para un enlace no reutilizable y una referencia existente, la API puede devolver `reused: true` y `alreadyPaid`. Verifica estos campos y el estado antes de reiniciar el pago. Esto no garantiza la idempotencia de todos los endpoints.
