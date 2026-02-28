# Stone Multi-Store Portal (Prototype)

You said you want step-by-step help and code. This prototype gives exactly that flow:

1. A person creates account.
2. Admin grants access to selected websites (Gem Rock / Catawiki).
3. User opens that website template form and fills details.
4. Data goes to internal manual queue.
5. Your team manually uploads on the external website.

---

## Step-by-step (non-technical)

### Step 1: Open the project

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`.

### Step 2: Login as admin

- Username: `admin`
- Password: `admin123`

### Step 3: Create a normal user

- Logout admin.
- On home page, use **Create Account** form.
- Login using this new user once (optional check).

### Step 4: Grant website access

- Login again as admin.
- Open **Grant Access** menu.
- Select user and choose website (Gem Rock or Catawiki).

### Step 5: User creates listing

- Login as normal user.
- Open dashboard.
- Click **Create Listing** for the granted store.
- Fill fields and submit.

### Step 6: Team processes manual queue

- Login as admin.
- Open **Manual Queue**.
- Copy the details and image names into real external websites manually.

---

## Important note

- This is currently a frontend prototype using browser `localStorage`.
- Next version can be upgraded to real backend + real image file uploads + team task status tracking.

---

## About screenshot-based page matching

When you send screenshots of Gem Rock/Catawiki listing pages, I can update the form layout to closely match them section-by-section.
