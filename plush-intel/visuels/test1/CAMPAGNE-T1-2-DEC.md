# Campagne du test 1 : à créer le mar. 1er déc. au soir, départ le mer. 2 déc. à 6h (minuit à New York)

Réglages : CLAUDE.md §4 · grille de décision : CLAUDE.md §5 · base : `LANCEMENT-T1.md` (20 nov.), mise à jour ici.
**Changements depuis le 20 nov.** : la vidéo 9 passe de V11-H6 (carte de fin Black Friday) à V11-H2.
**1er déc. au soir (décision de Yasser)** : **les 29 images** partent (pas 20). ⚠️ **`formats-meta-v2/` est refusé par Yasser : ne pas l'utiliser.** Il corrige lui-même à la main les images de `formats-meta/` ; on importe ses versions. Les 2 vidéos corrigées (`videos/sans-black-friday/`) sont gardées. « BLACK FRIDAY PRICE » → **« LIMITED-TIME PRICE »** sur 20 à 24 et 26 à 29 (3 formats) → dossier **`formats-meta-v2/`** (script `formats-meta/remplace_bf.py`, rien d'autre ne change). Cartes de fin de V11-H2 et L1 : « Black Friday price » → « Limited-time price » → **`videos/sans-black-friday/`**.

## 0. Avant de créer (10 min)
- Shopify > Paramètres > Événements clients : le pixel Meta en **« Always on »**.
- App Facebook & Instagram de Shopify : partage des données sur **« Maximum »**.
- Events Manager > Événements de test : **1 achat test → « Purchase » reçu, sans doublon**.
- Facturation : limite de dépense du compte **≥ 150 €/jour** (Meta débite 181,50 €/jour sans numéro de TVA).

## 1. Campagne `T1_CBO_US_ACHAT`
| Réglage | Valeur |
|---|---|
| Objectif | Ventes (campagne de ventes Advantage+) |
| Budget | Budget de campagne : **150 €/jour** |
| Limite de dépenses de la campagne | **900 €** |
| Stratégie d'enchère | Volume le plus élevé |

## 2. Ensemble `T1_A_IMAGES`, puis dupliquer en `T1_B_VIDEOS`
| Réglage | Valeur |
|---|---|
| Conversion | Site web · le **nouveau pixel** (branché à Shopify) · événement **Achat** · Maximiser le nombre de conversions |
| Attribution | 7 jours après clic |
| Début | **mer. 2 déc. 06:00** (compte à l'heure de Bruxelles) · pas de date de fin |
| Lieu | États-Unis, **Californie exclue** |
| Audience | 18-65+ · Advantage+ · aucun intérêt · aucune exclusion |
| Placements | Advantage+ |
| `T1_B_VIDEOS` seulement | **Minimum de dépense : 45 €/jour** |

## 3. La 1re pub en entier, puis « Dupliquer » et ne changer que le média et le nom
- Configuration : **Importation manuelle** (pas le catalogue) · multi-annonceurs décoché · « Produits » désactivé · aucune génération d'images · **toutes les améliorations Advantage+ de la création désactivées** (sinon Meta retouche l'image et peut redessiner le pommeau) · une seule option de texte.
- Images : 3 formats par pub : **1:1** pour les fils, **9:16** pour Stories et Reels, **1,91:1** pour la colonne de droite et la recherche.
- Bouton : **Acheter** (Shop now).
- Lien : `https://myplush.us/products/plush-filtered-showerhead`
- Paramètres d'URL : `utm_source=facebook&utm_medium=paid&utm_campaign={{campaign.name}}&utm_term={{adset.name}}&utm_content={{ad.name}}`
- Titre : `Filter your shower in 3 steps` · Description : `Free US shipping · 60 days to try it`
- Texte principal :
```
Most shower heads just spray water. Plush filters it first.

– 6-layer cartridge designed to reduce chlorine and sediment
– Screws onto standard US 1/2" arms in 3 steps. No tools, no plumber.
– You change the cartridge every 3 months. The Duo comes with 2, so 6 months are covered.

Free US shipping. On day 59, if you don't love it, you get all your money back.

Filter capabilities refer to what the filter is designed to reduce, not to the guaranteed presence of those substances in your water. Individual results vary. Not a medical device and not intended to diagnose, treat, cure or prevent any condition.
```

