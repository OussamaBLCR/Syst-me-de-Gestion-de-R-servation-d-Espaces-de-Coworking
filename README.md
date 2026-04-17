🏢 Système de Gestion de Réservation d'Espaces de Coworking

📝 Description du Projet

Ce projet est une application web full-stack permettant de gérer les réservations dans un espace de coworking. Les utilisateurs peuvent consulter les espaces disponibles, vérifier les disponibilités en temps réel et effectuer des réservations.

Le système s'appuie sur un backend Spring Boot robuste avec une validation stricte pour éviter les doubles réservations et un frontend dynamique en React.

🚀 Fonctionnalités Clés

Disponibilité en Temps Réel : Visualisation des créneaux occupés via l'endpoint busy-slots.

Gestion des Rôles : Accès différencié pour les Administrateurs et les Membres.

Interface Interactive : Galerie de photos des espaces et détails des équipements.

Sécurité JWT : Authentification sécurisée par jetons pour toutes les actions sensibles.

🛠️ Technologies Utilisées

Backend : Java 17+, Spring Boot 3, Spring Security, Spring Data JPA.

Frontend : React.js, Tailwind CSS, Vite.

Base de données : MySQL / PostgreSQL.

Documentation : Swagger UI (OpenAPI 3)

⚙️ Installation et Lancement

1. Backend (Spring Boot)

Configurez votre base de données dans src/main/resources/application.properties.

Lancez l'application : ./mvnw spring-boot:run

Accédez à la documentation Swagger : http://localhost:8080/swagger-ui.html

2. Frontend (React)

Installez les dépendances : npm install

Lancez le serveur de développement : npm run dev

🔐 Identifiants de Test

Basé sur le fichier data.sql 

📊 Livrables Inclus

Documentation API : Accessible via Swagger UI.

Données de Démo : Script data.sql inclus pour une initialisation rapide.