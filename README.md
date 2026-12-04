# Sports Club Management System (Simple Version)

Web prototype of the **Sports Club Management System SRS v2.0**.
Built with **Node.js, Express, MongoDB (Mongoose) and EJS**.

## Live Demo
https://sports-club-management-6bpx.onrender.com

## SRS requirements implemented

| SRS § | Requirement | Where in the app | Code |
|---|---|---|---|
| 3.2.1 | Greetings | Dashboard welcome message | `app.js`, `views/index.ejs` |
| 3.2.2 | Member Registration *(not counted)* | Members → Register Member | `routes/memberRoutes.js` |
| 3.2.4 | Membership Inquiry | Members → click a Member ID | `routes/memberRoutes.js` |
| 3.2.4.1 | Facility Booking: Sports Court | Bookings page | `routes/bookingRoutes.js` |
| 3.2.4.2 | Facility Booking: Training Area | Bookings page | `routes/bookingRoutes.js` |
| 3.2.5 | Sports Activity Registration | Events → open an event → Register Member | `routes/eventRoutes.js` |
| 3.2.6 | Payment Details | Payments page + receipt | `routes/paymentRoutes.js` |
| 3.2.7 | Attendance | Events → open an event → Save Attendance | `routes/eventRoutes.js` |

Login (3.2.3) and Exit (3.2.8) are not included - they are excluded from the 50% requirement.
**7 of the 8 countable requirements are implemented.**

## Project structure

```
app.js          server setup + dashboard
seed.js         demo data
models/         Member, Event, Booking, Payment
routes/         one file per module (logic is inside the routes)
views/          EJS pages (partials/header + footer shared)
public/css/     style.css
```

## Run

```bash
npm install
cp .env.example .env      # (Windows: copy .env.example .env) then check MONGODB_URI
npm run seed              # demo data
npm start                 # http://localhost:3000
```

## Demo script

1. Dashboard: greeting and live counts
2. Register a member: note the Member ID
3. Open the member: Membership Inquiry
4. Bookings: book a court, then book the **same slot again** to show the conflict error
5. Book a training area
6. Events: open "Badminton Coaching Camp", register a member. Try the full "Tennis Beginner Clinic" and expired member `M-004` to show the errors
7. Open "Football Practice Session": save attendance, then try again to show it is blocked
8. Payments: record a payment, view the receipt and the updated payment status

## Deploy (GitHub + Atlas + Render)

1. `git init && git add . && git commit -m "Sports Club prototype"`, create a GitHub repo, then `git remote add origin <url>` and `git push -u origin main`
2. Create a free MongoDB Atlas cluster, add a user, allow network access `0.0.0.0/0`, copy the connection string
3. Render → New Web Service → connect the repo. Build: `npm install`. Start: `npm start`. Environment variable: `MONGODB_URI`
4. To load demo data online, run `npm run seed` locally with the Atlas string in `.env`
