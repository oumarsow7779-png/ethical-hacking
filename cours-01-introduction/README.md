---
title: "Cours 01 — Introduction"
nav_order: 2
has_children: true
permalink: /cours-01-introduction/
---

# Cours 01 — Introduction à l'Ethical Hacking

## Objectifs
- Comprendre ce qu'est l'ethical hacking et ce qui le distingue du piratage.
- Connaître le vocabulaire de base de la sécurité.
- Connaître les phases d'un test d'intrusion.
- Monter un laboratoire isolé pour pratiquer légalement.

---

## 1. Définitions

**Ethical hacking (hacking éthique)** : évaluer la sécurité d'un système en utilisant les mêmes méthodes qu'un attaquant, **avec l'autorisation** du propriétaire, dans le but de corriger les failles.

**Test d'intrusion (pentest)** : mission encadrée (contrat, périmètre, dates) qui simule une attaque réelle et aboutit à un rapport.

### Vocabulaire essentiel

| Terme | Définition |
|-------|------------|
| **Actif** | Ce qui a de la valeur (données, serveurs, réputation) |
| **Vulnérabilité** | Faiblesse exploitable (bug, mauvaise configuration, mot de passe faible) |
| **Menace** | Ce qui peut exploiter une vulnérabilité (attaquant, malware) |
| **Exploit** | Code ou technique qui tire parti d'une vulnérabilité |
| **Payload** | Ce qui s'exécute après l'exploitation (ex. un shell) |
| **Risque** | Probabilité × Impact |
| **Zero-day** | Vulnérabilité inconnue de l'éditeur, sans correctif |
| **CVE** | Identifiant public d'une vulnérabilité (ex. CVE-2021-44228) |

### La triade CIA (DIC en français)
- **C**onfidentialité : seules les personnes autorisées accèdent à l'information.
- **I**ntégrité : l'information n'est pas modifiée sans autorisation.
- **D**isponibilité (**A**vailability) : le service est accessible quand on en a besoin.

---

## 2. Les types de hackers

| Type | Autorisation | Intention |
|------|--------------|-----------|
| **White hat** | ✅ Oui | Protéger, corriger |
| **Black hat** | ❌ Non | Nuire, voler, profit |
| **Grey hat** | ❌ Non | Pas malveillant, mais illégal |
| **Script kiddie** | ❌ Non | Utilise des outils sans les comprendre |
| **Hacktiviste** | ❌ Non | Motivation politique ou idéologique |
| **Red team / Blue team** | ✅ Oui | Attaque simulée / Défense |

---

## 3. Les phases d'un test d'intrusion

1. **Reconnaissance** — collecter des informations sur la cible.
   - *Passive* : sans contact direct (OSINT, recherche web, WHOIS, DNS).
   - *Active* : avec contact (ping, scan).
2. **Scan et énumération** — identifier les hôtes, ports ouverts, services et versions (ex. `nmap`).
3. **Obtention d'accès (exploitation)** — exploiter une vulnérabilité trouvée.
4. **Maintien de l'accès / post-exploitation** — élévation de privilèges, mouvement latéral (seulement si le périmètre l'autorise).
5. **Effacement des traces** — étudié pour comprendre l'attaquant ; en mission, on **documente** au lieu d'effacer.
6. **Rapport** — la livraison la plus importante : vulnérabilités, preuves, niveau de risque, recommandations.

### Types de tests
- **Boîte noire** : aucune information sur la cible.
- **Boîte grise** : informations partielles (ex. un compte utilisateur).
- **Boîte blanche** : accès complet (code source, schémas réseau).

---

## 4. Cadre légal et contractuel

Avant toute mission :
- **Autorisation écrite** signée du propriétaire.
- **Périmètre** (IP, domaines, applications) et **exclusions**.
- **Règles d'engagement** : dates, horaires, techniques interdites (ex. pas de DoS).
- **Accord de confidentialité** (NDA).

Rappel : au Sénégal, la loi n° 2008-11 du 25 janvier 2008 sur la cybercriminalité punit l'accès frauduleux à un système. **Pas d'autorisation = pas de test.**

---

## 5. Méthodologies et référentiels
- **OWASP** (sécurité des applications web, OWASP Top 10).
- **PTES** (Penetration Testing Execution Standard).
- **OSSTMM** (Open Source Security Testing Methodology Manual).
- **NIST SP 800-115** (guide technique de tests de sécurité).
- **MITRE ATT&CK** (catalogue des tactiques et techniques d'attaquants).

---

## 6. À retenir
- Pas d'autorisation = pas de test.
- Un pentest suit une méthode et se termine par un rapport.
- On pratique **uniquement dans un lab isolé** → voir [lab-setup.md](lab-setup.md).
- Exercices : [exercices.md](exercices.md).
