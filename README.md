# Rohit Sharma • Portfolio

Open index.html directly, or run `python3 -m http.server 8080` in this folder and visit http://localhost:8080. No compilation is needed. Google Fonts, GSAP and Lenis load over the internet. The site uses native scrolling and system fonts when those resources are unavailable.

## Contact

The contact form posts to https://formspree.io/f/xrpklkop. The browser validates the fields and shows delivery status. Without JavaScript the form submits directly to Formspree. Check the destination inbox and Formspree submissions after deployment.

## Reuse the hover preview

Load sweep.css after your own base styles and load sweep.js before your initialization script. Use the structure below. Repeat the button inside #rows for each project, changing data-image, the object image and the label. The buttons in this portfolio open case studies. For navigation replace each button with an anchor containing an href.

```html
<div class="sweep">
  <div class="sweep-card" aria-hidden="true"><img alt=""></div>
  <div id="rows">
    <button class="row" type="button" data-image="assets/camera.svg">
      <img class="object" src="assets/camera.svg" alt="">
      <span class="name">Vision Studio</span>
    </button>
  </div>
</div>
<script src="sweep.js"></script>
<script>
  const resetSweep = installSweep(document.querySelector('.sweep'));
</script>
```

The preview stays behind the lettering. Keep the card and text in the same stacking context. The difference blend on white creates a cyan complement over red. Call resetSweep() before replacing links. Touch and reduced-motion users see still illustrations.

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
