# PLAN — Mission Plush Intel

> Brief complet : `MISSION.md` (fait foi). Ce fichier = l'état réel de la mission. Repartir d'ici après une
> compaction ou dans une nouvelle session. Mémoire générale du projet : `../CLAUDE.md` (on garde UNE seule
> mémoire : le `CLAUDE.md` de fin de mission sera fusionné dans celui de la racine du dépôt, pas dupliqué).

**Démarrée le** 9 nov. 2026 · **Statut (11 déc.)** : ⚠️ **le test 1 n'a pas été lancé** (voir « Point du 11 déc. » juste en dessous) · créas prêtes (`visuels/test1/`) · réglages ads : `../CLAUDE.md` §4 et §5

## Point du 11 déc. 2026 — où on en est (à lire en premier)

Le 11 déc., Yasser se dit « perdu ». Rien n'a bougé depuis le 2 déc. : aucun commit, aucune autre session, QG pas mis à jour.

**Le test 1 n'a pas été lancé.** C'est déduit des données, **à faire confirmer par Yasser** :
- Shopify : 0 vraie commande. La #1001 (0,99 $, 20 nov.) et la #1002 (0 $, 2 déc. à 1h34, heure de Bruxelles) sont des achats tests ;
- QG : « Programmer la campagne pour mer. 6h00 », « Vérifier que les 2 ensembles diffusent » et les étapes J+1, J+3 et J+5 ne sont pas cochées ;
- cause probable : les blocages Meta après les profils « Plush US » des 1er-2 déc. (`../CLAUDE.md` §4).

**Ce qui est prêt** : la boutique ; l'achat test du 2 déc. ; 20 images pour l'ensemble A (choisies le 1er déc.) et 10 vidéos pour l'ensemble B (2 déc.) ; « Black Friday price » remplacé sur les visuels (2 déc.).

**Budget** : si aucune pub n'a tourné, le budget du test (750-900 € HT) et la réserve de 396 € sont intacts.

**Noël** : « Order by Dec 4 » est passé. Plus aucune promesse de livraison avant Noël.

**Plan proposé à Yasser le 11 déc. (pas encore validé)** :
1. Semaine du 14 déc. : l'école d'abord. Lun. 14 : oral d'anglais (The Help) ; mar. 15 : interro séquence 3 ; ven. 18 : bulletins et rencontre parents. Plush en pause, sauf le diagnostic Meta.
2. Lancer le test 1 pendant les vacances (dès le 21 déc.), avec les réglages de `../CLAUDE.md` §4, une fois le compte Meta de sa mère débloqué et le tracking revérifié. Raisons : il aura le temps de suivre J+1 à J+5, et les pubs coûtent en général moins cher après Noël.
3. Prochaine action : Yasser envoie une capture de ce qui bloque chez Meta.

