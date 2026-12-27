OFFERS ONLINE – PVC CARD SELECTION PAGE

Files:
- choose-card.html
- choose-card.css
- choose-card.js

INSTALLATION
1. Upload all three files into the root folder of your existing GitHub Pages repository.
2. Confirm that pvc-maker.html is also in the root folder.
3. Open choose-card.html in a browser to test.
4. To link from the home page, set the PVC Card service button URL to:
   choose-card.html
5. The Continue to Upload button opens:
   pvc-maker.html?card=CARD_ID&name=CARD_NAME

IMPORTANT
- This page is a card chooser and sample preview, not a government card generator.
- No prices are hard-coded.
- The preview is illustrative; use the customer's own lawful source document/design in the existing print studio.
- If your existing PVC Print Studio file has a different filename or is inside a folder, update the destination in choose-card.js.
- The selected card name is passed in the URL. To display it automatically in the upload page, the PVC maker can read URLSearchParams "name".
