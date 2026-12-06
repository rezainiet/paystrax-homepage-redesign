---
name: circuspay-integration
description: "Integrieren Sie CircusPay mit Ihrem Entwicklungsassistenten."
---

# CircusPay integration

Verwenden Sie diesen Skill fÃ¼r angeforderte CircusPay-Integrationen. Behalten Sie Struktur und bestehende Integrationen bei. Testen Sie lokal oder in der Sandbox. Der Skill erlaubt keine echten Zahlungen, Bereitstellungen, KontoÃ¤nderungen oder Webhooks an Dritte: Diese Aktionen mÃ¼ssen vom Nutzerauftrag gedeckt sein. Erfinden Sie keine Endpunkte oder Parameter. Ã„ndern Sie die CircusPay-Engine nicht, um ein Beispiel funktionsfÃ¤hig zu machen.

https://circus-pay.com/docs/de/

## Gezielte Referenzen

- [Checkout erstellen](references/create-payment.md)
- [Zahlungsmethoden](references/payment-methods.md)
- [Checkout Studio & Designs](references/themes.md)
- [Webhooks](references/webhooks.md)
- [Transaktionen & Status](references/transactions.md)
- [Testmodus](references/testing.md)

## Wichtig

- Erstellen Sie einen TestschlÃ¼ssel im HÃ¤ndlerportal. Speichern Sie ihn serverseitig in `CIRCUSPAY_SECRET_KEY`. Binden Sie den geheimen SchlÃ¼ssel niemals in Webseiten oder mobile Apps ein.

- BetrÃ¤ge werden in kleinsten WÃ¤hrungseinheiten angegeben: `2499` entspricht **24,99 EUR**. Verwenden Sie fÃ¼r jede neue Bestellung eine eindeutige `orderId`.

- Lesen Sie `url` aus der JSON-Antwort und leiten Sie den Browser genau dorthin weiter. Die Domain kann je nach Kontokonfiguration variieren: Setzen Sie sie nicht selbst zusammen.

- Konfigurieren Sie einen [signierten Webhook](https://circus-pay.com/docs/de/webhooks/) und prÃ¼fen Sie Bestellung, Betrag, WÃ¤hrung und Status. Ein Aufruf Ihrer RÃ¼ckkehr-URL ist kein Zahlungsnachweis.

- SchrÃ¤nkt angebotene Methoden ein. Aktiviert keine fÃ¼r Ihr Konto nicht verfÃ¼gbare Methode.

- Diese Liste schrÃ¤nkt erlaubte Methoden ein; sie aktiviert sie nicht. Eine leere Liste oder ausschlieÃŸlich unbekannte Werte deaktivieren nicht alle Zahlungen: Die Erstellung ignoriert dann diese EinschrÃ¤nkung.

- Das Konto muss BLIK erlauben und der gewÃ¤hlte Ablauf PLN unterstÃ¼tzen. FÃ¼r zusÃ¤tzliche Kartenzahlungen verwenden Sie `["blik", "card"]`.

- Erstellen und aktivieren Sie Ihr Design im Checkout Studio. Kopieren Sie seine Kennung und Ã¼bergeben Sie sie beim Erstellen des Checkouts als `theme_id`.

- Die API prÃ¼ft, ob das Design aktiv ist und Ihrem Konto gehÃ¶rt. Seine Konfiguration wird mit dem Link gespeichert. Eine verbindliche Markenkonfiguration Ihres Kontos kann Vorrang haben.

- Ohne `theme_id` bleibt das bisherige Verhalten Ihrer Integration erhalten. Der Ã¤ltere Parameter `template` behÃ¤lt seine KompatibilitÃ¤tsbehandlung; fÃ¼r gespeicherte Designs bevorzugen Sie `theme_id`.

- Bei einem nicht wiederverwendbaren Link und vorhandener Referenz kann die API `reused: true` und `alreadyPaid` liefern. PrÃ¼fen Sie diese Felder und den Status vor einem erneuten Zahlungsversuch. Dies ist keine allgemeine Idempotenzgarantie fÃ¼r alle Endpunkte.

- `X-ONIPAY-Signature` enthÃ¤lt den hexadezimalen HMAC-SHA256 des unverÃ¤nderten HTTP-Bodys, berechnet mit dem Webhook-Geheimnis. PrÃ¼fen Sie exakt den empfangenen Body vor erneuter JSON-Kodierung.

- Dieses Beispiel prÃ¼ft nur die Signatur. ErgÃ¤nzen Sie dauerhafte Speicherung, Deduplizierung und Bestelllogik, bevor Sie mit 2xx antworten. Das HTTP-Zustellzeitlimit betrÃ¤gt 10 Sekunden.

- Zahlungsereignisse verwenden eine HÃ¼lle mit `type`, `created` und `data`. Der Inhalt von `data` hÃ¤ngt vom Ablauf ab. Gehen Sie nicht von einem einheitlichen Schema aus; gleichen Sie Referenzen mit Ihren Transaktionen ab.

- Ein TestschlÃ¼ssel erzwingt diesen Modus. Die Antwort enthÃ¤lt `test: true`, `mode: "test"` und eine Sandbox-URL. PrÃ¼fen Sie diese Werte, bevor Sie fortfahren.

- Der Testmodus zieht kein Geld Ã¼ber einen echten Anbieter ein. Er beweist keine Aktivierung einer Methode oder WÃ¤hrung in Produktion. Test-Webhooks kÃ¶nnen konfigurierte Ziele erreichen: Trennen Sie die Testverarbeitung.

- Die empfohlene Basis ist `https://circus-pay.com/api`. Bestehende Integrationspfade bleiben unverÃ¤ndert. Diese Dokumentation erfordert keine Migration.

