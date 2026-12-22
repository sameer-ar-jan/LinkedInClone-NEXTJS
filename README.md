# LinkedIn clone demo

Use Node 22 or newer. Run `npm ci` for a fresh install and `npm start` to launch.
Open the printed address. If port 3000 is occupied, the server chooses another.
Each address has separate browser storage.

## Walkthrough

1. Publish a post, article or event. Photos and videos need a caption and a file up to 2 MB.
2. Like, comment, save or share a post. Send an excerpt through Messaging.
3. Connect in My Network, visit a profile and try a simulated application in Jobs.
4. Browse Notifications, search the feed and revisit Saved.
5. Open Me to edit the profile or sign out. Register changes the identity of the shared demo workspace.
6. Reset demo clears local changes and restores sample activity.

Use fictional details. The default demo stores changes locally and sends nothing to other users.
New changes may be lost after refresh if storage fills up.

## Development

Run `npm test` for the Chrome walkthrough and `npm run build` for the static build.
The original Firebase app is optional. Set `REACT_APP_MODE=firebase` in `.env.local` and restart or rebuild.
This uses the project in `src/firebase.js` and can write real account and post data.

## Netlify

For manual deploys, run `npm run build` and upload the entire `build` folder.
The `public` folder lacks the compiled JavaScript and CSS.
For Git deploys, `netlify.toml` sets the build command and publish directory.
