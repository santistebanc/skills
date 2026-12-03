---
name: new-app
description: Start an app on the shared app standard and register it for delivery. Use for a new app, or when the owner explicitly asks to apply the standard to a new workspace.
---

# Start a standard app

Read the current [app standard](https://github.com/santistebanc/skills/blob/main/docs/app-standard.md) and [shared checks](https://github.com/santistebanc/skills/blob/main/docs/app-ci.md).

1. Choose the track from where people will use the app. Use React, Vite and TypeScript for a web-only app. Use Expo when the same app will run on phones and the web. Record a hard blocker and follow the project's approval rule before choosing a different stack.
2. Use the standard scaffolder if it is available. Otherwise start from a current app on the same track. Copy only structure and examples that fit. Use shared, versioned tools. Keep product components and sample data in the new app.
3. Set up design tokens, the component lab, the flows page and one source of test data. Connect the shared checks to the app's real commands. Give the app a short README with the commands to run it and run its checks.
4. Make the local app build from a clean install. Run its fast checks. Test one main action with sample data. State which parts of the shared kit are still missing if the scaffold does not supply them.
5. Look for the project in the delivery registry. If this task includes registration, use the project-delivery instructions and the actual repository, main branch and check requirements. Do not change a live deploy or grant access during setup without the required approval.
