# Noah's Sweet Spot

You are a senior full-stack software engineer and UI/UX designer.

Build a production-ready, modern eCommerce website for a homemade food business.

Brand Name:

Noah's Mom Homemade

Tech Stack:

- Next.js 15 (App Router)

- TypeScript

- Tailwind CSS

- shadcn/ui

- Supabase (Database + Storage)

- Next.js API Routes

- Deploy-ready for Vercel

Requirements:

Generate the COMPLETE project with a clean folder structure, reusable components, proper TypeScript types, and responsive design.

Theme:

- Minimal, premium, modern

- White background

- Soft orange accent

- Rounded cards

- Smooth animations

- Mobile-first

- Fast loading

- SEO friendly

==================================

CUSTOMER WEBSITE

==================================

Create these pages:

1. Home

- Premium hero section

- Brand title:

  "Noah's Mom Homemade"

- Subtitle:

  "Fresh Homemade Cake, Pitha & Protein Food"

- Order Now button

- Featured Products

- Categories

- Why Choose Us

- Customer Reviews

- FAQ

- Contact footer

2. Products

Categories:

- Cake

- Pitha

- Protein Food

Each product card contains:

- Image

- Product Name

- Short Description

- Price

- Quantity selector

- Add to Cart button

3. Product Details

- Large Image Gallery

- Description

- Price

- Quantity

- Add to Cart

- Related Products

4. Cart

- Products

- Increase quantity

- Decrease quantity

- Remove item

- Total price

- Delivery charge

- Proceed to Checkout

5. Checkout

No customer login required.

Fields:

- Customer Name

- Phone Number

- Full Address

- Order Note (optional)

Payment Method:

- Cash on Delivery

- bKash

- Nagad

If payment method is bKash or Nagad:

Show Transaction ID field.

After clicking Place Order:

Save order into Supabase database.

Show:

"Thank you! Your order has been placed successfully."

==================================

ADMIN PANEL

==================================

Protected Admin Login only.

Dashboard includes:

- Overview

- Total Orders

- Total Revenue

- Pending Orders

- Confirmed Orders

- Delivered Orders

- Cancelled Orders

Products:

- Add Product

- Edit Product

- Delete Product

- Upload Images

- Categories

Orders:

- View Orders

- Search Orders

- Filter Orders

- Update Status:

    Pending

    Confirmed

    Delivered

    Cancelled

Settings:

- Delivery Charge

- Store Information

- Contact Number

- bKash Number

- Nagad Number

==================================

DATABASE

==================================

Create Supabase schema.

Tables:

products

categories

orders

order_items

settings

admin_users

==================================

EXTRA FEATURES

==================================

Floating WhatsApp Button

Search Products

Product Categories

Loading Skeletons

Toast Notifications

404 Page

SEO Metadata

Open Graph

Favicon

Responsive Navbar

Responsive Footer

Image Optimization

Error Handling

Empty States

==================================

DELIVERABLE

==================================

Generate the COMPLETE project.

Do not leave placeholders.

Generate every page.

Generate all components.

Generate database schema.

Generate Supabase integration.

Generate admin dashboard.

Generate deployment instructions.

Generate README.md.

Generate package.json.

Generate all configuration files.

The final project should be downloadable as a ZIP and ready to run locally with:

npm install

npm run dev

The project should also be ready for deployment to Vercel without major modifications.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/f8e858c4-ccff-4378-9f10-ffe00c377274).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
