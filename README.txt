KEYSTONE WEB STUDIO: how to put the site online (works from an Android phone)

1. Unzip keystone-web-studio.zip in your Files app.
2. In Chrome, sign in to github.com and create a new PUBLIC repository.
3. Choose "Add file" > "Upload files", select ALL the unzipped files, then "Commit changes".
4. Open Settings > Pages. Source: "Deploy from a branch", branch "main", folder "/ (root)". Save.
5. After a few minutes GitHub shows your address.

TURN ON THE FORM (once, after the site is online)
1. Send a test inquiry from the Contact page. It will say it was not sent: that is expected the first time.
2. Open keystonewebstudio@gmail.com (check Spam) and click the FormSubmit activation link.
3. Send a second test. Confirm that it says "Inquiry sent" AND that the email arrives.

BEFORE SHARING THE SITE
- Replace YOUR-SITE-URL (in the .html files, sitemap.xml and robots.txt) with your real address.
- About page: fill in the team profiles. Search about.html for "TEAM PROFILE".
  For a photo, upload it (about 600x660 pixels) and replace the <svg>...</svg> with
  <img src="name.jpg" alt="Name, role" width="600" height="660" style="width:100%;height:auto">
- Privacy and Terms: complete the yellow "Needs business review" notes.

No analytics are installed, so there is no cookie banner.
