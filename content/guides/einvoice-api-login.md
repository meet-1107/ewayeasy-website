---
title: "E-Invoice API Login: When You Need One and How to Create It"
slug: "einvoice-api-login"
description: "Why your e-way bill API login made for our GSP usually works for e-invoices too, when a separate e-invoice API login is needed, how to create one on the e-invoice portal step by step, and why the portal refuses a login."
publishedAt: "2026-12-20"
updatedAt: "2026-12-20"
verifiedAt: "2026-12-20"
seoTitle: "E-Invoice API Login: Create an API User Through a GSP"
metaDescription: "Your e-way bill API login usually works for e-invoices. If not, create an e-invoice API user through the GSP in 10 steps and fix common refusal reasons."
imageAlt: "A phone showing the e-invoice portal's Create API User screen with a username and password field"
sources:
  - title: "E-Invoice System (IRP, official portal)"
    url: "https://einvoice1.gst.gov.in/"
  - title: "E-Way Bill System (official portal)"
    url: "https://ewaybillgst.gov.in/"
  - title: "GST portal"
    url: "https://www.gst.gov.in/"
faq:
  - q: "Is the e-invoice API login always different from the e-way bill API login?"
    a: "No. NIC lets an API user made for e-way bills through a GSP make e-invoices through the same GSP. E-Way Easy checks yours once with the e-invoice portal and asks for a separate e-invoice API login only if that portal does not accept it."
  - q: "Can I log in to the e-invoice portal with my e-way bill portal login?"
    a: "Yes. Your e-way bill portal username and password work on einvoice1.gst.gov.in too. That is the portal login; the API login is created inside it, under API Registration."
  - q: "Why was my e-invoice API login refused?"
    a: "The three common reasons are a login made for another GSP or software, a password with symbols, and typing the GST portal login instead of the API login. Create a new API user for Chartered Information Systems Private Limited with a letters-and-digits password if needed."
  - q: "Who should create the API login?"
    a: "Anyone who can log in to the GSTIN's portal account and receive the OTP on its registered mobile, such as the owner or the accountant. They then share the API username and password with the person who sets up the app."
related: ["einvoice-guide", "eway-bill-login", "eway-bill-common-errors"]
updateHistory:
  - date: "2026-12-20"
    note: "First published, with the shared e-way bill and e-invoice API login, the 10 portal steps and the common refusal reasons."
---
> **Quick answer:** Most E-Way Easy users need nothing new. A GSTIN's e-way bill API login made for our GSP, Chartered Information Systems Private Limited, is used for e-invoices too. The app checks it once with the e-invoice portal and asks for a separate e-invoice API login only if that portal does not accept it.

An API login lets authorised software file on a government system for your GSTIN, without your main portal password. Many people assume e-invoices need a brand-new login. Often they do not.

This guide covers when your existing login is enough, how to create a separate one when it is not, and why the portal refuses a login. E-Way Easy is independent and not affiliated with GSTN or NIC; the portal can change its menu labels at any time.

## Do you need a separate e-invoice API login?

Usually not. A GSTIN's e-way bill API login made for our GSP, Chartered Information Systems Private Limited, is used for e-invoices too. You need a separate e-invoice API login only if the e-invoice portal refuses it, which E-Way Easy checks once for you.

The reason is simple: NIC lets an API user made for e-way bills through a GSP make e-invoices through the same GSP.

| Your situation | What to do |
| --- | --- |
| Your e-way bill API login for our GSP already works in E-Way Easy | Nothing new. The app checks it once with the e-invoice portal |
| The app says the e-invoice portal did not accept that login | Create a separate e-invoice API login (steps below) and add it in the app |
| No API login in E-Way Easy yet, but you made an e-way bill API login for our GSP | Add that one in the app; e-invoices use it too |
| No API login made for our GSP at all | Create an e-way bill API login with the [e-way bill API login setup](/eway-bill-api-setup), which usually covers e-invoices too, or an e-invoice API login (steps below) |

The check is per GSTIN. If you run several GSTINs, each one has its own API login, made from that GSTIN's portal account.

**Why other software may say otherwise:** an API user works only with the GSP it was made for. If your accounting software uses a different GSP, it may need its own API user. That is about the GSP, not about e-invoices being separate.

## Create an e-invoice API login, step by step

