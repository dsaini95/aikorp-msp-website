# Aikorp website

The site for aikorp.in. Plain HTML, CSS and JavaScript, built by one script with no packages, plus one Azure Function for the contact form.

| Part | Where it runs |
| --- | --- |
| Pages | Azure Static Web Apps, served worldwide |
| `/api/contact` | Its managed Azure Function |
| Enquiries | Table `enquiries` in a storage account in Central India |
| Mail notice (optional) | The support@aikorp.in mailbox |

Azure Communication Services is not used for mail: Microsoft is retiring it and closed it to new customers in October 2026.

## Set up Azure once

1. Open [Azure Cloud Shell](https://shell.azure.com), choose PowerShell and run:
   ```powershell
   gh auth login
   gh repo clone dsaini95/aikorp-msp-website site; cd site
   ./infra/1-create.ps1
   ```
2. In your domain's DNS, point the `www` CNAME to the Azure address the script prints. Then in the Azure portal open `swa-aikorp-web`, choose Custom domains and add `www.aikorp.in`. Azure issues the certificate.
3. Send a test message from the site, then check the `enquiries` table (Storage browser in the portal).
4. Run `./infra/2-mailbox.ps1` to get each enquiry by email through the GoDaddy mailbox. If you move support@aikorp.in to Microsoft 365, run `./infra/3-microsoft-365-mail.ps1` instead and delete the `SMTP_PASSWORD` setting.

After that, each push to `main` is tested and deployed, and each pull request gets its own preview address.

## Change something

- Email, phone, WhatsApp, LinkedIn, prices: `src/config.mjs`
- Services, questions, FAQ, scripts: `src/data.mjs`
- Offer pages: `src/offers.mjs`
- Invoice tool: `static/invoice/`, copied as it is
- Deletion check: `src/deletion-rules.mjs` (date rules, tested in `test/`) and `src/deletion.js` (the page)
- Page text: `src/pages.mjs`. Look: `src/site.css`. The tenant map, icons and self-check dial: `src/map.mjs`

Run `node build.mjs` and look in `dist/`. `node build.mjs --preview` makes a single page with every view.

## Deletion check sign-in

`/deletion-check` runs in the visitor's browser and talks to Microsoft Graph directly. No tenant data reaches this site.

1. In Azure Cloud Shell run `./infra/4-deletion-check.ps1`. It registers a multi-tenant app with two read-only permissions and prints its ID.
2. Put the ID in `src/config.mjs` as `deletionAppId`. Until then the sign-in button is hidden, and the sample and the CSV check still work.

Microsoft's sign-in library (MSAL 4.30.0, MIT licence) is in `static/assets/vendor/`. To update it, copy `lib/msal-browser.min.js` from the npm package and change the name in `build.mjs`.

## Look after it

- The Free plan has no uptime guarantee. You can move to Standard in the portal, under Hosting plan.
- The privacy notice promises to delete old enquiries within 12 months. Delete old months from the table (partition key is `yyyy-MM`).
- If you ran `3-microsoft-365-mail.ps1`, the app secret expires after 12 months. Run it again to renew.
- If you change the mailbox password, run `2-mailbox.ps1` again, or enquiries stop arriving by email. They are still saved in the table.
- `security.txt` expires about a year after the last build. Any new deployment renews it.
