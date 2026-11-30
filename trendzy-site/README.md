# Trendzy - Online Fashion Styling Website

Web Technology Lab (30261107) project, B.Tech. CSBS, I Year, I Sem.
Student: Abhinav Singh Bhadouriya (BTCB26O1004)

Fashion collections, styling categories, outfit suggestions and image galleries.

## Pages
| File | Purpose |
|---|---|
| `index.html` | Home: featured looks, categories, look of the day |
| `collections.html` | Four seasonal collections, colour swatches, sortable table |
| `gallery.html` | XML-driven gallery with filter, search, sort, saved looks, popup |
| `stylist.html` | Outfit finder and style quiz |
| `contact.html` | Booking form with validation |

## Folders
- `css/style.css` external stylesheet (Flexbox, Grid, variables, media queries)
- `js/` JavaScript (shared `main.js`, `xmlloader.js`, `art.js`, plus one file per page)
- `data/looks.xml` XML catalogue of 14 looks
- `screenshots/` output of every page

## Run
Open `index.html` in a browser. For the XML file to load directly, serve the folder:
`python3 -m http.server 8000` and visit http://localhost:8000
(Opened from disk, the pages use the embedded copy in `js/looks-data.js`.)

## Check the XML
`xmllint --noout data/looks.xml`
