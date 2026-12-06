# Modo de prueba

Valida tu flujo antes de cobrar un pago real.

## Crear un checkout de prueba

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

Una clave de prueba impone este modo. La respuesta incluye `test: true`, `mode: "test"` y una URL de sandbox. Verifica estos valores antes de continuar.

## Verificar tu integraciÃ³n

- Crea un pedido nuevo con una referencia Ãºnica.
- Abre la URL de sandbox recibida y sigue el flujo de simulaciÃ³n.
- Verifica la recepciÃ³n de la notificaciÃ³n en el entorno de prueba.
- Comprueba que varias notificaciones no provoquen varias entregas.
- Prueba el fallo y el retorno a la tienda.

**Importante**

El modo de prueba no cobra a travÃ©s de un proveedor real. No demuestra que un mÃ©todo o moneda estÃ© habilitado en producciÃ³n. Los webhooks de prueba pueden llegar a tus destinos configurados: separa su procesamiento.
