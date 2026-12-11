# Migration vers la nouvelle boutique Shopify

> **Export fait le 11 déc. 2026**, en lecture seule : rien n'a changé dans l'ancienne boutique (`fjviid-pb.myshopify.com`, myplush.us).
> **Import : à faire** dans une nouvelle session Claude connectée à la nouvelle boutique.
>
> ⚠️ **Garder l'ancienne boutique ouverte jusqu'à la fin de l'import.** La nouvelle boutique va chercher les 110 fichiers directement sur l'ancienne : le conteneur de Claude ne peut pas les télécharger.

## Point du 11 déc. au soir : à lire en premier

- **Connexion.** Dans la session de l'export, le changement de boutique a coupé l'accès Shopify. Yasser reconnecte Shopify sur claude.ai/customize/connectors (la **nouvelle** boutique, avec l'accès aux thèmes), puis ouvre une nouvelle session.
- **Images.** Yasser pense les avoir déjà importées lui-même. Commencer par comparer les fichiers de la nouvelle boutique à `files` dans l'export, par nom. N'ajouter que les manquants. Noter les noms qui ont changé, par exemple avec un suffixe ajouté par Shopify : il faudra les corriger dans le thème.
- **Thème.** Yasser télécharge le zip et l'importe sans le publier.
- **Politiques.** Les versions Contact et Conditions au nom de LESBOUT LLC sont dans `policies/*-LLC-a-valider.html`. Les montrer à Yasser et ne les appliquer qu'après son oui.
- **Shopify Payments.** Le dossier est en cours : LLC à membre unique, et le représentant est l'oncle. La question du SSN reste ouverte. L'import n'en dépend pas.

## Le dossier

| Fichier | Contenu |
|---|---|
| `export-ancienne-boutique-2026-12-11.json` | Tout ce que l'API lit : boutique, 3 produits, collection, pages, menus, codes promo, métaobjet `plush_bundle` (définition + entrée), livraison, marchés, applis, 111 fichiers (noms, textes alternatifs, sources des vidéos) |
| `policies/refund-policy.html`, `policies/shipping-policy.html` | Copies exactes des versions en ligne (empreinte SHA-256 identique à celle de Shopify). Pour référence |

Pour l'import, prendre les politiques de `shopify/policies/` : même texte que la boutique, avec l'email cliquable en plus. Contact et Conditions y sont identiques à la boutique.

---

## 1. Avant l'import : Yasser (≈ 15 min)

1. **Créer la nouvelle boutique au nom d'un adulte.** Réglages :
   - langue principale **anglais** ;
   - devise USD ;
   - poids en kg ;
   - fuseau de Bruxelles ;
   - le plan Basic suffit (l'ancienne était en Advanced).
2. **Le thème.**
   - Dans l'ancienne boutique : Boutique en ligne > Thèmes > olivia-15-2-7 > « … » > Télécharger le fichier du thème. Le zip arrive par email.
   - Dans la nouvelle boutique : Thèmes > Ajouter un thème > Importer le zip.
   - **Ne pas le publier** : Claude le vérifie d'abord.
   - Olivia ne vient pas du Theme Store de Shopify : il n'y a pas de licence Shopify à racheter. Si son vendeur demande une clé de licence, la ressaisir.
3. **Connecter Claude à la nouvelle boutique.** Sur claude.ai/customize/connectors, reconnecter Shopify sur la nouvelle boutique **en donnant l'accès aux thèmes**, sinon l'édition du thème est refusée, comme le 11 déc.
4. Ouvrir une **nouvelle session** et écrire : « Importe shopify/migration dans la nouvelle boutique ».

---

## 2. L'import : Claude, dans l'ordre

| # | Quoi | Comment |
|---|---|---|
| 0 | **Garde-fou** | `shop { myshopifyDomain }`. Si c'est `fjviid-pb.myshopify.com`, c'est l'ancienne boutique : **on arrête tout** |
| 1 | **110 fichiers** (102 images, 8 vidéos) | Utiliser `fileCreate` par lots de 25. Pour chaque fichier :<ul><li>`originalSource` = préfixe CDN (`source.cdn_fichiers`) + nom ;</li><li>`filename` = **le même nom** ;</li><li>`alt` repris de `files.alts`.</li></ul>Pour les vidéos, prendre la source mp4 de l'export. Attendre que le statut passe à `READY`. Avec les mêmes noms, les liens `shopify://shop_images/…` du thème restent bons |
| 2 | **3 produits** | Utiliser `productSet` (synchronous), avec les fichiers de l'étape 1 donnés par ID, dans l'ordre de l'export. Garder :<ul><li>les mêmes handles et prix ;</li><li>les variantes dans le même ordre : **le Duo en 1er**, car le bundle lit les variantes dans l'ordre ;</li><li>la catégorie ;</li><li>`templateSuffix: "cardridge"` sur la cartouche ;</li><li>le métachamp `seo.hidden` = 1 sur Shipping Protection.</li></ul>Canaux : voir `canaux` dans l'export. Shipping Protection va sur la Boutique en ligne **seulement**, sinon elle entre dans le catalogue Meta |
| 3 | **Collection** `frontpage` | Une boutique neuve l'a souvent déjà : la reprendre et y ajouter le pommeau |
| 4 | **Pages** `contact` et `our-story` | `contact` a le modèle « contact » et peut déjà exister. `our-story` prend le modèle par défaut |
| 5 | **Menus** `main-menu` et `footer` | Ils existent dans une boutique neuve : utiliser `menuUpdate`, avec des liens vers les nouveaux IDs |
| 6 | **Métaobjet** `plush_bundle` | Créer d'abord la définition : 40 champs, accès storefront `PUBLIC_READ`, sinon le bloc des packs reste vide. Puis créer l'entrée `main`, en retrouvant ses 4 images par nom de fichier |
| 7 | **Code** `PLUSHFAM` | −20 %, une fois par client, cumulable avec la livraison seulement |
| 8 | **Livraison** | Profil général : zones « United States » et « Rest of world », gratuites, avec les mêmes noms et descriptions |
| 9 | **Marchés** | United States et International. Si l'API bloque, Yasser les crée dans Paramètres > Marchés |
| 10 | **Politiques** | `shopPolicyUpdate`. Remboursement et livraison viennent de `shopify/policies/`. Contact et Conditions viennent de `policies/*-LLC-a-valider.html`, **après le oui de Yasser** |
| 11 | **Thème** | <ul><li>Chercher `1112/3618/6451` (les anciennes URLs du CDN) et les vidéos `.mov`, puis les corriger ;</li><li>Poser le hero v5.1 (`shopify/liquid-perso/plush-hero.liquid`, après l'upload de `cut-face.png`) ;</li><li>Faire une capture d'écran du résultat.</li></ul>**On ne publie qu'après le oui de Yasser** |
| 12 | **Emails** | Remplacer l'ancien préfixe CDN par le nouveau dans les fichiers listés sous `cdn_en_dur`. Les noms de fichiers ne changent pas |
| 13 | **Contrôle final** | Tableau ancien / nouveau : fichiers, produits, prix, variantes, pages, menus, code, zones |

---

## 3. Après l'import : Yasser

- [ ] **Applis**
  - Judge.me, **sans** les anciens avis.
  - Digital Products : remettre `assets/ebook/Plush-Know-Your-Water.pdf` sur le pommeau.
  - Facebook & Instagram : portefeuille de ta mère, nouveau pixel.
  - Shopify Inbox, si tu veux le chat.
  - Translate & Adapt ne sert plus si la boutique est en anglais. Filey, seulement si tu t'en servais.
- [ ] **Emails** : coller les 9 modèles et l'email de l'ebook (`shopify/notifications/plush/`), une fois que Claude a changé les URLs. Directement en anglais, puisque c'est la langue principale.
- [ ] **Paiements** : Shopify Payments au nom du nouveau propriétaire.
- [ ] **Confidentialité** : activer la page « Your privacy choices » et générer la politique de confidentialité depuis le modèle de Shopify. Puis mettre le modèle `our-story` sur la page `data-sharing-opt-out`.
- [ ] **Clients** : la boutique n'a aucune vraie commande. S'il y a des inscrits à la newsletter, faire Clients > Exporter, puis Importer. **Le CSV ne va jamais dans le dépôt.**
- [ ] **Tracking** (CLAUDE.md §5) :
  - pixel en « Always on » ;
  - partage des données sur « Maximum » ;
  - un achat test ;
  - dédoublonnage vérifié.
- [ ] **Domaine myplush.us, en dernier**, quand tout est vérifié : Paramètres > Domaines.
  - S'il a été acheté chez Shopify : le transférer vers l'autre boutique.
  - S'il a été acheté ailleurs : le retirer de l'ancienne boutique et le connecter à la nouvelle.
  - Ensuite, revérifier le domaine dans Meta Business.
- [ ] **Fermer l'ancienne boutique** seulement quand le domaine est transféré, l'import vérifié et les emails à jour.

---

## 4. Ce qui ne part pas

| Élément | Pourquoi |
|---|---|
| 166 avis Judge.me, métachamps `reviews.*` et `judgeme.*`, `avis_plush.txt` | Ils ne viennent pas de vrais clients (CLAUDE.md §7) |
| Code `Plushya2s` (−100 %) | Code de test |
| Politique de confidentialité, page `data-sharing-opt-out`, faits « knowledge base », menu du compte client | Shopify les génère lui-même |
| 12 thèmes non publiés | Anciens essais |
| Blog « Actualités » | Vide |
| Commandes | Aucune vraie : la #1001 était un achat test |
| 4 719 textes anglais du thème | Ils viennent des fichiers de langue du thème : ils sont déjà dans le zip |

---

## 5. À trancher, sans bloquer l'import

1. La politique de livraison dit « We ship to addresses in the United States », alors que la boutique livre 237 pays. Il faut aligner l'un ou l'autre.
2. « All import duties and customs fees are included » : à confirmer **par écrit** avec le nouveau fournisseur (DDP, CLAUDE.md §3).
3. **Confirmé le 11 déc. : la nouvelle boutique est au nom de LESBOUT LLC**, une LLC du Wyoming à membre unique (celle de l'oncle de Yasser). Avant d'importer les politiques, adapter le texte de Contact (« based in Belgium ») et l'article 11 des Conditions (droit belge). Le nom et l'adresse légaux sont ceux de la lettre EIN, que Yasser a. Ses papiers ne vont pas dans le dépôt.
