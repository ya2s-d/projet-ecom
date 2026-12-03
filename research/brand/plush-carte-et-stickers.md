# PLUSH — carte d'insert + stickers : textes définitifs

> ⚠️ **3 déc. 2026 — tailles réelles du fournisseur : carte 105 × 74 mm (A7) et sticker 40 × 20 mm (logo `plush` crème sur brun, posé sur le dessus de la boîte).** Maquettes, textes et fichiers d'impression : `plush-intel/visuels/packaging/carte-sticker/` (`maquette.html`, `export.js`, `fait_sticker.py`). La carte 100 × 150 mm et les 2 stickers ci-dessous sont l'ancienne version.

> Réécrit le 3 octobre 2026 après trois corrections de Yasser :
> **(1)** l'avatar client manquait → `plush-avatar-client.md`, à lire avant celui-ci ·
> **(2)** aucune vidéo n'existe et il n'y en aura pas → **tous les QR vidéo supprimés,
> l'installation est entièrement sur le carton** · **(3)** une seule carte, pas deux.
> ⚠️ Remplacer `tryplush.com` par le domaine réel avant impression.

## La règle qui gouverne tout

**C'est la Chine qui imprime et qui insère. Tu ne pourras corriger ni une faute, ni un prix,
ni une offre.** Donc :

1. **Le minimum de mots possible** — chaque mot anglais est une coquille irréparable
2. **Rien d'imprimé qui puisse périmer** — ni date, ni prix, ni pourcentage
3. **Le QR pointe vers un chemin de TON domaine**, jamais vers un générateur de QR gratuit
   (leurs redirections expirent ou passent payantes, et la carte est tirée à 300 exemplaires)

**Conséquence du « pas de vidéo » : un seul QR sur toute la carte.** C'est mieux que trois.
Un QR unique se scanne, trois se regardent.

---

## UNE SEULE CARTE — 100 × 150 mm (4 × 6"), recto-verso

Elle part dans **les deux boîtes** (pommeau et recharges). Le fournisseur n'a aucune décision à
prendre, zéro frais de calage d'un second design, zéro risque d'inversion.

---

## RECTO — merci, puis l'installation

```
plush


Thank you.
You're one of our first customers. That matters more than you think.


────────────────────────────────────────────────────

INSTALLING YOUR PLUSH                 2 minutes. No tools.


1   Turn the water off.

2   Unscrew your old shower head by hand, counter-clockwise.
    If it won't budge, grip it with a dry dish towel.

3   Check the rubber washer sitting inside the Plush head.
    It's already in there. Leave it.

4   Screw Plush on by hand, clockwise, until it stops.
    Hand-tight is tight enough. No wrench. No tape. No plumber.

5   Run the water for 30 seconds before your first shower.
    A new filter releases a little carbon dust.
    It's normal, and it only happens once.


────────────────────────────────────────────────────

Something's off? [TON EMAIL] — we answer the same day.
```

### Pourquoi ces 5 étapes-là

| Étape | Ce qu'elle évite |
|---|---|
| 2 — *dry dish towel* | Le pommeau d'origine est entartré et collé. Sans ce détail, elle abandonne et demande un remboursement |
| 3 — *le joint est déjà dedans* | **La cause n°1 de fuite** sur un pommeau : le joint tombe et personne ne le remarque. Une fuite = un avis à 1 étoile |
| 4 — *no tape* | Le joint fait l'étanchéité, le téflon est inutile ici. Si on ne le dit pas, elle croit qu'il lui manque quelque chose |
| 5 — *carbon dust* | **La ligne la plus rentable de la carte.** Un charbon neuf relâche de la poussière noire au premier passage. Sans cette phrase, c'est la réclamation n°1 — et un remboursement coûte la marge entière |

⚠️ **À confirmer au fournisseur avant impression** : la cartouche arrive-t-elle **déjà montée
dans le pommeau** ? Si elle est livrée à part, il faut une étape de plus et l'étape 3 change.

---

## VERSO — version du 20 oct. 2026 (sans photo, sans dessin, sans QR)

> Décision de Yasser le 20 oct. : pas de visuel de cartouches, pas de QR. Le verso garde la
> comparaison au moment du changement de filtre, puis un merci et le code.

```
THE DAY YOU CHANGE YOUR FILTER

Hold the old one next to the new one.

We didn't make it brown. Your water did.


────────────────────────────────────────────────────

A little thank-you.
You trusted a brand this new. Here's a code for your next order.

            PLUSHFAM
       No minimum. No expiry.


[TON EMAIL]

Filter capabilities refer to what the filter is designed to reduce, not to the
guaranteed presence of those substances in your water.
```

Pourquoi « the day you change your filter » plutôt que « Day 90 » : la durée du filtre n'est pas
confirmée (la page produit dit 60 jours, à confirmer), et une durée imprimée en Chine ne se corrige
plus. Ce jour-là, tout le monde a une cartouche neuve en main, donc la comparaison marche aussi
pour l'acheteur du Solo.

### (Archive) Version du 3 oct. — ancien ordre du verso



**Filtre d'abord, avis ensuite, code en dernier.** L'ordre n'est pas décoratif :

| Position | Raison |
|---|---|
| **1. Le filtre brun** | Elle a la preuve **dans la main** au moment où elle lit la suite. Un avis demandé avant la preuve est un avis poli ; demandé après, c'est un avis qui raconte quelque chose |
| **2. L'avis** | On écrit **« tell us what you saw »**, jamais « leave us 5 stars ». Demander une note est ce qui a détruit graceease sur Trustpilot (« ships used products », 3 vidéos « Scam or Legit? » en un mois). On demande un **récit et une photo** |
| **3. Le code** | En dernier, pour qu'il ne ressemble pas à un paiement contre l'avis. Un code placé **avant** l'avis transforme la demande en achat d'avis — c'est interdit par Amazon, Google et Trustpilot, et ça se voit |

