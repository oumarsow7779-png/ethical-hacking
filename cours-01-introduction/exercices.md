---
title: "Cours 01 · Exercices"
module: 0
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

Démarrez d'abord le lab : `./lab.sh demarrer 1`, puis `docker exec -it ceh-m01-boite-a-outils-1 zsh`.

### Exercice 1 — Prise en main de la boîte à outils (Kali)
```bash
whoami
uname -a
ip a
cat /etc/os-release
```
Notez l'IP de votre boîte à outils : `__________`

### Exercice 2 — Découverte du réseau
```bash
nmap -sn 10.10.10.0/24
```
Notez les adresses des machines trouvées et leur rôle supposé : `__________`

### Exercice 3 — Premier scan de ports
```bash
nmap 10.10.10.20
nmap -sV 10.10.10.20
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
