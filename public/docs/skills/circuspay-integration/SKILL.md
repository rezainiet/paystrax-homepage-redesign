---
name: circuspay-integration
description: "IntÃ©grez CircusPay avec votre assistant de dÃ©veloppement."
---

# CircusPay integration

Utilisez ce skill pour les intÃ©grations CircusPay demandÃ©es. Conservez la structure et les intÃ©grations existantes. Testez localement ou en sandbox. Ce skill nâ€™autorise ni paiement rÃ©el, ni dÃ©ploiement, ni modification de compte, ni envoi de webhook Ã  un tiers : ces actions doivent relever de la demande de lâ€™utilisateur. Nâ€™inventez pas dâ€™endpoint ou de paramÃ¨tre. Ne modifiez pas le moteur CircusPay pour faire fonctionner un exemple.

https://circus-pay.com/docs/

## RÃ©fÃ©rences ciblÃ©es

- [CrÃ©er un checkout](references/create-payment.md)
- [Moyens de paiement](references/payment-methods.md)
- [Checkout Studio & thÃ¨mes](references/themes.md)
- [Webhooks](references/webhooks.md)
- [Transactions & statuts](references/transactions.md)
- [Mode test](references/testing.md)

## Ã€ retenir

- CrÃ©ez une clÃ© de test dans votre espace marchand. Stockez-la sur votre serveur dans `CIRCUSPAY_SECRET_KEY`. Nâ€™insÃ©rez jamais votre clÃ© secrÃ¨te dans une page web ou une application mobile.

- Le montant est exprimÃ© en unitÃ©s mineures : `2499` correspond Ã  **24,99 EUR**. Utilisez un `orderId` unique pour chaque nouvelle commande.

- Lisez `url` dans la rÃ©ponse JSON et redirigez le navigateur vers cette URL exacte. Le domaine peut varier selon la configuration de votre compte : ne le reconstruisez pas.

- Configurez un [webhook signÃ©](https://circus-pay.com/docs/webhooks/) et vÃ©rifiez la commande, le montant, la devise et son statut. Une visite sur votre URL de retour nâ€™est pas une preuve de paiement.

- Restriction des moyens proposÃ©s. Ne permet pas dâ€™activer un moyen indisponible pour votre compte.

- Cette liste restreint les moyens autorisÃ©s ; elle ne les active pas. Une liste vide ou composÃ©e uniquement de valeurs inconnues nâ€™est pas une maniÃ¨re de dÃ©sactiver tous les paiements : le code de crÃ©ation ignore alors cette restriction.

- Le compte doit autoriser BLIK et le parcours retenu doit accepter PLN. Pour ajouter la carte, utilisez `["blik", "card"]`.

- CrÃ©ez et activez votre thÃ¨me dans Checkout Studio. Copiez son identifiant, puis transmettez-le dans `theme_id` lors de la crÃ©ation du checkout.

- Lâ€™API vÃ©rifie que le thÃ¨me est actif et appartient Ã  votre compte. Sa configuration est enregistrÃ©e avec le lien. Une configuration de marque imposÃ©e Ã  votre compte peut prendre la prioritÃ©.

- Sans `theme_id`, votre intÃ©gration continue dâ€™utiliser son comportement habituel. Le paramÃ¨tre historique `template` conserve son traitement de compatibilitÃ© ; pour un thÃ¨me enregistrÃ©, privilÃ©giez `theme_id`.

- Pour un lien non rÃ©utilisable et une rÃ©fÃ©rence dÃ©jÃ  existante, lâ€™API peut renvoyer `reused: true` et `alreadyPaid`. VÃ©rifiez ces champs et le statut avant de relancer un paiement. Ce comportement ne constitue pas une garantie gÃ©nÃ©rale dâ€™idempotence pour tous les endpoints.

- `X-ONIPAY-Signature` contient le HMAC-SHA256 hexadÃ©cimal du corps HTTP brut, calculÃ© avec le secret du webhook. VÃ©rifiez le corps exact reÃ§u, avant toute rÃ©-encodage JSON.

- Ce fragment vÃ©rifie uniquement la signature. Ajoutez votre stockage durable, la dÃ©duplication et votre logique de commande avant de rÃ©pondre avec un statut 2xx. Le dÃ©lai de livraison HTTP est de 10 secondes.

- Les Ã©vÃ©nements de paiement utilisent une enveloppe avec `type`, `created` et `data`. Le contenu de `data` dÃ©pend du flux. Ne supposez pas que tous les Ã©vÃ©nements partagent un schÃ©ma identique ; rapprochez les rÃ©fÃ©rences avec vos transactions.

- Une clÃ© de test impose ce mode. La rÃ©ponse indique `test: true`, `mode: "test"` et une URL de sandbox. VÃ©rifiez ces valeurs avant de poursuivre.

- Le mode test nâ€™encaisse pas auprÃ¨s dâ€™un prestataire rÃ©el. Il ne prouve pas quâ€™un moyen ou une devise est activÃ© pour votre compte de production. Les webhooks de test peuvent atteindre vos destinations configurÃ©es : isolez votre traitement de test.

- La base recommandÃ©e est `https://circus-pay.com/api`. Les chemins historiques de vos intÃ©grations existantes restent inchangÃ©s. Cette documentation nâ€™introduit aucune migration obligatoire.

