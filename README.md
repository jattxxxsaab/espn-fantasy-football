# ESPN Fantasy Football Dashboard

A modern web application to showcase your ESPN Fantasy Football league standings with live data from the ESPN API.

## Features

- **Live ESPN Data**: Fetches real-time league standings directly from ESPN's API
- **League Standings**: View complete standings with wins, losses, points for/against, and more
- **Team Information**: Displays team names, owners, logos, and current streaks
- **Responsive Design**: Works beautifully on desktop, tablet, and mobile devices
- **Easy Configuration**: Simple form to enter your league details
- **Public & Private Leagues**: Supports both public and private ESPN fantasy leagues

## How to Use

### 1. Open the Application

Simply open `index.html` in your web browser. You can do this by:
- Double-clicking the `index.html` file
- Right-clicking and selecting "Open with" → Your browser
- Dragging the file into your browser window

### 2. Find Your League ID

1. Go to your ESPN Fantasy Football league
2. Look at the URL - it will look like: `https://fantasy.espn.com/football/league?leagueId=123456`
3. Copy the number after `leagueId=` (e.g., `123456`)

### 3. Enter Your League Information

Fill out the form with:
- **League ID**: The ID you found in step 2
- **Season Year**: The year of the season (e.g., 2024)
- **SWID & ESPN_S2** (optional): Only needed for private leagues (see below)

### 4. For Private Leagues Only

If your league is private, you'll need to provide authentication cookies:

1. Open ESPN Fantasy Football in your browser while logged in
2. Press `F12` to open Developer Tools
3. Go to the **Application** tab (Chrome) or **Storage** tab (Firefox)
4. Navigate to **Cookies** → `espn.com`
5. Find and copy the values for:
   - `SWID` (will look like `{XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX}`)
   - `espn_s2` (a long string of characters)
6. Paste these values into the form

### 5. Load Your Data

Click the "Load League Data" button and your standings will appear!

## What's Displayed

The standings table shows:
- **Rank**: Current standing in the league (1st, 2nd, 3rd, etc.)
- **Team**: Team name, logo, and owner name
- **W-L-T**: Win-Loss-Tie record
- **Win %**: Winning percentage
- **PF**: Points For (total points scored)
- **PA**: Points Against (total points allowed)
- **Diff**: Point differential (PF - PA)
- **Streak**: Current winning or losing streak

## Files

- `index.html` - Main HTML structure
- `styles.css` - All styling and responsive design
- `app.js` - JavaScript for ESPN API integration and UI logic
- `README.md` - This file

## Technical Details

### ESPN API

This app uses the ESPN Fantasy Football API v3:
- Endpoint: `https://lm-api-reads.fantasy.espn.com/apis/v3/games/ffl/seasons/{year}/segments/0/leagues/{leagueId}`
- Views: `mTeam`, `mStandings`

### Browser Compatibility

Works with all modern browsers:
- Chrome/Edge (recommended)
- Firefox
- Safari
- Opera

### CORS and Private Leagues

**Important Note**: Due to browser CORS (Cross-Origin Resource Sharing) restrictions, fetching private league data with cookies may not work directly from a local HTML file in some browsers.

**Solutions**:
1. **Use a local web server** (recommended):
   ```bash
   # Using Python 3
   python3 -m http.server 8000

   # Using Node.js (if you have http-server installed)
   npx http-server
   ```
   Then visit `http://localhost:8000`

2. **Use a browser extension** to disable CORS for testing (Chrome: "CORS Unblock")

3. **Deploy to a web hosting service** like:
   - GitHub Pages
   - Netlify
   - Vercel
   - Cloudflare Pages

### Privacy & Security

- Your league data is fetched directly from ESPN's servers
- No data is stored or sent to any third-party servers
- Authentication cookies (SWID, espn_s2) are only used for the API request
- All processing happens in your browser

## Deployment

### GitHub Pages

1. Create a new repository on GitHub
2. Upload these files
3. Go to Settings → Pages
4. Select your main branch as the source
5. Your site will be live at `https://yourusername.github.io/repository-name`

### Netlify/Vercel

1. Drag and drop the folder onto Netlify or Vercel
2. Your site will be deployed instantly with a custom URL

## Future Enhancements

Potential features to add:
- Weekly matchup views
- Individual team statistics
- Player performance charts
- Historical season data
- Playoff bracket visualization
- Mobile app version

## Troubleshooting

**"League not found" error**
- Double-check your League ID
- Verify the Season Year is correct

**"Unauthorized" error**
- Make sure you're using the correct SWID and espn_s2 cookies
- Ensure cookies are copied completely (no extra spaces)
- Try refreshing your ESPN session and getting new cookies

**Data not loading**
- Check your internet connection
- Open browser console (F12) to see detailed error messages
- Try using a local web server instead of opening the HTML file directly

## License

This project is for personal use only. Not affiliated with ESPN.

## Credits

Created for showcasing ESPN Fantasy Football data using the ESPN Fantasy Football API.