When a separate login is needed, you create it once on the e-invoice portal, at einvoice1.gst.gov.in. You log in, open API Registration, verify an OTP, choose to work through a GSP, pick our GSP and set a username and password. It takes about ten short steps and needs the GSTIN's registered mobile at hand.

1. **Open the e-invoice portal.** Go to [einvoice1.gst.gov.in](https://einvoice1.gst.gov.in/) and click **Login**. A laptop or the phone's browser both work.
2. **Log in.** Enter your e-invoice portal username and password, type the captcha and log in. Your e-way bill portal username and password work here too.
3. **Open API Registration** in the menu.
4. **Create API User.** Choose **User Credentials**, then **Create API User**.
5. **Verify the OTP.** An OTP goes to the registered mobile number. Enter it and click **Verify OTP**.
6. **Choose "Through GSP".** Select **Through GSP**, not Directly.
7. **Pick our GSP.** In the GSP list, choose **Chartered Information Systems Private Limited**.
8. **Make the API username and password.** Type a username of your choice. Use **letters and digits only** in the password, no symbols such as @, # or $, and type it again.
9. **Submit.** The portal shows "Account created Successfully".
10. **Write both down.** You will enter the same API username and password in E-Way Easy next.

**Tip:** label what you write down. A portal login and an API login look alike, both a username and a password, and mixing them up is a common reason for refusal.

## Add the login in E-Way Easy

Open the E-invoice tab in the E-Way Easy Android app, choose your GSTIN and tap Add login. Enter the API username and password you just made and save. The app checks the login with the e-invoice portal before saving, so you know straight away whether it works.

1. Open the **E-invoice** tab in the Android app. The web app does not have e-invoices.
2. Choose your **GSTIN** and tap **Add login**.
3. Enter the **API username** and **API password**, then save.
4. If the portal refuses it, read the reasons below, fix the login and save again.

For what happens after the login works, from turning e-invoice on to the first IRN, read [e-invoice (IRN) in the E-Way Easy app](/blog/einvoice-in-eway-easy-app).

## Why the portal refuses a login

The e-invoice portal refuses a login for three common reasons. It was made for another GSP or software, the password has symbols, or the GST portal login was typed instead of the API login. Each one has a simple fix, and none of them needs help from the GST department.

| What happened | Why it fails | Fix |
| --- | --- | --- |
| The API user was made for another GSP or for other billing software | An API user works only with the GSP it was made for | Create a new API user and pick Chartered Information Systems Private Limited in step 7 |
| The password has symbols like @, # or $ | Passwords with symbols are refused for this login | Make a new API user with a letters-and-digits password |
| The GST portal username and password were typed | That is your main portal login, not the API login | Enter the API username and password created under API Registration |

If the login was made through our GSP and still fails, check each character of the username. Then check the password for a symbol that slipped in.

## If your accountant creates the login

Many businesses let the accountant handle portal work, and that is fine for an API login. Whoever does it needs the GSTIN's portal login and the phone that receives the OTP. Agree in advance who will be there for the OTP, and who keeps the API username and password afterwards.

- **The OTP goes to the registered mobile.** If the business was registered with the accountant's number, the accountant must do step 5.
- **Ask for the right GSP.** Send the steps above, with the GSP name written out in full.
- **Share the result safely.** The API username and password are enough to file for your GSTIN through that GSP. Treat them like a password.

## Quick action checklist

1. Check whether your GSTIN already has an e-way bill API login made for Chartered Information Systems Private Limited.
2. If it does, add it in E-Way Easy and let the app check it with the e-invoice portal.
3. If the app asks for a separate login, create an API user on einvoice1.gst.gov.in through our GSP.
4. Use a password with letters and digits only, and write down the username and password with clear labels.
5. Add the login in the app's E-invoice tab and save; the app checks it before saving.

**Next step:** once the login works, the rules on who needs an IRN, the 30-day limit and the 24-hour cancellation are in the [e-invoice guide](/einvoice-guide). Read it before your first live e-invoice.

## Official sources

The API Registration menu is on the official [e-invoice portal](https://einvoice1.gst.gov.in/). Your e-way bill portal login, which also opens the e-invoice portal, is managed on the [e-way bill portal](https://ewaybillgst.gov.in/). Registration details, including the mobile number that receives OTPs, are on the [GST portal](https://www.gst.gov.in/).