## 4. Ensemble A : 27 images (27 et 29 abandonnées le 1er déc.) (les versions corrigées à la main par Yasser, à partir de `formats-meta/NN_1x1.jpg`, `NN_9x16.jpg`, `NN_191x1.jpg`)
| N° | Image | Nom de l'ad |
|---|---|---|
| 01 | First thing we unpacked (**version de Yasser** en 3 formats : `formats-meta-final/`) | `C21_ANG-emmenag_PER-P2_AW-PA_FMT-ugc_HK-I01_V1_T1` |
| 02 | What's in the Duo box | `C09_ANG-duo_PER-P1_AW-PR_FMT-ugc_HK-I02_V1_T1` |
| 03 | Swap the one your landlord picked | `C02_ANG-builtin_PER-P2_AW-SA_FMT-diag_HK-I03_V1_T1` |
| 05 | Skincare 9 steps, shower water zero | `C22_ANG-skincare_PER-P1_AW-PA_FMT-info_HK-I05_V1_T1` |
| 07 | The shower head your rental should have come with | `C02_ANG-builtin_PER-P2_AW-SA_FMT-stat_HK-I07_V1_T1` |
| 08 | 6-layer filter you can open and see | `C10_ANG-compo_PER-P5_AW-SA_FMT-stat_HK-I08_V1_T1` |
| 09 | The shower head that came with your apartment | `C02_ANG-builtin_PER-P2_AW-PA_FMT-comp_HK-I09_V1_T1` |
| 10 | 2 cartridges in the box | `C09_ANG-duo_PER-P1_AW-PR_FMT-stat_HK-I10_V1_T1` |
| 11 | Bead filter vs Plush | `C10_ANG-compo_PER-P5_AW-SA_FMT-comp_HK-I11_V1_T1` |
| 13 | Le ticket : the math on a $74.99 shower head | `C03_ANG-prix12m_PER-P3_AW-PR_FMT-note_HK-I13_V1_T1` |
| 14 | SMS : why does my shower smell like a pool | `C07_ANG-odeur_PER-P1_AW-PA_FMT-sms_HK-I14_V1_T1` |
| 15 | Annual Water Quality Report | `C04_ANG-ccr_PER-P1_AW-UN_FMT-note_HK-I15_V1_T1` |
| 16 | Same shower. Better water. | `C15_ANG-educ_PER-P1_AW-PA_FMT-split_HK-I16_V1_T1` |
| 17 | Things Plush won't do | `C11_ANG-honnete_PER-P5_AW-PR_FMT-note_HK-I17_V1_T1` |
| 18 | New apartment. New shower head. | `C21_ANG-emmenag_PER-P2_AW-PA_FMT-stat_HK-I18_V1_T1` |
| 19 | Renting? You don't need a plumber | `C05_ANG-install_PER-P2_AW-SA_FMT-stat_HK-I19_V1_T1` |
| 20 | You changed your shampoo 3 times (**refaite le 1er déc.** sur la photo entière : `formats-meta-final/`) | `C18_ANG-shampoo_PER-P1_AW-PA_FMT-ugc_HK-I20_V1_T1` |
| 21 | Your city publishes what's in your water | `C04_ANG-ccr_PER-P1_AW-PA_FMT-ugc_HK-I21_V1_T1` |
| 23 | SMS : wait, you paid $75 for a shower head? | `C03_ANG-prix12m_PER-P3_AW-PR_FMT-sms_HK-I23_V1_T1` |
| 26 | "You need a plumber for that." | `C05_ANG-install_PER-P2_AW-SA_FMT-ugc_HK-I26_V1_T1` |
| 04 | You think about everything you put on your skin | `C22_ANG-skincare_PER-P1_AW-PA_FMT-info_HK-I04_V1_T1` |
| 06 | Your city publishes what's in your water (produit) | `C04_ANG-ccr_PER-P1_AW-PA_FMT-stat_HK-I06_V1_T1` |
| 12 | 2 cartridges. 6 months. (fond noir) | `C09_ANG-duo_PER-P1_AW-PR_FMT-stat_HK-I12_V1_T1` |
| 22 | New place. New shower head. (couple, **carré refait le 1er déc.** sur la photo entière : `formats-meta-final/22_1x1.jpg`) | `C21_ANG-emmenag_PER-P2_AW-PA_FMT-ugc_HK-I22_V1_T1` |
| 24 | Stronger pressure. Filtered water. | `C19_ANG-pression_PER-P3_AW-SA_FMT-ugc_HK-I24_V1_T1` |
| 25 | You paid $75 for a shower head? | `C03_ANG-prix12m_PER-P3_AW-PR_FMT-ugc_HK-I25_V1_T1` |
| 28 | The friend who said it was a waste of $75 (**refaite le 1er déc.** : `formats-meta-final/`) | `C03_ANG-prix12m_PER-P3_AW-PR_FMT-ugc_HK-I28_V1_T1` |

