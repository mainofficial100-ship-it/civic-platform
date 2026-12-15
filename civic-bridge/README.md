# CivicBridge

A responsive web platform connecting local community problems with volunteers, nonprofits, and organizations ready to help solve them. Built with **HTML5**, **Bootstrap 5**, and **Vanilla JavaScript** with real-time and submit-time client-side validations.

## Project Structure

- `index.html` — Single self-contained HTML5 file combining the Bootstrap 5 layout, embedded `<style>` rules, embedded `CivicValidation` and application JavaScript, and `#problem=<id>` shareable issue deep links.
- `login.html` — Standalone Sign In page with email validation and real-time password validation (minimum 8 characters, at least 1 uppercase letter, at least 1 special character, and at least 3 numbers).
- `css/styles.css`, `js/validation.js`, `js/app.js` — Original modular source files kept for reference; `index.html` runs standalone without external local assets.

## Client-Side Page-by-Page Validations Included

1. **Report a Community Problem — 3-Page Wizard (`#reportProblemForm`)**
   - **Page 1 (Reporter & Location)**: Full Name (3–60 chars, letters/spaces/hyphens/apostrophes/periods), Email Address, optional Phone (10–15 digits), and Village / City Ward Location (3–80 chars). Blocks advancing to Page 2 until valid.
   - **Page 2 (Issue & Category)**: Problem Title (8–100 chars with live counter), Category, and Urgency Level. Blocks advancing to Page 3 until valid.
   - **Page 3 (Details, Review & Confirm)**: Detailed Description (25–600 chars with live counter), live Review Summary of Pages 1 & 2, and Accuracy Confirmation checkbox.
2. **Join as Helper / Organization — 2-Page Wizard (`#registerHelperForm`)**
   - **Page 1 (Profile & Contact)**: Organization/Volunteer type, Name (2–80 chars), Email, and required Phone (10–15 digits).
   - **Page 2 (Expertise & Bio)**: Expertise Category, Service Area (2–80 chars), optional Website URL (`http://` or `https://`), Capabilities bio (15–400 chars), and directory consent.
3. **Offer Help / Pledge Support — 2-Page Wizard (`#offerHelpForm`)**
   - **Page 1 (Your Contact)**: Helper/Organization Name and Email.
   - **Page 2 (Support Plan)**: Role, Support Type, and Action Plan (15–400 chars).

## Running Locally

Open `index.html` directly in any modern browser, or serve the folder with any static HTTP server:

```powershell
python -m http.server 8000
```

Then visit `http://localhost:8000`.
