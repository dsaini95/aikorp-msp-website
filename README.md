# Aikorp website

The site for aikorp.in. Plain HTML, CSS and JavaScript, built by one script with no packages, plus one Azure Function for the contact form.

| Part | Where it runs |
| --- | --- |
| Pages | Azure Static Web Apps, served worldwide |
| `/api/contact` | Its managed Azure Function |
| Enquiries | Table `enquiries` in a storage account in Central India |
| Mail notice (optional) | Your Microsoft 365 mailbox, through Microsoft Graph |

Azure Communication Services is not used for mail: Microsoft is retiring it and closed it to new customers in October 2026.

## Deploy

Each push to `main` is tested, built and deployed to the existing Static Web App. Each pull request gets its own preview address. The deployment key is the repository secret that Azure created.

## Connect the contact form

The form cannot save messages until this is done. Visitors see an error with the support address instead.

1. Open [Azure Cloud Shell](https://shell.azure.com) and choose PowerShell:
   ```powershell
   git clone https://github.com/dsaini95/aikorp-msp-website; cd aikorp-msp-website
   ./infra/1-form.ps1
   ```
2. Send a test message from the site, then check the `enquiries` table (Storage browser in the portal).
3. Optional: run `./infra/2-mail.ps1` to get each enquiry by email. Until then, enquiries are only in the table.

## Change something

- Email, phone, WhatsApp, LinkedIn, prices: `src/config.mjs`
- Services, questions, FAQ, scripts: `src/data.mjs`
- Offer pages: `src/offers.mjs`
- Invoice tool: `static/invoice/`, copied as it is
- Page text: `src/pages.mjs`. Look: `src/site.css`. The building: `src/building.mjs`

Run `node build.mjs` and look in `dist/`. `node build.mjs --preview` makes a single page with every view.

## Look after it

- The Free plan has no uptime guarantee. You can move to Standard in the portal, under Hosting plan.
- The privacy notice promises to delete old enquiries within 12 months. Delete old months from the table (partition key is `yyyy-MM`).
- If you ran `2-mail.ps1`, the app secret expires after 12 months. Run it again to renew.
- `security.txt` expires about a year after the last build. Any new deployment renews it.
