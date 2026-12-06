---
name: circuspay-integration
description: "Integre o CircusPay com o seu assistente de desenvolvimento."
---

# CircusPay integration

Use este skill para as integraÃ§Ãµes CircusPay solicitadas. Preserve a estrutura e as integraÃ§Ãµes existentes. Teste localmente ou em sandbox. O skill nÃ£o autoriza pagamentos reais, publicaÃ§Ãµes, alteraÃ§Ãµes de conta ou webhooks para terceiros: estas aÃ§Ãµes devem estar abrangidas pelo pedido do utilizador. NÃ£o invente endpoints nem parÃ¢metros. NÃ£o altere o motor CircusPay para fazer um exemplo funcionar.

https://circus-pay.com/docs/pt/

## ReferÃªncias especÃ­ficas

- [Criar um checkout](references/create-payment.md)
- [MÃ©todos de pagamento](references/payment-methods.md)
- [Checkout Studio e temas](references/themes.md)
- [Webhooks](references/webhooks.md)
- [TransaÃ§Ãµes e estados](references/transactions.md)
- [Modo de teste](references/testing.md)

## Importante

- Crie uma chave de teste no portal do comerciante. Guarde-a no servidor em `CIRCUSPAY_SECRET_KEY`. Nunca inclua a chave secreta numa pÃ¡gina web ou aplicaÃ§Ã£o mÃ³vel.

- O montante Ã© expresso em unidades menores: `2499` corresponde a **24,99 EUR**. Use um `orderId` Ãºnico para cada nova encomenda.

- Leia `url` na resposta JSON e redirecione o navegador para esse URL exato. O domÃ­nio pode variar consoante a configuraÃ§Ã£o da conta: nÃ£o o reconstrua.

- Configure um [webhook assinado](https://circus-pay.com/docs/pt/webhooks/) e verifique a encomenda, o montante, a moeda e o estado. Uma visita ao URL de retorno nÃ£o comprova o pagamento.

- Restringe os mÃ©todos apresentados. NÃ£o ativa mÃ©todos indisponÃ­veis para a conta.

- Esta lista restringe os mÃ©todos autorizados; nÃ£o os ativa. Uma lista vazia ou apenas com valores desconhecidos nÃ£o desativa todos os pagamentos: a criaÃ§Ã£o ignora essa restriÃ§Ã£o.

- A conta deve permitir BLIK e o fluxo selecionado deve aceitar PLN. Para adicionar cartÃµes, use `["blik", "card"]`.

- Crie e ative o tema no Checkout Studio. Copie o identificador e envie-o em `theme_id` ao criar o checkout.

- A API verifica se o tema estÃ¡ ativo e pertence Ã  conta. A configuraÃ§Ã£o Ã© guardada com o link. Uma configuraÃ§Ã£o de marca imposta Ã  conta pode ter prioridade.

- Sem `theme_id`, a integraÃ§Ã£o mantÃ©m o comportamento habitual. O parÃ¢metro histÃ³rico `template` conserva o tratamento de compatibilidade; para um tema guardado, prefira `theme_id`.

- Para um link nÃ£o reutilizÃ¡vel e uma referÃªncia existente, a API pode devolver `reused: true` e `alreadyPaid`. Verifique estes campos e o estado antes de reiniciar o pagamento. NÃ£o Ã© uma garantia geral de idempotÃªncia para todos os endpoints.

- `X-ONIPAY-Signature` contÃ©m o HMAC-SHA256 hexadecimal do corpo HTTP original, calculado com o segredo do webhook. Verifique o corpo exato recebido antes de voltar a codificar o JSON.

- Este fragmento apenas verifica a assinatura. Acrescente armazenamento duradouro, deduplicaÃ§Ã£o e lÃ³gica de encomendas antes de responder com 2xx. O tempo limite de entrega HTTP Ã© de 10 segundos.

- Os eventos de pagamento usam um envelope com `type`, `created` e `data`. O conteÃºdo de `data` depende do fluxo. NÃ£o presuma que todos os eventos tÃªm o mesmo esquema; reconcilie as referÃªncias com as transaÃ§Ãµes.

- Uma chave de teste impÃµe este modo. A resposta indica `test: true`, `mode: "test"` e um URL sandbox. Verifique estes valores antes de continuar.

- O modo de teste nÃ£o cobra atravÃ©s de um prestador real. NÃ£o comprova a ativaÃ§Ã£o de um mÃ©todo ou moeda em produÃ§Ã£o. Os webhooks de teste podem chegar aos destinos configurados: isole o processamento de teste.

- A base recomendada Ã© `https://circus-pay.com/api`. Os caminhos das integraÃ§Ãµes existentes nÃ£o mudam. Esta documentaÃ§Ã£o nÃ£o exige migraÃ§Ã£o.

