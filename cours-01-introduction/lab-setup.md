---
title: Mise en place du lab
parent: "Cours 01 — Introduction"
nav_order: 1
---

# Mise en place du laboratoire

Objectif : un environnement **isolé** où l'on peut attaquer des machines volontairement vulnérables, sans toucher à Internet ni au réseau local.

## Matériel recommandé
- 8 Go de RAM minimum (16 Go conseillé)
- 60 Go d'espace disque libre
- Virtualisation activée dans le BIOS (Intel VT-x / AMD-V)

## Logiciels
| Rôle | Logiciel | Lien |
|------|----------|------|
| Hyperviseur | VirtualBox (gratuit) ou VMware Workstation Pro | https://www.virtualbox.org |
| Machine attaquante | Kali Linux (image VirtualBox prête) | https://www.kali.org/get-kali/ |
| Machine cible | Metasploitable 2 | https://sourceforge.net/projects/metasploitable/ |
| Cible web (optionnel) | DVWA ou OWASP Juice Shop | https://github.com/digininja/DVWA |

## Étapes

### 1. Installer VirtualBox
Télécharger, installer, puis redémarrer si nécessaire.

### 2. Importer Kali Linux
- Télécharger l'image **VirtualBox** de Kali.
- Décompresser, puis double-cliquer sur le fichier `.vbox`.
- Identifiants par défaut : `kali` / `kali` (à changer avec `passwd`).

### 3. Importer Metasploitable 2
- Décompresser l'archive.
- VirtualBox → *Nouvelle machine* → Linux / Ubuntu (64-bit) → *Utiliser un disque existant* → choisir le `.vmdk`.
- Identifiants : `msfadmin` / `msfadmin`.
- ⚠️ **Ne jamais exposer Metasploitable sur Internet ou sur votre réseau** : elle est volontairement truffée de failles.

### 4. Créer un réseau isolé
- VirtualBox → *Fichier* → *Outils* → *Gestionnaire de réseau* → onglet **Réseaux NAT** → *Créer* (ex. `LabNet`, `10.0.2.0/24`).
- Pour **chaque VM** : *Configuration* → *Réseau* → *Carte 1* → **Réseau NAT** → `LabNet`.
- Alternative encore plus isolée : **Réseau interne** (pas d'accès Internet du tout).

### 5. Vérifier la connectivité
Sur Kali :
```bash
ip a                     # repérer votre IP
sudo nmap -sn 10.0.2.0/24   # découvrir les machines du lab
ping -c 3 <IP_metasploitable>
```

### 6. Prendre un instantané (snapshot)
Sur chaque VM : *Machine* → *Prendre un instantané* → « Etat propre ». Vous pourrez revenir en arrière à tout moment.

## Checklist
- [ ] VirtualBox installé
- [ ] Kali Linux démarre, mot de passe changé
- [ ] Metasploitable démarre
- [ ] Les deux VM sont sur le même réseau isolé
- [ ] Kali voit Metasploitable avec `nmap -sn`
- [ ] Snapshots pris
