# Howzat

Howzat is a mobile cricket scoring app. Create your teams, set up a match, score it ball by ball, and keep a full scorecard history of every game you've played.

<p align="center">
  <img src="assets/images/howzat-demo.gif" alt="Howzat app demo" width="300" />
</p>

## Features

- **Accounts:** sign up and log in with email and password
- **Teams:** create, edit, and delete teams of up to 11 players, with a captain
- **Match setup:** pick two teams, record the toss, and choose overs per innings
- **Live scoring:** runs, extras, wickets with dismissal types, innings breaks, target and run rate, and undo
- **Match history:** completed matches grouped by month, with a full scorecard for each

## Tech stack

- Expo and React Native
- Firebase Authentication
- Cloud Firestore

## Getting started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a Firebase project with **Email/Password** sign-in enabled and a **Firestore** database.

3. Refer to `.env_example`, create a new `.env` file in the root of the project, and replace each "YOUR API KEY" with the real values from your Firebase project settings.

   ```
   EXPO_PUBLIC_FIREBASE_API_KEY = "YOUR API KEY"
   EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN = "YOUR API KEY"
   EXPO_PUBLIC_FIREBASE_PROJECT_ID = "YOUR API KEY"
   EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET = "YOUR API KEY"
   EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID = "YOUR API KEY"
   EXPO_PUBLIC_FIREBASE_APP_ID = "YOUR API KEY"
   EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID = "YOUR API KEY"
   ```

4. Publish these Firestore security rules so each user can only access their own data:

   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /users/{userId}/{document=**} {
         allow read, write: if request.auth != null && request.auth.uid == userId;
       }
     }
   }
   ```

5. Start the app:

   ```bash
   npx expo start
   ```

## Project structure

```
src/
  app/
    _layout.jsx               Root layout (expo-router stack, gesture handler)
    index.jsx                 Auth gate, bottom tabs (Teams / Home / History), and scoring screen
  components/
    auth/                     Login and create account
    history/                  Match list and scorecard detail
    home/                     Match setup: header, team picker, match setup
    scoring/                  Live scoring screen, sheets, innings break, result
    teams/                    Team list, team card, team form, player rows
  firebase/
    firebaseConfig.ts         Firebase setup
  hooks/
    useMatches.js             Live listener for completed matches
    useTeams.js               Live listener for the user's teams
  services/
    matchesService.js         All Firestore calls for matches and events
    teamsService.js           All Firestore calls for teams
  utils/
    scoring.js                Pure scoring engine (no React, no Firebase)
```

Components never talk to Firestore directly. All reads and writes go through `services/`.

## How scoring works

A match is stored as a list of events (balls, wickets, batter and bowler changes). The score and all stats are computed by replaying that list through one function, `replay()` in `src/utils/scoring.js`. That makes undo as simple as removing the last event, and a finished match's scorecard is the same replay.

## Data model

```
users/{uid}/teams/{teamId}
  name, color, captainId
  players: [{ id, name }]
  createdAt, updatedAt

users/{uid}/matches/{matchId}
  status: "in_progress" | "innings_break" | "completed"
  teamA, teamB          snapshot of each team at the start of the match
  overs, tossWinner, electedTo, battingFirst
  currentInnings, innings: [{ battingSlot, runs, wickets, balls }]
  result: { winner, text }
  createdAt, updatedAt

users/{uid}/matches/{matchId}/log/events
  events: [ ...the event list ]
```

Teams are copied into each match when it starts, so editing or deleting a team later never changes old match history.
