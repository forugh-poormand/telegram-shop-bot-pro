# Portfolio Positioning

Use this project as a software engineering / business information systems portfolio item. Do not position it as an AI/ML project unless a real AI component is added later.

## One-line description

Telegram e-commerce automation for small businesses, built with n8n, PostgreSQL, Google Sheets, JavaScript, and Telegram Bot API.

## CV version

**Telegram Shop Bot Platform** — Software Developer  
Built a Telegram-based e-commerce automation that lets small shops manage a product catalog in Google Sheets while customers browse products, manage carts, reserve orders, upload payment receipts, and track orders through Telegram. Designed the PostgreSQL schema for users, chat state, carts, orders, payments, and favorites, and implemented the main workflow logic in n8n Code nodes using JavaScript.

**Stack:** n8n, PostgreSQL, JavaScript, Telegram Bot API, Google Sheets API

## Stronger CV version if it was actually deployed

Use this only if the deployment claim is true and you can explain it in an interview.

**Telegram Shop Bot Platform** — Software Developer  
Designed and deployed a Telegram-based commerce automation for small businesses. Implemented catalog browsing, cart management, order reservation, card-to-card payment receipt upload, and admin approval workflow using n8n, PostgreSQL, JavaScript, Telegram Bot API, and Google Sheets. Modeled persistent state across users, carts, orders, payments, and favorites with an indexed relational schema.

## LinkedIn version

Built a Telegram commerce automation that lets small business owners manage product catalogs through Google Sheets while customers shop through a conversational Telegram interface.

Key work:

- designed a stateful chat flow with persistent user sessions
- built a PostgreSQL schema for users, carts, orders, payments, and favorites
- implemented cart and order reservation logic with a configurable timeout
- created a receipt-upload and admin-approval workflow
- sanitized and documented the project as a portfolio-ready open-source reference

Stack: JavaScript, PostgreSQL, n8n, Telegram Bot API, Google Sheets API

## SOP-style reflection

During my work on small-business automation, I built a Telegram-based commerce workflow that transformed a simple ordering request into a stateful conversational system. Customers could browse products, add items to a cart, reserve an order, upload a payment receipt, and receive order updates, while the shop owner could manage products from Google Sheets and review receipts through Telegram.

This project taught me that practical software engineering is not only about writing logic, but also about designing reliable states, data models, and user-friendly abstractions. Using PostgreSQL for persistence helped me understand referential integrity and lifecycle states, while using Google Sheets as the catalog interface showed me that the best technical design must also fit the user's operational reality. The limitations I documented, including transaction boundaries, stock reservation, authorization checks, and test coverage, made me more interested in studying software engineering more formally and learning how to design systems where reliability is built into the architecture from the beginning.

## Programs this project supports well

- Software Engineering
- Information Systems
- Business Informatics
- E-commerce Systems
- Workflow Automation
- Conversational UX

## Programs this project does not strongly support by itself

- AI/ML
- Data Science
- Theoretical Computer Science
- Computer Vision
