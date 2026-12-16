# Rohit Sharma • Portfolio

Open index.html directly, or run `python3 -m http.server 8080` in this folder and visit http://localhost:8080. No compilation is needed. Google Fonts, GSAP and Lenis load over the internet. The site uses native scrolling and system fonts when those resources are unavailable.

## Contact

The contact form posts to https://formspree.io/f/xrpklkop. The browser validates the fields and shows delivery status. Without JavaScript the form submits directly to Formspree. Check the destination inbox and Formspree submissions after deployment.

## Project gallery and Help Centre

Edit the projects array in main.js to manage public links, artwork, summaries, setup steps and FAQs. The same links are displayed in the project case study and Help Centre. Use only trusted content in the array.

The Help Centre lets each visitor save additional HTTPS bookmarks per project in local browser storage. These links appear in that browser’s case study and can be removed in the Help Centre. They are never published to other visitors or sent to Formspree.

sweep.js handles pointer motion. sweep.css controls zoom, the brief red entrance and the project summary. Click, tap or use Enter to open the case study. Escape dismisses it.

## Publish

[Live portfolio](https://sharmarohit30.github.io/rohit-portfolio/) · [Source](https://github.com/sharmarohit30/rohit-portfolio)

GitHub Pages publishes the root of main. From a clone of this repository, run:

```sh
git add index.html style.css main.js sweep.css sweep.js assets README.md
git commit -m "Update portfolio"
git push origin main
```

## Maintenance and launch checks

Edit projects and notes in main.js. Project content is trusted static HTML, so keep it separate from visitor input. Artwork is in assets. Edit availability and contact details in index.html. Test the filter and sort controls, each drawer with Escape, reduced motion, phone layout and the email copy button over HTTPS. Confirm delivery with a test submission and check the Formspree inbox before sharing the site.

## Homepage photography

- Jaipur by [Sagar Soneji](https://www.pexels.com/photo/palace-of-winds-during-daytime-3581369/)
- Travel by [Akhter Jan](https://www.pexels.com/photo/person-with-orange-backpack-sitting-on-rock-near-lake-and-mountains-8816891/)
- Coding by [Mikhail Nilov](https://www.pexels.com/photo/a-person-doing-computer-programming-7988086/)
- Tech by [Tima Miroshnichenko](https://www.pexels.com/photo/close-up-shot-of-a-chip-6755082/)
