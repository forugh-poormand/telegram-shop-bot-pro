# Telegram Shop Bot Pro — n8n + PostgreSQL + Google Sheets

A Telegram-based shop automation built with **n8n**, **PostgreSQL**, **Google Sheets**, **JavaScript**, and the **Telegram Bot API**.

The bot lets small shops manage a product catalog from a spreadsheet while customers browse products, add items to a cart, reserve an order, upload a payment receipt, and receive order updates inside Telegram.

> This is a portfolio-ready MVP. It demonstrates workflow automation, relational data modeling, conversational UX, and small-business e-commerce process design. It should be hardened further before high-volume production use.

## What it does

- Reads products from a Google Sheets catalog
- Shows Telegram inline buttons for categories and subcategories
- Supports “All items” at category, subcategory, size, color, and product-list levels
- Sends product photos and product details
- Supports sizes, colors, product URLs, new products, and bestseller lists
- Saves favorites per user
- Creates a cart and reserves orders for a configurable time window, default 30 minutes
- Supports card-to-card payment flow
- Accepts receipt photo uploads from customers
- Sends receipt approval/rejection buttons to the shop admin
- Stores users, chat state, carts, orders, payments, favorites, and chat messages in PostgreSQL

## Tech stack

- **n8n** — workflow orchestration
- **Telegram Bot API** — customer-facing interface and inline keyboards
- **Google Sheets** — editable product catalog and business settings
- **PostgreSQL** — persistent state, carts, orders, payments, and favorites
- **JavaScript** — custom logic inside n8n Code nodes
- **Node.js test runner** — small test coverage for extracted helper logic

## Repository structure

```text
.
├── workflows/
│   └── telegram_shop_bot_pro.json      # Sanitized n8n workflow export
├── database/
│   └── schema.sql                      # PostgreSQL schema
├── google-sheets/
│   └── catalog_template.xlsx           # Google Sheets catalog template
├── src/
│   ├── extractTelegramInput.js         # Code node: Telegram input normalization
│   ├── extractActiveSheet.js           # Code node: business settings parser
│   ├── shopBotEngine.js                # Code node: main shop bot logic
│   ├── buildTelegramRequests.js        # Code node: Telegram API request builder
│   └── helpers.js                      # Extracted testable helper functions
├── test/
│   └── helpers.test.js                 # Node.js tests for helper logic
├── docs/
│   ├── architecture.md                 # System architecture and Mermaid diagrams
│   ├── setup.md                        # Setup guide
│   ├── lessons_learned.md              # Engineering reflection
│   └── portfolio_positioning.md        # CV, LinkedIn, and SOP positioning
├── SECURITY.md
├── package.json
├── .env.example
├── .gitignore
└── README.md
```

## Architecture

```mermaid
flowchart LR
  Customer[Customer] --> Telegram[Telegram Bot]
  Telegram --> Trigger[n8n Telegram Trigger]
  Trigger --> Parser[Input Parser]
  Parser --> Context[(PostgreSQL Context)]
  Parser --> Sheets[Google Sheets Catalog]
  Context --> Engine[Shop Bot Engine]
  Sheets --> Engine
  Engine --> DB[(PostgreSQL Writes)]
  Engine --> API[Telegram API Requests]
  API --> Customer
  API --> Admin[Shop Admin]
```

See [`docs/architecture.md`](docs/architecture.md) for the full architecture and sequence diagram.

## Database model

The PostgreSQL schema includes:

- `bot_users`
- `chat_state`
- `carts`
- `cart_items`
- `orders`
- `order_items`
- `payments`
- `favorites`
- `chat_messages`

See [`database/schema.sql`](database/schema.sql).

## Google Sheets catalog format

The included template has these main sheets:

- `🏢 اطلاعات کسب‌وکار` — shop name, active catalog sheet, card number, admin chat ID, reservation time, currency
- `محصولات` — product catalog
- `راهنما` — usage notes
- `لیست‌های کمکی` — suggested sizes, colors, and statuses

Main product columns:

