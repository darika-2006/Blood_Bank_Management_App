# Blood Bank Management - Frontend

This is a Vite + React TypeScript single-page app that provides a UI for the Java console Blood Bank Management project. It uses LocalStorage as a mock backend and is seeded from the `/public/data` JSON files.

How to run:

1. cd into `bloodbank/frontend`
2. npm install
3. npm run dev

The UI exposes pages for:
- Donors
- Hospitals
- Admins
- Inventory
- Requests
- Activity Log

All data-modifying actions write to LocalStorage so you can try CRUD flows locally without a server.