**LLC de l'oncle (11 déc.)** : une LLC américaine existe déjà, au nom de l'oncle de Yasser (collègue de sa mère). Claude conseillait de garder le compte de la mère pour le test ; **Yasser choisit la LLC, pour avoir directement un portefeuille Meta vérifié**. Étapes : 1) l'oncle envoie les statuts (Articles of Organization), la lettre EIN (CP 575 ou 147C) et une preuve d'adresse au nom de la LLC ; 2) nom légal et adresse de la LLC sur myplush.us (mentions légales) ; 3) l'oncle crée le portefeuille avec son vrai profil et lance la vérification de l'entreprise ; 4) une fois vérifié, il ajoute la mère comme admin, puis compte pub, pixel, Page. Les admins restent de vrais profils. Conditions : l'oncle fait la vérification lui-même et ajoute la mère comme admin (jamais de prêt d'identifiants) ; le nom légal de la LLC sur myplush.us ; un accord écrit (à qui est Plush, qui touche l'argent, qui paie les impôts, ce qui se passe si on arrête) ; un comptable belge pour les impôts (formulaire 5472 aux US, taxe Caïman en Belgique). Sur le papier, tout ce que la LLC encaisse appartient à l'oncle.

**Suite du 11 déc. (soir)** :
- **Shopify** : forfait **Advanced** (vérifié par l'API). La promo « 3 mois à 1 € » se termine bientôt, ensuite ~384 €/mois HT (prix publics, à vérifier). Yasser voulait recréer la boutique pour ravoir la promo. **Conseil de Claude : ne pas migrer, passer en Basic (~36 €/mois HT)**. Ça économise ~350 €/mois en 5 minutes ; la migration ne gagne que ~100 € de plus et oblige à tout refaire (paiements, domaine, traductions, emails, pages, PLUSHFAM, apps). Pas encore confirmé par Yasser.
- **Email pro** : info@myplush.us acheté (~22 €). L'email de la boutique est encore info.tryplush@gmail.com : à changer dans Paramètres → Général.
- **Abonnements vus** : Higgsfield forfait Plus avec 0,09 crédit restant (conseil : couper le renouvellement jusqu'à la prochaine production) ; Krea gratuit. Apps Shopify, Trendtrack et forfait Claude : pas visibles, à demander.
- **Organique Instagram : des vidéos « codées »** (animations HTML/JS rendues en MP4 9:16, comme les tendances « Everyone in my town played GTA 6 except me » ou « un mec qui parle à Claude »). Claude les fabrique dans le conteneur : Playwright, ffmpeg (libx264) et Node 22 sont présents (vérifié). Elles utilisent les 4 photos détourées de `assets/produit/detoures/` et les plans filmés par Yasser, donc 0 € de crédits.
  - Connecteur proposé : **Windsor.ai for Social Media** (publication et stats). Il ne voit que le compte de Yasser, pas les tendances. Les tendances viennent de son fil : 2-3 captures par exemple, plus ce qu'on entend ou ce qu'on lit. La tendance GTA 6 est trop récente pour Claude : attendre son exemple.
  - Les sons tendance s'ajoutent à la main dans l'appli Insta. Le compte Insta doit être professionnel ; si une connexion Facebook est demandée, c'est le profil de la mère seulement.
  - Formats autorisés : « this is a shower head from 1998 », le coût réel sur 12 mois, le rapport public sur l'eau (CCR) d'une ville US, l'installation filmée avec un chrono. Les règles §6 et §7 de CLAUDE.md s'appliquent. « Parler à Claude » = une vraie conversation.
  - Rythme : une session par semaine pour préparer la semaine et lire les stats.
- **Ordre proposé** :
  1. Le 11 au soir : Basic, l'email, Higgsfield sans renouvellement.
  2. 12-18 déc. : pause (Pizza Hut, oral The Help le lun. 14, interro le mar. 15).
  3. Docs de l'oncle reçus : BM vérifié.
  4. Vacances, dès le 21 : petits problèmes de la fiche, puis les vidéos.
  5. BM prêt : test 1 avec les réglages du §4.

**Questions ouvertes** :
- Il reste combien pour le test (il faut ~1 000 € débités) ?
- Quel est le plugin Insta trouvé par Yasser ? Shopify est-il passé en Basic ?
- La campagne a-t-elle tourné, même un peu ?
- Qu'est-ce qui bloque chez Meta ?
- Le QG est à nettoyer : tâches Plush datées du 1er au 7 déc., interros de début décembre encore « à faire », objectifs à 0. Proposé à Yasser, pas encore fait.

**Tokens** : Yasser ouvre une nouvelle session le 11 déc. pour consommer moins. La session « Mission Plush Intel » (10 nov. - 11 déc.) valait ~454 € au prix de l'API.

## Calendrier qui commande tout

| Date | Événement | Conséquence |
|---|---|---|
| 9 nov. | Démarrage | — |
| 27 nov. | Black Friday | CPM en hausse dès ~20 nov. (à sourcer en Phase 0) |
| 30 nov. | Cyber Monday | — |
| ~4-8 déc. | Dernière commande livrée avant Noël si 12 jours ouvrés (pire cas annoncé) | estimation : 24 déc. − 12 jours ouvrés = 8 déc., moins 1-2 j de préparation |
| ~14 déc. | Idem si 7 jours réels (délai constaté par le fournisseur) | estimation |

## Section 2 du brief — ce qu'on sait déjà

| Élément | Valeur | Statut / source |
|---|---|---|
| URL | myplush.us (Shopify `fjviid-pb.myshopify.com`) | FAIT — API Shopify |
| Plateforme | Shopify, thème « olivia-15-2-7 » | FAIT — API |
| Marché | **États-Unis**, anglais, USD (langue principale de la boutique = fr, clients US servis en en) | FAIT — API + `../CLAUDE.md` |
| Offres | Solo **59,99 $** (barré 115 $) · Duo **74,99 $** (barré 144,02 $, « Best Value ») · cartouche **29 $** · Shipping Protection (SKU) · livraison US offerte 7-12 jours ouvrés · garantie 60 jours | FAIT — site en ligne 9 nov. |
| Cartouche | Site : « every 60 days » · bloc abonnement (pas encore actif) : « every 3 months » | ⚠️ incohérence ouverte — durée réelle fournisseur inconnue |
| COGS (DDP, livraison + droits inclus) | Solo **21,50 €** · Duo **27,08 €** · cartes 9,72 €/200 · stickers 8,60 €/100 | FAIT — devis fournisseur n°1, `../CLAUDE.md` 20-22 oct. |
| Cartouche seule envoyée seule | inconnu | ❓ à demander |
| Frais de paiement | **4,9 % + 0,25 €** : carte « internationale » 2,9 % + 0,25 € (plan Advanced, BE) + conversion de devise 2 % | FAIT 10 nov. (shopify.com/be-en/pricing + help.shopify.com). Les 1,6 % cités par Yasser = cartes européennes |
| Marge / CPA de break-even | Duo 34,97 $ · Solo 28,07 $ → **CPA BE 32,90 $ ≈ 28 €**, ROAS BE 2,14 (mix 70/30) | ✅ Phase 1, 10 nov. Si TVA 21 % sur les pubs Meta : ≈ 23 € lus dans Ads Manager (❓ à confirmer) |
| Avis Plush | source inconnue (un fichier `avis_plush.txt` existe dans Contenu > Fichiers, 27 oct.) | ❓ à demander |
| Historique ads | aucune campagne lancée à ce jour (pixel Meta installé) | INFÉRENCE — `../CLAUDE.md` 9 nov., à confirmer |
| Outils spy | TrendTrack : abonnement expiré le 5 oct., le connecteur demande une reconnexion · export du 4 oct. disponible | FAIT |
| Concurrents connus | eskiin, Afina (+ Showerlabs), Jolie, Sproos, Hello Klean, Water2, Puure, Filterbaby, Santevia, FlowPure, Clover & Cove, Lucinn, Unchemed, Vedya Home, Oasis Biolabs (ES), GetSeoni (FR), Pureva (FR), Canopy, riviage, Showery (UK), Stone-Stream, Mineral Stream, Mizsei… | FAIT — `../research/` |

## Inventaire des outils (9 nov.)

| Outil | État |
|---|---|
| Recherche web, fetch | ✅ |
| Navigateur automatisé | ✅ Playwright + Chromium (Node). Python Playwright à installer si besoin |
| Python, ffmpeg, faster-whisper (transcription fr/en) | ✅ |
| pandas, yt-dlp, youtube-transcript-api | à installer (PyPI accessible) |
| MCP Shopify (données boutique) | ✅ |
| MCP TrendTrack | ❌ à reconnecter (abonnement expiré) |
| Meta Ad Library | ❌ requête directe refusée (403) depuis cet environnement · API Graph joignable mais token requis · navigateur à tester |
| TikTok Creative Center | ✅ joignable (200) |
| Amazon US | ✅ joignable (200) |
| Reddit, Trustpilot | ❌ 403 depuis cet environnement → sources de remplacement à trouver |
| Krea (génération d'images) | 0 crédit |

## Ce qu'on réutilise (on ne repart pas de zéro)

- `../research/trendtrack-export/ads-final-4oct.md` + `.json` : 294 créas concurrentes, 52 pages, 884 778 $ de dépense vérifiée (UE/UK)
- `../research/top100-creas.json`, `../research/angles-concurrents.md` (2 nov.)
- `../research/brand/plush-avatar-client.md` (Megan, v2 du 21 oct.) — construite depuis la copy des concurrents, **pas** depuis la VOC → à confronter aux données de la Phase 5
- `../research/brand/plush-faq.md`, `plush-accordeons.md`, `plush-identite.md`
- La liste close des interdits (`../CLAUDE.md`, 4 oct.)
- 3 formations vidéo (49 vidéos) en cours de transcription → `00_knowledge/formations/`

## Conseils du media buyer de Yasser (9 nov., rapportés par Yasser)

- 25-30 créas, **150/jour en CBO**, **2 ad sets** (vidéos / natives+statiques) — séparer ne change pas la perf, ça sert à lire la data
- Mix type pour 15 créas : 5 natives · 5 VSL · 5 statiques
- 70 % de créas bas de funnel, 30 % haut de funnel
- Varier les VSL : cartoon, chanson, éducatif 3-4 min, UGC…
- Au scaling : 80 % du budget en scaling, 20 % en test · tests dans une **nouvelle CBO** · les créas gagnantes passent dans la CBO de scaling **par post ID**
- Nuance sourcée : l'aide Meta liste « ajouter une ad à un ad set » comme modification importante (peut relancer l'apprentissage) ; un test de Jon Loomer (2025) ne l'a pas observé → traiter comme un risque, pas une certitude (sources : jonloomer.com/qvt/new-ads-learning-phase/, insights.vaizle.com)

## Phases

| Phase | Livrable | Statut |
|---|---|---|
| Démarrage | arborescence, `MISSION.md`, `PLAN.md` | ✅ 9 nov. |
| 🛑 A | plan + questions | ✅ envoyé 9 nov. — en attente |
| 0 Formation | `00_knowledge/playbook-meta-ads-2026.md` + fiches formations | ✅ playbook 10 nov. (§0-16, ~14 000 mots, calé sur la décision de Yasser : 30 créas, 1 CBO, 2 ensembles, 5 j) · **fiches formations arrêtées le 10 nov. à la demande de Yasser** (trop de tokens). Gardé : formation B §1-3, dont les passages « combien de créas » (§3.1). Formations 1 et A : squelettes seulement |
| 1 Audit Plush | `01_produit/audit-produit-offre.md` | ✅ 10 nov. |
| 2 Marché | `02_marche/analyse-marche.md` + `amazon-bestsellers-2026-11-10.csv` | ✅ 10 nov. Trends bloqué (429) → consigne de 3 min pour Yasser en §7 · TikTok Creative Center non consulté · §5 réglementaire écrit sans recherche, à revérifier |
| 3 Concurrents | `03_concurrents/liste-concurrents.csv` + `shortlist.md` | ✅ 10 nov. : 32 concurrents (6 premium · 10 directs · 6 dropshippers · 4 Amazon · 6 substituts), shortlist de 12. Activité pub = export du 4 oct. (Ad Library inaccessible) |
| 🛑 B | playbook 10 lignes · audit 10 lignes · shortlist | ✅ envoyé le 10 nov. — en attente |
| 4 Teardown ads | `ads-database.csv`, teardowns, `synthese-ads.md` | 🟠 10 nov., version courte : `ads-database.csv` (294 créas de l'export du 4 oct., colonnes du brief, classement automatique à vérifier, âge/sexe non collectés) + `synthese-ads.md` = **catalogue de 12 formats à reproduire en IA** + top 15. Teardowns et landing pages par marque reportés (priorité : lancement ≤ 18-19 nov.). À mettre à jour avec les captures de Yasser |
| 5 VOC | `verbatims.csv`, `synthese-voc.md` | ⏳ |
| 6 Avatar | `avatar-principal.md`, `personas-secondaires.md` | ⏳ |
| 7 Angles | banques angles + hooks, `matrice-test-DRAFT.md` | 🟠 10 nov. : `06_angles/matrice-test-DRAFT.md` livré (30 créas nommées avec leur hypothèse, 15 concepts, 11 formats sur 12, seuils ÷ 1,21, réserve de 5 + 4 statiques BFCM, prérequis). Banques angles et hooks ⏳ |
| 8 Red team | corrections notées ici | ⏳ |
| Livraison | `00_RESUME.md`, `visuels/`, `SOURCES.md`, mémoire | ⏳ |

## Réponses du CHECKPOINT A (Yasser, 9 nov. soir)

| Question | Réponse | Conséquence |
|---|---|---|
| Échantillon | pas reçu, « dans plusieurs jours » | vidéos produit impossibles pour l'instant → statiques / natives d'abord |
| Preuve chlore | l'usine a fourni une certification | ❓ document pas encore vu → aucun chiffre (%) dans les ads tant qu'on ne l'a pas lu |
| Durée cartouche | **3 mois** (fournisseur) | ⚠️ le site (FAQ + onglet) et l'ebook v2 disent 60 jours → décision à prendre |
| Cartouche envoyée seule | « 27,08 − 21,50 » = 5,58 € | c'est le surcoût d'une cartouche **dans** une boîte Duo ; un envoi seul paie aussi son propre port → estimation à majorer, devis réel à demander |
| Avis Plush | « avis réels, ventes en direct, dont aux US » | le seul fichier trouvé (`avis_plush.txt`, Contenu > Fichiers) contient des avis **rédigés** (mentions « Angle testé », « à vérifier sur une vraie expérience ») → non utilisé comme VOC ; export des vrais avis à récupérer |
| Budget | **150 €/jour**, 5-6 jours | 750-900 € pour le test (≈ 174 $/jour) |
| Frais de paiement | 1,6 % + 0,25 € | à vérifier : frais carte internationale et conversion de devise possibles sur des cartes US (compte belge) |
| TrendTrack | non repris | Ad Library : voir ci-dessous |
| Historique ads | 0 pub lancée | pas d'export à analyser |

**Meta Ad Library depuis cet environnement (testé 9 nov.)** : `curl` → 403 ; navigateur automatisé → la page
s'affiche mais renvoie « No ads match » même pour eskiin (qui a des centaines d'ads actives) = résultats bloqués.
L'API officielle `ads_archive` ne couvre les pubs commerciales que si elles sont diffusées dans l'UE.
→ Phase 4 : export du 4 oct. + captures / liens envoyés par Yasser.

## Réponses du CHECKPOINT B (Yasser, 10 nov.)

| Question | Réponse | Conséquence |
|---|---|---|
| Date de lancement | **Avant le 18-19 nov.** | Bloc 2 resserré. Créas à produire du ~13 au 17 nov. |
| Shortlist | « j'ai pas tout lu » : validée par défaut | Teardown sur les 12 |
| Créas | **Précisé le 10 nov. : la plupart des vidéos et des natives seront faites avec Higgsfield ou Kai AI**, inspirées des formats concurrents qui marchent, avec beaucoup d'angles différents et plusieurs formats UGC en IA | La phase 4 devient le cœur de la production : un catalogue des formats concurrents à reproduire. Règle : on reproduit un format, jamais une créa ; pas de faux client ni de faux résultat générés par IA |
| Durée de la cartouche | **3 mois partout** | Ebook corrigé le 10 nov. Thème : FAQ + onglet « Changing Your Filter » à changer par Yasser. La garantie de 60 jours ne bouge pas |
| Budget du test | **907 € réellement débités sur 5 jours, soit 150 €/jour dans Ads Manager** (décision du 10 nov.) | — |
| TVA du compte pub | **Aucun numéro de TVA** | +21 % : CPA BE lu dans Ads Manager ≈ 23 €, ROAS lu 2,59, MER BE 2,14. 150 €/jour = 181,50 € débités |
| Versements Shopify | EUR | Conversion de 2 % confirmée |
| Captures Ad Library + vidéos | Yasser les envoie (concurrents, ses vidéos IA du produit, son organique) | Format d'envoi donné le 10 nov. : un dossier Mega public |
| Échantillon | **Reçu le 10 nov.** Yasser tourne de l'organique dès aujourd'hui | Liste de plans envoyée le 10 nov. |
| Tokens | Yasser trouve la consommation trop forte | Fini les sous-agents en parallèle. Vidéos traitées par script (transcription + 4 images), jamais lues en entier |

## Journal

- 9 nov. : brief reçu. Arborescence créée. Accès testés (voir inventaire). 3 dossiers Mega de formation
  téléchargés (FB Ads 2021 « 10 - FACEBOOK ADS » ×25, « Partie 6 - Stratégies créatives » ×14,
  « Facebook Ads » ×10) et transcrits avec faster-whisper `small`, transcriptions dans le scratchpad de session
  → à recopier en fiches dans `00_knowledge/formations/`.

- 9 nov., soir : les 4 sous-agents (playbook, marché, concurrents, formation 1) ont été coupés par la limite d'usage du compte (reset à 22h30 UTC). Leur travail a été repris le 10 nov. à partir de leurs transcriptions.
- 10 nov. : la vidéo « 5. Éviter les bans » (formation B) n'avait pas été téléchargée : nom illisible, parce que la clé du nœud était dans la 2e entrée du champ `k`. Outil corrigé (`megafolder2.py`), vidéo téléchargée puis transcrite.
- 10 nov. : **Phase 1 livrée.** Faits nouveaux :
  - les cartes US paient 4,9 % + 0,25 €, pas 1,6 % ;
  - Meta ajoute probablement 21 % de TVA si le compte n'a pas de numéro de TVA ;
  - LTV 90 j ≈ 1re commande ;
  - 25-30 créas à 57 € chacune pour juger sur l'achat = 2× le budget ;
  - le chlore à Bruxelles est plafonné à 0,25 mg/L, donc la démo DPD y sera faible ;
  - la fiche produit a des blocs de preuve sociale non documentables (0 commande), des avant/après et le badge « Stronger pressure ».

- 10 nov. : **décision de Yasser sur la structure du test** : 30 créas (natives, VSL, images), 150 €/jour, 5 jours, CBO avec 2 ad sets (3 au maximum), natives / vidéos. Le calcul de la Phase 1 (juger chaque créa sur l'achat coûterait 2× le budget) lui a été présenté. La décision est prise : la matrice (Phase 7) se construit sur ce plan, avec une règle « non testée » pour les créas qui ont trop peu dépensé.

- 10 nov. : date limite de Noël harmonisée à **« Order by Dec 4 »** (12 jours ouvrés + 1-2 j de préparation) dans le playbook et l'audit. Le playbook disait 7 déc., l'analyse marché 4 déc.
- 10 nov. (nouvelle session) : la mission était sur la branche `claude/last-private-message-spio8a`, ramenée sur `claude/plush-intel-mission-bph3rb`. Matrice du test 1 écrite. Écart relevé : le mix réel est 60 % bas de funnel / 40 % haut, pas 70/30.
- 10 nov. : le playbook suppose un lancement le 12 nov. (« si lancement le 12 nov. »), ce qui est irréaliste sans les créas. La date de lancement est posée comme décision au checkpoint B.

- **19 nov. — correction des réglages du test 1.** Une session a noté dans CLAUDE.md : « 1 ensemble, 6 accroches de V11, optimisation Ajout au panier, plafond 480 € ». C'était recopié du protocole du 25 sept., resté en apparence « en vigueur » dans l'ancien CLAUDE.md. Ces réglages contredisent la décision de Yasser du 10 nov. et la matrice. **Réglages valables** :
  - CBO à 150 €/jour HT pendant 5 jours (750 € HT = 907,50 € débités), plafond de campagne à 750 € ;
  - optimisation **Achat** ;
  - **2 ensembles** (images 20 / vidéos 10, minimum de 45 €/jour sur les vidéos) ;
  - 30 créas, ≥ 15 concepts : les 6 accroches de V11 comptent pour **1** concept ;
  - seuils HT : 23 / 47 / 70 € · gagnante ≤ 16,50 €.

  `CLAUDE.md` a été réécrit court, avec l'état actuel en tête. L'ancien est archivé mot pour mot dans `dossiers/archive-claude-md-sept-nov-2026.md`. Les 20 règles du playbook (§0) sont passées en montants HT.

- 19 nov., soir : **Yasser précise le budget** : 150 €/jour pendant **5 à 6 jours**, rien de plus. Pas de plafond à 480 €. Plafond de campagne : 900 €. L'après-test (couper, garder, CBO de scaling, nouveau test) sera décidé à J+5 sur l'export, avec la grille déjà écrite (`CLAUDE.md` §5, matrice §5.2).

- 11 déc. : point de situation, voir « Point du 11 déc. » en haut. Le test 1 n'a pas été lancé. Plan proposé : l'école cette semaine, le lancement pendant les vacances une fois Meta débloqué.

- 11 déc., soir : **header de l'accueil v5.1** (`shopify/liquid-perso/plush-hero.liquid`). Il est relu avec le skill `ux-that-sells` : bouton visible sans attendre le script, produit nommé, contraste ≥ 4,5:1, polices non bloquantes. Yasser a validé la v5.1. **L'idée d'appli / SaaS est gelée** jusqu'aux 3 cases de `idees-outils.md` : test 1 mené jusqu'à J+5, 3 problèmes vécus notés, 10 vendeurs prêts à payer.
- 11 déc., nuit : **Yasser change de boutique Shopify.** L'export complet de l'ancienne est dans `shopify/migration/` (lecture seule). Le hero v5.1 n'a pas été posé dans l'ancienne boutique, il le sera dans la nouvelle. Suite : Yasser importe le zip du thème et connecte Claude à la nouvelle boutique avec l'accès aux thèmes, puis Claude importe tout dans une nouvelle session (README du dossier). L'ancienne boutique reste ouverte jusqu'à la fin de l'import. La nouvelle est au nom de **LESBOUT LLC** (Wyoming, membre unique : l'oncle).
- 11 déc., fin de soirée : **import fait** dans la nouvelle boutique (produits, packs, PLUSHFAM, pages, menus, marchés US + International, thème corrigé + hero v5.1, non publié). Puis, avec son oui : 51 doublons supprimés, marché « Belgique » fondu dans International, **thème publié**. Reste à Yasser : coller les 2 politiques et les 8 emails (pas d'API Shopify pour ça). Détail : `shopify/migration/README.md`.

## Prochaines actions

> ⚠️ **11 déc.** : la liste ci-dessous date du 11 nov. Les prochaines actions à jour sont dans « Point du 11 déc. », en haut de ce fichier.

0 ter. **11 nov. — 2e document : « Verification of Compliance » GTS** (`01_produit/preuves/fournisseur-certificat-GTS-CE.webp`). Fabricant : **Shenzhen Calux Purification Tech Co., Ltd** · produit « Shower head », modèles **CL-SH5 à CL-SH10** · norme **EN 12902:2004** · rapport n° **TCGD24050857646** · émis le 10 mai 2024, valable jusqu'au 9 mai 2029 · autorise le marquage **CE**. Lecture : c'est une attestation de conformité européenne, **pas un résultat de filtration du chlore** ; le CE ne vaut rien aux US. À faire : confirmer le n° de modèle de Plush (dans la liste ?) et demander le **rapport complet** TCGD24050857646.
0 bis. **11 nov. — « certificat » de l'usine lu** (`01_produit/preuves/fournisseur-labo-CNAS.jpg`) : c'est une page marketing Alibaba qui montre que **l'usine a un laboratoire accrédité CNAS** (accréditation chinoise des labos), avec les normes chinoises QB/T 4143-2010, QB/T 4144-2010 et GB/T 5750-2006. **Ce n'est pas un rapport de test du produit** : aucun modèle, aucun résultat, aucun % de chlore, aucune condition (débit, température, volume). Conséquence : toujours **aucun chiffre** ni « lab-tested » / « certified » dans les pubs. À demander au fournisseur : le rapport de test de CE modèle (n° de rapport, labo, date, % de chlore réduit, conditions), idéalement un labo tiers (SGS, Intertek) ou NSF/ANSI 177.

0. **11 nov. : Higgsfield connecté à la session** (plan gratuit, 4,94 crédits). Yasser choisit Higgsfield et le style « What If » : explication 3D façon documentaire, sous-titres mot à mot, une histoire qui retient (sa vidéo test : glacier → seau de 20 gallons de glace → tuyaux où s'accumulent chlore et calcaire → emplacements pour plans Plush réels). Les vidéos du pack passent dans ce style là où il colle (B01, B03, B05, B08, B09 + le trajet de l'eau). On garde B04 dialogue, B06 installation réelle et B10 fondateur pour la diversité. ⚠️ Dans sa vidéo test, le calcaire est montré comme ce que Plush retient : faux, Plush n'adoucit pas l'eau → à retirer.

1. Phase 7 : `06_angles/production-creas.md` livré (fiches des 30 créas + réserve + BFCM, 60 hooks HK-01 à HK-60, liste des plans réels à tourner). 🔴 Bloquant : 6 des 7 photos de la fiche produit sont des avant/après interdits, à remplacer (§2 du pack). Outil : Krea (connecté) ou Kie.ai (clé API via le formulaire sécurisé), au choix de Yasser. Points ouverts de la matrice : lancement au plus tard le 17 nov. (sinon J+5 tombe dans le BFCM) · C01 (cartouche) sort du test sans vraie cartouche marquée · Yasser accepte-t-il de tourner face caméra (B10) ?
2. Phase 5 VOC, version légère et plafonnée : les sources ouvertes seulement (Reddit, Trustpilot et Amazon bloqués), en annonçant le nombre réel de verbatims. Phase 6 : mise à jour de l'avatar v2 avec les données
3. Intégrer les captures et vidéos de Yasser (dossier Mega) dès qu'elles arrivent : script de transcription + 4 images par vidéo
4. Pour économiser les tokens : reprendre le bloc 2 dans une **nouvelle session**, à partir de ce fichier, avec un contexte léger
