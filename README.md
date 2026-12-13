# DIRA Creative website

Portfolio site for DIRA Creative: AI fashion films, campaigns and other AI work, with an About section, Services and a Contact section.
You manage it from a private Studio at `/admin`.

## 1. Fill in your details

Open `src/lib/site.ts` and replace everything marked `TODO`:
- your name and bio
- your email, WhatsApp, Instagram, TikTok and Calendly links

For your portrait, put a photo at `public/portrait.jpg` and set `portrait: "/portrait.jpg"`.

## 2. Create the free accounts

| Service | What it does | Where |
|---|---|---|
| **GitHub** | Stores the code | github.com |
| **Vercel** | Hosts the website (free) | vercel.com, sign up with GitHub |
| **Cloudinary** | Stores and streams your videos | cloudinary.com → Settings → API Keys |
| **Resend** | Emails you contact-form messages | resend.com → API Keys |

## 3. Put the site online

1. Push this folder to a new **private** GitHub repository.
2. In Vercel: **Add New → Project**, then pick the repository.
3. Before deploying, open **Environment Variables** and add every variable from `.env.example`:
   - `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
   - `ADMIN_PASSWORD`: a long password only you know
   - `ADMIN_SESSION_SECRET`: any long random string
   - `RESEND_API_KEY`, `CONTACT_TO_EMAIL`: the email address you signed up to Resend with
   - `NEXT_PUBLIC_SITE_URL`: e.g. `https://yourdomain.com`
4. Deploy. To use your own domain, go to Vercel → Project → **Settings → Domains**, add it and follow the DNS instructions.

> **Contact form email:** until you verify your domain in Resend, messages can only be sent to the email you registered with. That's fine, because they're coming to you.
> After verifying, set `CONTACT_FROM_EMAIL` to something like `DIRA Creative <studio@yourdomain.com>`.

## 4. Upload your work

1. Go to `https://yourdomain.com/admin` and log in.
2. **Upload:** pick a category, then drop in videos. Each one goes live automatically.
3. **Edit:** change the title, client, tools, year and notes, then press **Save changes**.
4. **★** makes a video the showreel at the top of the home page. **↑ ↓** change the order.
5. **Categories:** add your own (e.g. Beauty, Music Videos). A tab appears on the site once a category has a video.

Tips:
- Export vertical videos at **1080×1920 MP4 (H.264)**.
- The free Cloudinary plan accepts files up to **100 MB** each.
- Cloudinary makes small versions for phones and the grid previews automatically.
- Each video has its own shareable link: `yourdomain.com/work/<id>`.

## Running it on your computer

```bash
npm install
cp .env.example .env.local   # then fill it in
npm run dev                  # http://localhost:3000
```

Without Cloudinary keys the site shows placeholder work so you can preview the design.