**À surveiller à J+1** : quasi-doublons que Meta peut compter comme un seul concept (04/05 · 06/21 · 10/12 · 18/22 · 23/24 · 25 à 29 avec 26). Si le score « Creative diversity » de A est « Low », on retire les doublons qui n'ont pas dépensé, en gardant un seul de 25 à 29.

## 5. Ensemble B : 10 vidéos (`videos/`)

**Décision de Yasser (2 déc.)** : l'ensemble B part avec **ses 14 vidéos** du dossier « PLUSH ADS PRETE » (V01P, V02P, V03P, V04P, V05P, V06P, V07P, V08P, V09P, V010P, V11, L1PP, L2P, I3P) **+ R02**, soit 15. Les remplacements O06, O07 et O03 ne sont pas faits : on revoit après J+3. À surveiller : à J+1, le score « Creative diversity » (doublons de 1re seconde : V01P/V02P, V03P/V04P/V11, L2P/V09P, I3P/V05P) ; à J+3, beaucoup de vidéos seront sous 12 € de dépense, donc pas encore lisibles (règle « non testée »). Le tableau ci-dessous est l'ancien plan.
| # | Fichier | Nom de l'ad |
|---|---|---|
| 1 | V02-idee-passoire.mp4 | `C20_ANG-idee_PER-P1_AW-UN_FMT-skit_HK-71_V1_T1` |
| 2 | organiques/serie-4/R02-astuce-locataire-depart.mp4 (« renter tip nobody tells you », 1,1 k vues Insta) | `C02_ANG-builtin_PER-P2_AW-PA_FMT-pov_HK-R02_V1_T1` |
| 3 | V05-cartoon-goutte-d-eau.mp4 | `C13_ANG-trajet_PER-P1_AW-UN_FMT-anim_HK-73_V1_T1` |
| 4 | V06-pate-a-modeler-remedes.mp4 | `C18_ANG-shampoo_PER-P1_AW-PA_FMT-clay_HK-74_V1_T1` |
| 5 | organiques/O06-whats-inside.mp4 (« what is inside a shower filter? », 1,8 k) | `C10_ANG-compo_PER-P5_AW-UN_FMT-demo_HK-O06_V1_T1` |
| 6 | organiques/O07-1998.mp4 (« your shower head is from 1998 », 1,2 k) | `C12_ANG-1998_PER-P1_AW-UN_FMT-comp_HK-O07_V1_T1` |
| 7 | organiques/O03-jour-1-location.mp4 (« things you replace on day 1 of a rental », 841) | `C21_ANG-emmenag_PER-P2_AW-PA_FMT-ugc_HK-O03_V1_T1` |
| 8 | V10-dialogue-75-dollars.mp4 | `C03_ANG-prix12m_PER-P3_AW-PR_FMT-pod_HK-49_V3_T1` |
| 9 | sans-black-friday/V11-H2-filter-your-shower.mp4 | `C09_ANG-duo_PER-P1_AW-PR_FMT-unbox_HK-H2_V1_T1` |
| 10 | sans-black-friday/L1-megan-trois-shampooings.mp4 | `C18_ANG-shampoo_PER-P1_AW-PA_FMT-long_HK-79_V1_T1` |

**1er déc., stats Insta** : 4 vidéos remplacées par leur version organique, même vidéo mais accroche prouvée (V03 → R02, V07 → O06, V08 → O07, V09 → O03). Vues seulement, pas la rétention : c'est le test payant qui tranche à J+3. Les versions organiques finissent par « plush · link in bio » : bancal dans une pub, mais pas bloquant.

## 6. Publier ce soir
Meta vérifie chaque pub (de quelques minutes à quelques heures) : publier ce soir pour partir à 6h.
Ensuite, rien d'autre que : **J+1** jeu. 3 (score « Creative diversity ») · **J+3** sam. 5 à 14h (la grille, puis la réserve en un seul lot) · **J+5** lun. 7 à 17h (décision).
