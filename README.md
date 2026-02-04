# Retail Analytics & Store Performance Dashboard (Google Apps Script)

This project provides a production-ready Retail Analytics & Store Performance Dashboard built entirely with Google Apps Script (GAS), HTML Service, CSS, and vanilla JavaScript. It is designed to work with Google Sheets as the only data store, supports Google login + role-based access, and follows GAS limitations and best practices.

## Architecture Overview

**Backend (GAS)**
- `Code.gs`: Entry point and HTML template loader.
- `Auth.gs`: Authentication, approval workflow, role enforcement, sessions.
- `Database.gs`: Sheet schema, CRUD, feature toggles, metrics storage.
- `Utils.gs`: Shared helpers, error logging, session utilities.

**Frontend (HTML Service)**
- `index.html`: Application layout, navigation, tab views.
- `styles.html`: Dark theme styling and layout components.
- `scripts.html`: UI logic, navigation, chart wiring, error handling.

## Google Sheets Schema

Create (or allow the app to create) the following sheets with the specified columns:

1. **Users**
   - Requested At
   - Name
   - Email
   - Role (Admin / Store / Staff)
   - Approved (TRUE/FALSE)

2. **Sales**
   - Date
   - Store ID
   - Store Name
   - Target
   - RTS
   - MTO
   - Total Sale
   - R_NOB
   - M_NOB
   - Total NOB
   - Footfall
   - Conversion %
   - Sold Qty
   - Plan
   - Calling
   - Google Reviews
   - Achievement %
   - Created By

3. **Stores**
   - Store ID
   - Store Name
   - Location
   - Manager Name
   - Phone
   - Status (Active / Inactive)

4. **Announcements**
   - Date
   - Title
   - Message
   - Priority (High / Medium / Low)
   - Expiry
   - Created By

5. **Schemes**
   - Date
   - Title
   - Store
   - Plan Amount
   - Description
   - Created By

6. **ErrorLogs**
   - Timestamp
   - Context
   - Message
   - Stack

7. **FeatureToggles**
   - Feature
   - Enabled

## Deployment Instructions

1. **Create a Google Sheet** that will act as the database.
2. Open **Extensions → Apps Script**.
3. Create the files listed in the architecture section and paste the corresponding code.
4. Save the project and run the `doGet` function once to authorize and create missing sheets.
5. Deploy as a **Web App**:
   - Execute as: **Me**
   - Who has access: **Anyone within your domain** (or as required)
6. Open the deployed URL. The first user should be promoted to Admin by updating the **Users** sheet.
7. Add additional users through the UI request flow and approve them via the **User Management** tab.

## Notes

- The AI Assistant operates in **safe mode** and generates suggestions only.
- All errors are logged to the **ErrorLogs** sheet for troubleshooting.
- Feature toggles are controlled via the **FeatureToggles** sheet.
