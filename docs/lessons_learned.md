# Lessons Learned

This project started as a practical automation request: help small shops sell through Telegram without forcing them to learn a new e-commerce platform. The first version looked simple, but the real complexity appeared once the bot needed to remember users, manage carts, reserve orders, accept receipts, and notify an admin.

## 1. A bot is not just a chat interface

The most important lesson was that a Telegram bot becomes a stateful application very quickly. Each customer can be in a different step of the buying journey: browsing categories, choosing size/color, reviewing a cart, waiting for payment, or uploading a receipt. Persisting this state in PostgreSQL made the bot more reliable than keeping everything inside the workflow runtime.

## 2. Non-technical users need familiar tools

Using Google Sheets as the product catalog was a deliberate product decision. A custom admin panel would be cleaner from an engineering perspective, but many small business owners already know how to edit a spreadsheet. For this MVP, the best interface was the one the user could actually maintain.

## 3. Workflow automation can ship value quickly

n8n made it possible to connect Telegram, Google Sheets, PostgreSQL, and custom JavaScript logic without building a full backend service from scratch. This was useful for validating the business flow quickly. The tradeoff is that complex logic inside Code nodes can become harder to test and maintain over time.

## 4. Reservations and payments create real system design problems

A 30-minute reservation flow looks simple in the UI, but it introduces several backend concerns:

- when a cart becomes an order
- when a reservation expires
- how to avoid overselling
- how to handle duplicate clicks
- how to handle payment review and rejection

The current version models these states, but the next version should use stronger transaction boundaries and inventory locking.

## 5. Security needs to be designed, not patched later

The public repository is sanitized and uses placeholders, but the workflow itself highlights several security lessons:

- bot tokens must never be committed
- callback payloads should never be blindly trusted
- admin actions should be restricted to the configured admin chat ID
- SQL should be parameterized where possible
- customer payment data should be handled carefully

## What I would improve in a second version

1. Move the main shop engine into a testable Node.js module.
2. Replace dynamic SQL strings with parameterized queries or stored procedures.
3. Add explicit state transitions for the chat flow.
4. Add stock reservation and atomic stock decrement.
5. Add integration tests with a test PostgreSQL database.
6. Add multi-tenant shop configuration instead of hardcoding one active sheet.
7. Add admin dashboard or owner-facing onboarding later, only after validating the spreadsheet-based workflow.

## Reflection

This project helped me understand the gap between making something work and engineering it to be reliable. The MVP solves a real business problem, but its limitations also show where deeper software engineering knowledge matters: transactions, testing, security, state machines, and maintainable architecture.