### Le code promo — les 3 règles d'un code imprimé

| Règle | Pourquoi |
|---|---|
| **Aucun chiffre dans le nom** — `PLUSHFAM`, pas `PLUSH20` | Tu peux passer de 20 % à 15 % ou à 25 % **dans Shopify, sans réimprimer 300 cartes**. C'est toute l'astuce |
| **Aucune date imprimée** — « no expiry » | Une date imprimée périme le stock de cartes. La durée se pilote dans Shopify |
| **Limité à 1 usage par client, dans Shopify** | Un code imprimé finit toujours sur Honey et RetailMeNot. La limite par client rend la fuite indolore |

**Valeur recommandée : −20 % sur les cartouches de rechange, sans minimum.**
Sur une cartouche à 29 $ ça coûte ~6 $. À comparer avec Afina, dont le pack « Buy 4 Get 2 Free »
est un −33 % permanent et se classe au rang 5 de ses ventes. 20 % est généreux sans brader, et
le rachat de cartouche est **le produit n°1 de la catégorie chez eskiin comme chez Afina**.

### Ce que la page /review doit faire, puisqu'il n'y a pas de vidéo

Une page simple, sur ton domaine, trois blocs :
1. **Un champ photo + un champ texte libre.** Rien d'autre, pas de formulaire à 8 cases
2. Juste en dessous : **les recharges, avec le code déjà appliqué**
3. Et l'abonnement en option secondaire

C'est la seule page qui transforme un client en deuxième commande **et** en contenu publicitaire.

---

## LES 2 STICKERS — inchangés, dans les deux boîtes

| | Quoi | Où | Taille |
|---|---|---|---|
| **1** | Le logo `plush` seul | Extérieur de la boîte, centré | **40 × 40 mm** (ou 45 × 18 mm si le mot seul) |
| **2** | Le rappel de date | **Collé sur la carte**, à l'intérieur | **50 × 25 mm** |

```
plush

Installed:   ___ / ___
Replace by:  ___ / ___
```

**Les DEUX dates sont des blancs**, volontairement. La durée réelle du filtre n'est pas tranchée :
la spec fournisseur dit 3 mois, Afina vend 60 jours. Tant que le chiffre n'est pas confirmé
**en gallons**, on n'imprime aucune durée.

**Un sticker neuf dans chaque boîte, recharges comprises** : à chaque remplacement elle en colle
un nouveau et le cycle repart. **C'est un rappel de rachat qui ne dépend ni de ta délivrabilité
email ni de sa mémoire.**

**Vinyle MAT obligatoire** — sur du brillant, le marqueur bave et part à l'eau.

---

## Réglages d'impression

| | |
|---|---|
| Carte | 100 × 150 mm + **3 mm de fond perdu** → document de 106 × 156 mm |
| Papier | 350 g, pelliculage mat |
| Police | **Jost** — titres Medium, textes Light/Regular |
| Couleurs | texte `#141414` sur fond `#F6F2ED` |
| Corps | titres 18-20 pt · texte 11-12 pt · mention légale **6 pt minimum** |
| QR | **20 mm minimum**, noir sur blanc, pas de logo au centre |
| Marge de sécurité | 5 mm — rien d'important plus près du bord |

---

## Le bloc à envoyer au fournisseur

```
ONE CARD, same card in every box (showerhead boxes and refill boxes).

CARD — 100 x 150 mm, double sided, 350 gsm, matte lamination, full colour,
3 mm bleed. Print exactly as in the supplied PDF, no changes.

STICKER 1 — logo, 40 x 40 mm, MATTE waterproof vinyl, black on white.
            Apply to the outside of the box, centered.

STICKER 2 — date reminder, 50 x 25 mm, MATTE waterproof vinyl, black on white.
            Apply on top of the card inside the box.
            MATTE is required: the customer writes on it with a pen.

One card and both stickers go in every single box.

QUESTION — please confirm in writing: is the filter cartridge already installed
inside the showerhead when it ships, or is it packed separately?

Please send a photo of the printed card and both stickers next to a ruler
before applying them to more than 10 units.
```

### Les 3 contrôles avant la série

1. **Le prix** — devis **avec et sans** carte insérée. 0,10 à 0,30 $ est normal. Au-delà de 1 $,
   on refuse : à 30 $ de DDP plafond, c'est 3 % pour un bout de carton
2. **La photo avec la règle** — avant qu'il en insère 100
3. **Le QR scanné depuis cette photo-là**, pas depuis ton écran

---

## Ce qui bloque encore

| Point | État |
|---|---|
| Cartouche pré-montée ou à part | ✅ Pré-montée (Yasser, 19 oct.) |
| Les 2 visuels du verso | ✅ **Réglé le 20 oct.** : des **dessins** de cartouches (neuve / couleur Day 30) remplacent les photos, qui n'existeront pas avant l'impression. Et l'étape 3 ne demande plus une cartouche neuve : l'acheteur du Solo n'en a pas |
| Le domaine | ⚠️ **La boutique n'a pas de domaine** (20 oct. : `fjviid-pb.myshopify.com`). À acheter **avant** d'imprimer : le QR et l'email en dépendent |
| La page `/review` | À créer avant d'imprimer : un QR qui tombe sur une 404 est pire que pas de QR. Le lien `/refill` est **retiré de la carte** (20 oct.) : le code marche sur le site sans URL imprimée |
