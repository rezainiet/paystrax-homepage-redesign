---
name: circuspay-integration
description: "Integra CircusPay con il tuo assistente di sviluppo."
---

# CircusPay integration

Usa questo skill per le integrazioni CircusPay richieste. Conserva struttura e integrazioni esistenti. Testa localmente o in sandbox. Lo skill non autorizza pagamenti reali, distribuzioni, modifiche dellâ€™account o webhook a terzi: queste azioni devono rientrare nella richiesta dellâ€™utente. Non inventare endpoint o parametri. Non modificare il motore CircusPay per far funzionare un esempio.

https://circus-pay.com/docs/it/

## Riferimenti mirati

- [Creare un checkout](references/create-payment.md)
- [Metodi di pagamento](references/payment-methods.md)
- [Checkout Studio e temi](references/themes.md)
- [Webhooks](references/webhooks.md)
- [Transazioni e stati](references/transactions.md)
- [ModalitÃ  test](references/testing.md)

## Da ricordare

- Crea una chiave di test nel portale esercenti. Memorizzala sul server in `CIRCUSPAY_SECRET_KEY`. Non inserire mai la chiave segreta in una pagina web o unâ€™app mobile.

- Lâ€™importo Ã¨ espresso in unitÃ  minori: `2499` corrisponde a **24,99 EUR**. Usa un `orderId` univoco per ogni nuovo ordine.

- Leggi `url` nella risposta JSON e reindirizza il browser esattamente a quellâ€™URL. Il dominio puÃ² variare secondo la configurazione dellâ€™account: non ricostruirlo.

- Configura un [webhook firmato](https://circus-pay.com/docs/it/webhooks/) e verifica ordine, importo, valuta e stato. Una visita allâ€™URL di ritorno non dimostra il pagamento.

- Limita i metodi proposti. Non abilita un metodo non disponibile per lâ€™account.

- Lâ€™elenco limita i metodi autorizzati; non li attiva. Un elenco vuoto o con soli valori sconosciuti non disabilita tutti i pagamenti: la creazione ignora questa restrizione.

- Lâ€™account deve consentire BLIK e il flusso selezionato deve supportare PLN. Per aggiungere le carte, usa `["blik", "card"]`.

- Crea e attiva il tema in Checkout Studio. Copia lâ€™identificativo e invialo in `theme_id` quando crei il checkout.

- Lâ€™API verifica che il tema sia attivo e appartenga allâ€™account. La configurazione viene salvata con il link. Unâ€™impostazione di marchio imposta allâ€™account puÃ² avere prioritÃ .

- Senza `theme_id`, lâ€™integrazione mantiene il comportamento abituale. Il parametro storico `template` conserva la gestione di compatibilitÃ ; per un tema salvato, preferisci `theme_id`.

- Per un link non riutilizzabile e un riferimento esistente, lâ€™API puÃ² restituire `reused: true` e `alreadyPaid`. Controlla questi campi e lo stato prima di riavviare il pagamento. Non Ã¨ una garanzia generale di idempotenza per tutti gli endpoint.

- `X-ONIPAY-Signature` contiene lâ€™HMAC-SHA256 esadecimale del corpo HTTP originale, calcolato con il segreto del webhook. Verifica il corpo esatto ricevuto prima di ricodificare il JSON.

- Questo frammento verifica solo la firma. Aggiungi archiviazione persistente, deduplicazione e logica degli ordini prima di rispondere con 2xx. Il timeout di consegna HTTP Ã¨ di 10 secondi.

- Gli eventi di pagamento usano una struttura con `type`, `created` e `data`. Il contenuto di `data` dipende dal flusso. Non presumere uno schema identico per tutti gli eventi; riconcilia i riferimenti con le transazioni.

- Una chiave di test impone questa modalitÃ . La risposta indica `test: true`, `mode: "test"` e un URL sandbox. Verifica questi valori prima di continuare.

- La modalitÃ  test non incassa tramite un fornitore reale. Non dimostra che un metodo o una valuta siano abilitati in produzione. I webhook di test possono raggiungere le destinazioni configurate: isola lâ€™elaborazione di test.

- La base consigliata Ã¨ `https://circus-pay.com/api`. I percorsi delle integrazioni esistenti restano invariati. Questa documentazione non impone migrazioni.