| Column | Purpose |
|---|---|
| `category` | Main category, e.g. tops, pants, accessories |
| `subcategory` | Product subcategory |
| `product_key` | Unique SKU/product key |
| `name` | Product name |
| `description` | Product description |
| `price` | Product price |
| `available` | `بله` for active products |
| `image` | Direct product image URL |
| `sizes` | Comma-separated sizes |
| `colors` | Comma-separated colors |
| `is_new` | Marks products for the “new” list |
| `is_bestseller` | Marks products for the “bestseller” list |
| `stock` | Stock value for future inventory control |

## Setup

1. Create a Telegram bot with BotFather and copy the token.
2. Import `workflows/telegram_shop_bot_pro.json` into n8n.
3. Create/connect these n8n credentials:
   - Telegram
   - Google Sheets OAuth2
   - PostgreSQL
4. Run `database/schema.sql` in your PostgreSQL database.
5. Upload `google-sheets/catalog_template.xlsx` to Google Sheets.
6. Copy your Google Sheet ID and replace `PUT_GOOGLE_SHEET_ID_HERE` in both Google Sheets nodes.
7. Set your bot token as an n8n environment variable:

```bash
TELEGRAM_BOT_TOKEN=your_token_here
```

8. Fill the `🏢 اطلاعات کسب‌وکار` sheet:
   - `نام فروشگاه`
   - `شماره کارت`
   - `صاحب کارت`
   - `support_chat_id`
   - `reservation_minutes`
   - `currency`

9. Activate the n8n workflow and test `/start` in Telegram.

More details: [`docs/setup.md`](docs/setup.md).

## Tests

Some reusable helper logic has been extracted from the n8n Code node into `src/helpers.js` and covered with Node.js tests.

Run:

```bash
npm test
```

This does not test the full n8n workflow yet. The next step would be to move the core shop engine into a fully testable module and add integration tests for PostgreSQL.

## Security notes

- Never commit a real Telegram bot token.
- Never commit real card numbers, customer chat IDs, receipt images, or production order data.
- The workflow in this repository is sanitized and uses placeholders.
- If a real token was ever committed or shared, revoke it immediately in BotFather and create a new token.
- The current MVP uses string-built SQL in the workflow logic; a production version should move to parameterized queries, stored procedures, or a dedicated backend service.
- Admin approval callbacks should be restricted to the configured `support_chat_id`.

See [`SECURITY.md`](SECURITY.md).

## Current limitations

This is an MVP workflow and should be improved before production use:

- Stock is stored but not fully decremented or locked during checkout.
- Order creation and message sending are not wrapped in a full transaction boundary.
- Admin approval should be restricted to the configured `support_chat_id`.
- Callback payloads should be validated more defensively.
- Product image URLs should be stable production CDN links, not temporary demo links.
- Most business logic currently lives inside n8n Code nodes, which makes the full workflow harder to unit test.

## Suggested next improvements

- Add inventory reservation and atomic stock decrement logic
- Add admin-only authorization checks for payment approval callbacks
- Refactor the shop engine into smaller testable functions
- Replace dynamic SQL string building with safer database write patterns
- Add webhook-based deployment instructions for n8n cloud and self-hosted n8n
- Add screenshots or a short GIF demo of the Telegram user flow
- Add automated validation for the Google Sheets catalog format
- Add multi-store support by mapping each bot or shop ID to a different sheet

## Portfolio angle

This project demonstrates:

- Building an end-to-end automation product for small businesses
- Designing a conversational e-commerce flow inside Telegram
- Connecting spreadsheet data to a real customer-facing bot
- Modeling persistent bot state with PostgreSQL
- Understanding real-world tradeoffs between fast MVP delivery and engineering rigor

Best academic/program fit:

- Software Engineering
- Information Systems
- Business Informatics
- Workflow Automation
- Conversational UX

It should not be positioned as an AI/ML project unless a real AI component is added later.

## Deployment metrics

Add real metrics only if they are accurate and anonymized. For example:

```text
Production deployment serving multiple small-business tenants in retail and food-service workflows.
```

Avoid writing exact numbers such as “32 businesses” or “XXX orders/month” unless you can verify and explain them in an interview.

## License

MIT License. See [`LICENSE`](LICENSE).
