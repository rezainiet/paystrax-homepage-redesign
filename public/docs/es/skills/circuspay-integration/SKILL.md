---
name: circuspay-integration
description: "Integra CircusPay con tu asistente de desarrollo."
---

# CircusPay integration

Usa este skill para las integraciones CircusPay solicitadas. Conserva la estructura y las integraciones existentes. Prueba localmente o en sandbox. El skill no autoriza pagos reales, despliegues, cambios de cuenta ni webhooks a terceros: esas acciones deben estar cubiertas por la solicitud del usuario. No inventes endpoints ni parÃ¡metros. No modifiques el motor CircusPay para que funcione un ejemplo.

https://circus-pay.com/docs/es/

## Referencias especÃ­ficas

- [Crear un checkout](references/create-payment.md)
- [MÃ©todos de pago](references/payment-methods.md)
- [Checkout Studio y temas](references/themes.md)
- [Webhooks](references/webhooks.md)
- [Transacciones y estados](references/transactions.md)
- [Modo de prueba](references/testing.md)

## Importante

- Crea una clave de prueba en el portal del comerciante. GuÃ¡rdala en tu servidor en `CIRCUSPAY_SECRET_KEY`. Nunca incluyas la clave secreta en una pÃ¡gina web o aplicaciÃ³n mÃ³vil.

- El importe se expresa en unidades menores: `2499` corresponde a **24,99 EUR**. Usa un `orderId` Ãºnico para cada pedido nuevo.

- Lee `url` en la respuesta JSON y redirige el navegador a esa URL exacta. El dominio puede variar segÃºn la configuraciÃ³n de tu cuenta: no lo reconstruyas.

- Configura un [webhook firmado](https://circus-pay.com/docs/es/webhooks/) y verifica el pedido, el importe, la moneda y el estado. Una visita a tu URL de retorno no demuestra que se haya pagado.

- Restringe los mÃ©todos ofrecidos. No habilita mÃ©todos no disponibles para tu cuenta.

- Esta lista restringe los mÃ©todos autorizados; no los activa. Una lista vacÃ­a o que solo contiene valores desconocidos no desactiva todos los pagos: la creaciÃ³n ignora esa restricciÃ³n.

- La cuenta debe permitir BLIK y el flujo seleccionado debe admitir PLN. Para aÃ±adir tarjetas, usa `["blik", "card"]`.

- Crea y activa tu tema en Checkout Studio. Copia su identificador y envÃ­alo en `theme_id` al crear el checkout.

- La API verifica que el tema estÃ© activo y pertenezca a tu cuenta. Su configuraciÃ³n se guarda con el enlace. La imagen de marca impuesta a tu cuenta puede tener prioridad.

- Sin `theme_id`, tu integraciÃ³n mantiene su comportamiento habitual. El parÃ¡metro histÃ³rico `template` conserva su tratamiento de compatibilidad; para un tema guardado, usa preferentemente `theme_id`.

- Para un enlace no reutilizable y una referencia existente, la API puede devolver `reused: true` y `alreadyPaid`. Verifica estos campos y el estado antes de reiniciar el pago. Esto no garantiza la idempotencia de todos los endpoints.

- `X-ONIPAY-Signature` contiene el HMAC-SHA256 hexadecimal del cuerpo HTTP sin modificar, calculado con el secreto del webhook. Verifica el cuerpo exacto recibido antes de volver a codificar el JSON.

- Este fragmento solo verifica la firma. AÃ±ade almacenamiento duradero, deduplicaciÃ³n y lÃ³gica de pedidos antes de responder con 2xx. El tiempo mÃ¡ximo de entrega HTTP es de 10 segundos.

- Los eventos de pago usan un sobre con `type`, `created` y `data`. El contenido de `data` depende del flujo. No supongas que todos los eventos tienen el mismo esquema; concilia las referencias con tus transacciones.

- Una clave de prueba impone este modo. La respuesta incluye `test: true`, `mode: "test"` y una URL de sandbox. Verifica estos valores antes de continuar.

- El modo de prueba no cobra a travÃ©s de un proveedor real. No demuestra que un mÃ©todo o moneda estÃ© habilitado en producciÃ³n. Los webhooks de prueba pueden llegar a tus destinos configurados: separa su procesamiento.

- La base recomendada es `https://circus-pay.com/api`. Las rutas de las integraciones existentes no cambian. Esta documentaciÃ³n no exige ninguna migraciÃ³n.

