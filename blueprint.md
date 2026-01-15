# Blueprint: KARTEJI – Karang Taruna Digital

## Overview

KARTEJI is a mobile-first web application designed for the daily operations of Karang Taruna (youth organizations) at the neighborhood level in Indonesia. It aims to replace WhatsApp-based coordination with a more structured, transparent, and engaging platform. The application is designed to be simple, reliable, and accessible, even on low-end Android devices with unstable internet connections.

## Core Principles

*   **Simplicity:** Easy to use for non-technical members.
*   **Transparency:** Open and auditable processes for finances and decision-making.
*   **Reliability:** Stable performance on low-end devices and poor networks.
*   **Engagement:** Encourages active participation and a sense of community.

## Design and Style

*   **Style:** Modern, clean, simple, friendly, and community-focused.
*   **Color System:**
    *   Primary: Deep blue (`#0A2463`)
    *   Accent: Yellow (`#FFD700`)
    *   Background: White (`#FFFFFF`)
    *   Text: High-contrast for readability (`#333333`)
*   **Typography:** Modern sans-serif, large and readable font sizes.
*   **Layout:** Mobile-first, with a clean and uncluttered interface.

## Technical Implementation

*   **Frontend:** HTML, CSS, JavaScript (ES Modules).
*   **UI Components:** Web Components (Custom Elements, Shadow DOM, Templates).
*   **PWA:** Includes a `manifest.json` for "Add to Home Screen" functionality.
*   **Image Hosting:** Cloudinary for event and profile images.
*   **Backend:** Firebase (Authentication, Firestore).

## Implemented Features

1.  **Application Shell:**
    *   A single-page application (`index.html`) with a main `app-shell` component.
    *   Bottom navigation bar for switching between screens.
    *   Listens for `navigate` events to allow cross-component navigation.

2.  **Firebase Authentication:**
    *   Firebase SDK and configuration are integrated.
    *   `login-screen` uses Firebase `signInWithEmailAndPassword` for authentication.
    *   `app-shell` uses `onAuthStateChanged` to manage the visibility of the login screen vs. the main application content.

3.  **Screen Layouts (Web Components):**
    *   `home-dashboard`: A functional dashboard with cards for "Announcements" and "Quick Links" to other sections.
    *   `events-screen`: A structured layout to display a list of events.
    *   `community-screen`: A forum-style layout with a "New Post" button and a list of discussion threads.
    *   `finance-screen`: A financial summary page with cards for income, expenses, and balance, plus a table for recent transactions.
    *   `profile-screen`: A basic placeholder for the user profile.

4.  **PWA Foundation:**
    *   `manifest.json` is configured.
    *   Placeholder icons for different device resolutions are included.

5.  **Firestore Integration & Role-Based Access Control (RBAC):**
    *   **Firestore Security:** `firestore.rules` are in place to secure the database, providing different permissions for `admin` and `member` roles.
    *   **User Role Management:** The `app-shell` component now fetches the logged-in user's role from the `users` collection and propagates it to other components.
    *   **Events (Admin CRUD):** The `events-screen` dynamically loads events from Firestore. Users with the `admin` role can create, edit, and delete events. Regular members have read-only access.
    *   **Community Board (Member & Admin CRUD):** The `community-screen` loads posts from Firestore. All authenticated users can create posts. Users can edit or delete their own posts, while admins have full moderation control (edit/delete any post).
    *   **Finance (Admin-Only CRUD):** The `finance-screen` is now restricted to admins. It fetches financial data from Firestore, calculates summaries, and allows admins to add, edit, and delete transactions. Non-admins see an access denied message.
    *   **Logout:** The `profile-screen` now includes a functional logout button that dispatches an event handled by the `app-shell`.

## Current Plan

There is no active plan. The previous implementation is complete. Awaiting user for the next feature request.
