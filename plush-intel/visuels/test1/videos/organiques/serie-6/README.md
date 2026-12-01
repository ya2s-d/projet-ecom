# Série 6 (1er déc.) : un concours + 4 angles neufs

Rendu : `node render_video.js G0` … `G4` (Playwright + ffmpeg, 1080×1920, 30 i/s). Vraies photos du produit uniquement.
G0 a la voix (Brielle, dernière voix générée : « Follow and comment to win a huge Plush discount. »). G1 à G4 n'ont pas de voix : **ajouter un son dans l'appli** (compte pro : bibliothèque de sons commerciaux).

| Fichier | Angle | Durée | Légende (à copier) |
|---|---|---|---|
| `G0-concours.mp4` | Concours : s'abonner + commenter sa ville | 10,5 s | Giveaway. 3 winners get 50% off their Plush. Follow @tryplush and comment your city. Ends Dec 7. US only, 18+. Rules in the pinned comment. |
| `G1-cadeau-noel.mp4` | Idée cadeau, « order by Dec 4 » | 12,3 s | Gift idea for the one who has everything. Order by Dec 4 for Christmas delivery (US). Who would you get this for? |
| `G2-5-petits-achats.mp4` | 5 petits achats qui rendent un appart plus chic | 15,6 s | 5 cheap upgrades that make your place feel expensive. Which one are you doing first? |
| `G3-59-jours.mp4` | La garantie : « 59 jours pour le détester » | 12,4 s | On day 59, if you don't love it, you get all your money back. |
| `G4-devine-le-prix.mp4` | Devine le prix (commentaires) | 11,7 s | Guess the price before the reveal. Comment your guess. |

## À ne pas oublier
- **G1 ne se poste plus après le 4 déc.** : après, plus aucune promesse « livré pour Noël » (CLAUDE.md §8).
- **G0, le règlement est obligatoire** (concours aux US) : le coller en **commentaire épinglé** sous la vidéo.
- **Après le tirage (8 déc.)** : créer 3 codes à usage unique de −50 % dans Shopify (Claude peut le faire), les envoyer en message privé depuis @tryplush uniquement.
- Le prix (50 %, 3 gagnants, fin le 7 déc.) n'est qu'à l'écran : la voix dit seulement « a huge discount ». Pour changer le lot, on modifie `v.js` et on refait le rendu, sans crédit.

## Règlement du concours (commentaire épinglé, G0)
GIVEAWAY RULES. Open to legal US residents 18+. No purchase necessary. To enter, follow @tryplush and comment your city on this video (one entry per person). Ends Dec 7, 2026, 11:59 PM ET. 3 winners picked at random on Dec 8 and contacted by DM from @tryplush only. Prize: a one-time 50% off code for myplush.us, valid until Dec 31, 2026. Not sponsored, endorsed or administered by TikTok or Instagram. Sponsor: Plush (myplush.us).
