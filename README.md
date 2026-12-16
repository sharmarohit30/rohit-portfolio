# Rohit Sharma • Portfolio

Open index.html directly, or run `python3 -m http.server 8080` in this folder and visit http://localhost:8080. No compilation is needed. Google Fonts, GSAP and Lenis load over the internet. The site uses native scrolling and system fonts when those resources are unavailable.

## Contact

The contact form posts to https://formspree.io/f/xrpklkop. The browser validates the fields and shows delivery status. Without JavaScript the form submits directly to Formspree. Check the destination inbox and Formspree submissions after deployment.

## Publish

From this folder with Git, GitHub CLI and Node.js installed, run the following commands. The GitHub command creates a public repository and pushes the site, including the contact information.

```sh
git init -b main
git add index.html style.css main.js assets README.md .gitignore
git commit -m "Build Rohit Sharma portfolio"
gh auth login
gh repo create sharmarohit30/rohit-portfolio --public --source=. --remote=origin --push
npx vercel@latest login
npx vercel@latest --prod
```

Use your personal Hobby scope, create a project in the current directory, choose Other if asked and leave the build command empty. To publish edits, commit and push them and run the last command again, or connect the GitHub repository in Vercel project settings for automatic deployments.

## Maintenance and launch checks

Edit projects and notes in main.js. Project content is trusted static HTML, so keep it separate from visitor input. Artwork is in assets. Edit availability and contact details in index.html. Test the filter and sort controls, each drawer with Escape, reduced motion, phone layout and the email copy button over HTTPS. Confirm delivery with a test submission and check the Formspree inbox before sharing the site.
