---
title: Exercices
parent: "Cours 01 — Introduction"
nav_order: 2
---

# Exercices — Cours 01

## Partie A — Questions de cours

1. Quelle est la différence entre un hacker éthique et un attaquant malveillant ?
   > _Réponse :_

2. Définissez : vulnérabilité, menace, exploit, risque.
   > _Réponse :_

3. Que signifient les trois lettres de la triade CIA ? Donnez un exemple d'attaque pour chacune.
   > _Réponse :_

4. Citez les phases d'un test d'intrusion dans l'ordre.
   > _Réponse :_

5. Quelle est la différence entre reconnaissance passive et active ? Donnez deux exemples de chaque.
   > _Réponse :_

6. Boîte noire, grise, blanche : laquelle choisiriez-vous pour simuler un employé malveillant ? Pourquoi ?
   > _Réponse :_

7. Citez trois documents à obtenir avant de commencer un pentest.
   > _Réponse :_

8. Quelle loi sénégalaise encadre la cybercriminalité ?
   > _Réponse :_

## Partie B — Pratique (dans votre lab uniquement)

### Exercice 1 — Prise en main de Kali
```bash
whoami
uname -a
ip a
cat /etc/os-release
```
Notez l'IP de votre Kali : `__________`

### Exercice 2 — Découverte du réseau
```bash
sudo nmap -sn <votre_réseau>/24
```
Notez l'IP de Metasploitable : `__________`

### Exercice 3 — Premier scan de ports
```bash
nmap <IP_metasploitable>
nmap -sV <IP_metasploitable>
```
- Combien de ports sont ouverts ? `____`
- Listez 5 services et leur version :

| Port | Service | Version |
|------|---------|---------|
|      |         |         |
|      |         |         |
|      |         |         |
|      |         |         |
|      |         |         |

### Exercice 4 — Recherche de vulnérabilités
Pour 2 des services trouvés, cherchez sur https://cve.mitre.org ou https://nvd.nist.gov s'il existe des CVE connues pour cette version.

| Service / version | CVE trouvée | Gravité (CVSS) |
|-------------------|-------------|----------------|
|                   |             |                |
|                   |             |                |

## Partie C — Mini-rapport
En 10 lignes maximum, rédigez un résumé comme pour un client : ce que vous avez scanné, ce que vous avez trouvé, et une recommandation.
