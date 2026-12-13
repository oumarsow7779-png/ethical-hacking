# Ethical Hacking

Site du cours de cybersécurité **Ethical Hacking : audit et défense** (Licence 3 / Master 1), Université Amadou Mahtar Mbow.

**Site en ligne : https://oumarsow7779-png.github.io/ethical-hacking/**

> ⚠️ **Usage strictement pédagogique.** Les techniques présentées ici ne se pratiquent que dans le labo isolé ou avec une **autorisation écrite** du propriétaire (loi sénégalaise n° 2008-11 sur la cybercriminalité).

## Les 20 modules

| # | Module | Lab |
|---|--------|-----|
| 01 | [Introduction au hacking éthique](https://oumarsow7779-png.github.io/ethical-hacking/modules/01-introduction-hacking-ethique/) | Monter son labo d'audit |
| 02 | [Footprinting et reconnaissance](https://oumarsow7779-png.github.io/ethical-hacking/modules/02-footprinting-reconnaissance/) | Cartographier une organisation fictive |
| 03 | [Scanning des réseaux](https://oumarsow7779-png.github.io/ethical-hacking/modules/03-scanning-reseaux/) | Inventaire du réseau de labo |
| 04 | [Énumération](https://oumarsow7779-png.github.io/ethical-hacking/modules/04-enumeration/) | Fiche d'énumération par service |
| 05 | [Analyse de vulnérabilités](https://oumarsow7779-png.github.io/ethical-hacking/modules/05-analyse-vulnerabilites/) | Rapport de vulnérabilités priorisé |
| 06 | [Sécurité des systèmes et des comptes](https://oumarsow7779-png.github.io/ethical-hacking/modules/06-securite-systemes-comptes/) | Durcir un serveur Linux |
| 07 | [Logiciels malveillants : analyse et défense](https://oumarsow7779-png.github.io/ethical-hacking/modules/07-logiciels-malveillants/) | Fiche d'analyse statique |
| 08 | [Écoute réseau (sniffing) et protection](https://oumarsow7779-png.github.io/ethical-hacking/modules/08-ecoute-reseau-sniffing/) | Auditer le chiffrement du labo |
| 09 | [Ingénierie sociale et sensibilisation](https://oumarsow7779-png.github.io/ethical-hacking/modules/09-ingenierie-sociale/) | Campagne de sensibilisation |
| 10 | [Déni de service et résilience](https://oumarsow7779-png.github.io/ethical-hacking/modules/10-deni-de-service-resilience/) | Rendre un service web résilient |
| 11 | [Sécurité des sessions](https://oumarsow7779-png.github.io/ethical-hacking/modules/11-securite-sessions/) | Durcir la gestion de session |
| 12 | [IDS, pare-feu et honeypots](https://oumarsow7779-png.github.io/ethical-hacking/modules/12-ids-pare-feu-honeypots/) | Construire un périmètre défendu |
| 13 | [Sécurité des serveurs web](https://oumarsow7779-png.github.io/ethical-hacking/modules/13-securite-serveurs-web/) | Obtenir la note A |
| 14 | [Sécurité des applications web](https://oumarsow7779-png.github.io/ethical-hacking/modules/14-securite-applications-web/) | Auditer Juice Shop avec l'ASVS |
| 15 | [Injection SQL : comprendre et prévenir](https://oumarsow7779-png.github.io/ethical-hacking/modules/15-injection-sql/) | Corriger une application vulnérable |
| 16 | [Sécurité des réseaux sans fil](https://oumarsow7779-png.github.io/ethical-hacking/modules/16-reseaux-sans-fil/) | Concevoir le Wi-Fi d'un campus |
| 17 | [Sécurité des plateformes mobiles](https://oumarsow7779-png.github.io/ethical-hacking/modules/17-plateformes-mobiles/) | Auditer une application de test |
| 18 | [Sécurité de l'IoT et des systèmes industriels](https://oumarsow7779-png.github.io/ethical-hacking/modules/18-iot-systemes-industriels/) | Segmenter une usine fictive |
| 19 | [Sécurité du cloud](https://oumarsow7779-png.github.io/ethical-hacking/modules/19-securite-cloud/) | Sécuriser un pipeline cloud |
| 20 | [Cryptographie appliquée](https://oumarsow7779-png.github.io/ethical-hacking/modules/20-cryptographie-appliquee/) | Mettre en place une mini-PKI |

## Organisation du dépôt

```
_config.yml              configuration du site (Jekyll, GitHub Pages)
_data/modules.json       contenu des 20 modules (objectifs, notions, TP, quiz…)
_data/blocs.json         les 4 blocs du programme
_layouts/                gabarits : default, module, page
_includes/               cartes et grille des modules
assets/                  styles, scripts, icônes
modules/NN-sujet.md      une page par module (générée à partir des données)
cours-01-introduction/   notes détaillées, mise en place du lab, exercices du module 01
labs.html, modules.html  pages Labs et Modules
```

Pour modifier le contenu d'un module, éditez `_data/modules.json`. Pour ajouter des notes détaillées à un module, créez un dossier comme `cours-01-introduction/` avec `module: <index>` dans l'en-tête de chaque page (0 pour le module 01).

Les corrigés et les dépôts de TP restent privés (GitHub Classroom).
