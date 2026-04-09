// attendee.js
const express = require("express");
const router = express.Router();

 // Attendee Home Page
 // Endpoint: GET /attendee
 // Purpose: Displays the attendee home page with event details
 // Inputs: None
 // Outputs:
 //   Renders the attendee-home.ejs page with:
 //       `siteName` (string): name of the site fetched from `settings` table.
 //       `description` (string): description of the site fetched from the `settings` table.
 //       `publishedEvents` (array): list of published events, ordered by date.
router.get("/", (req, res, next) => {
    // Query to get site name and description
    const siteSettingsQuery = "SELECT name, description FROM settings LIMIT 1";

    // Query to fetch published events
    const publishedEventsQuery = `
        SELECT id, title, date 
        FROM events 
        WHERE state = 'published' 
        ORDER BY date ASC
    `;

    // Fetch site settings and published events
    global.db.get(siteSettingsQuery, (err, siteSettings) => {
        if (err) {
            return next(err); //pass error to global error handler
        }

        global.db.all(publishedEventsQuery, (err, publishedEvents) => {
            if (err) {
                return next(err);//pass error to global error handler
            }

            // Render the Attendee Home Page
            res.render("attendee-home", {
                siteName: siteSettings?.name || "Default Site Name",
                description: siteSettings?.description || "Default Site Description",
                publishedEvents: publishedEvents || []
            });
        });
    });
});

module.exports = router;
