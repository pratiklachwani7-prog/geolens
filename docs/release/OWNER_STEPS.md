# GeoLens: what only you can check

These checks need a real phone, a live search or your decision. Nothing else is waiting on them. Start the app with these commands:

```powershell
cd "C:\Users\FIRST\OneDrive\Desktop\Pratik\Vit\Codes\Web Development\Projects\Project 9 GeoLens\frontend"
```

```powershell
npm run build
```

```powershell
npx vite preview --host 0.0.0.0 --port 4173
```

Open `http://localhost:4173` on the computer. On a phone on the same Wi-Fi, open `http://<computer address>:4173`. Windows may ask to allow the connection; choose private networks only. Stop the server with Ctrl+C afterwards.

## 1. Live train search (RAIL-003, RAIL-004)

1. Open **Trains**, then **Between stations**.
2. Type `Chennai` in From and choose the station. Type `Delhi` in To and use **Show all stations near this city**.
3. Write down which of these appear: NDLS, DLI, NZM, ANVT, DEE.
4. Choose MAS or MS and one Delhi station, pick a date, then **Find trains**.
5. Write down whether the Rajdhani trains you expect are listed.

If one is missing, note the stations, the date and what you saw. Loko refuses automated access, so this cannot be tested for you.

## 2. Phone (UX-003)

On an Android phone or an iPhone, try **Try five Indian cities**, then:

- pinch and move the map with your fingers
- drag the panel up and down
- scroll the list without moving the map
- type in a search box with the keyboard open
- turn the phone sideways and back
- delete a group and check that its lines disappear

Note the phone, browser and anything that felt wrong.

## 3. Decisions

- **District borders (GL11-M12).** The available data is under ODbL, is larger than the current size limits and may not match Survey of India borders. Keep states only, or approve more work on it?
- **Real track lines (GL11-M10).** No source with a clear licence was found. Lines between stations stay straight and say so until you choose a source.
- **Acceptance and hosting.** The 19 reports in [OWNER_DEFECTS](../design/v211/OWNER_DEFECTS.md) close only when you agree. Merging to `main` and public hosting are also yours to approve.
