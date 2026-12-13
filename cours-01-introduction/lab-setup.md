---
title: "Cours 01 · Mise en place du lab"
module: 0
---

# Mise en place du laboratoire

Objectif : un environnement **isolé** où l'on peut auditer des machines volontairement vulnérables, sans toucher à Internet ni au réseau local.

> **Aucune machine virtuelle à installer.** Plus besoin de VirtualBox, de Kali en VM ni de Metasploitable : tout le labo tourne dans des conteneurs **Docker**, sur macOS (Intel et Apple Silicon), Windows et Linux.

## Matériel recommandé
- 8 Go de mémoire vive minimum (16 Go conseillé)
- 20 Go d'espace disque libre
- Une bonne connexion **avant** la première séance (environ 6 Go d'images à télécharger une seule fois)

## Ce qu'il faut installer

| Rôle | Logiciel |
|------|----------|
| Conteneurs | **Docker Desktop** (ou OrbStack sur Mac) |
| Récupérer et rendre les TP | **Git** (sur Mac : `xcode-select --install`) |
| Éditer les rendus | Un éditeur de texte, VS Code conseillé |

Dans Docker Desktop, *Settings > Resources* : au moins **4 processeurs et 6 Go de mémoire**. Sous Windows, activez d'abord WSL 2 (`wsl --install`) et utilisez Git Bash pour `./lab.sh`.

## Le labo du module 01

| Conteneur | Adresse | Rôle |
|-----------|---------|------|
| `boite-a-outils` (Kali) | 10.10.10.10 | Votre poste d'audit |
| `srv-linux` | 10.10.10.20 | Serveur Linux volontairement mal configuré (équivalent de Metasploitable) |
| `web` | 10.10.10.30 | Serveur web simple |

Le réseau `10.10.10.0/24` est **interne** : les conteneurs se voient entre eux mais ne peuvent joindre ni Internet ni votre réseau domestique.

## Étapes

### 1. Vérifier Docker
```bash
docker --version
docker compose version
docker run --rm hello-world
```

### 2. Récupérer votre dépôt de labs
Le lien GitHub Classroom est donné en cours. Votre dépôt est privé.
```bash
git clone https://github.com/<organisation>/<votre-depot>.git
cd <votre-depot>
```

### 3. Démarrer le lab
```bash
./lab.sh demarrer 1
```
Le premier lancement construit les images : comptez 5 à 15 minutes. Les modules suivants les réutilisent.

### 4. Ouvrir un terminal dans la boîte à outils
```bash
docker exec -it ceh-m01-boite-a-outils-1 zsh
```
Le raccourci `./lab.sh shell 1` fait la même chose. Tapez `exit` pour revenir à votre Mac.

### 5. Vérifier la connectivité et l'isolement
Dans la boîte à outils :
```bash
ip a                           # votre adresse : 10.10.10.10
ping -c 3 10.10.10.20          # la cible répond
curl -s http://10.10.10.30 | head
ping -c 2 8.8.8.8              # doit ÉCHOUER : le labo est isolé
```

### 6. Repartir à zéro
Avec Docker, plus besoin d'instantané : il suffit d'arrêter puis de relancer le lab pour retrouver un état propre.
```bash
./lab.sh arreter 1
./lab.sh demarrer 1
```
`./lab.sh reinit 1` fait les deux d'un coup et efface aussi les volumes du lab. Vos fichiers de travail, dans le dossier `travail/` du module (`/mission` dans la boîte à outils), sont conservés.

## Checklist
- [ ] Docker Desktop installé et démarré
- [ ] Dépôt de labs cloné
- [ ] `./lab.sh demarrer 1` sans erreur
- [ ] Terminal ouvert dans la boîte à outils
- [ ] La boîte à outils voit `10.10.10.20` et `10.10.10.30`
- [ ] `ping 8.8.8.8` échoue (isolement vérifié)
- [ ] Lab arrêté puis relancé à l'état propre
