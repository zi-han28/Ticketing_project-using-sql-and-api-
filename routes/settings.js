// settings.js
const express = require("express");
const router = express.Router();

 // Site Settings Page
 // Endpoint: GET /settings
 // Purpose: Fetches the site name and description from the database and renders the site settings page to the most updated version.
 // Inputs: None
 // Outputs: Renders the site-settings.ejs page with:
 //   `siteName` (string): Current name of the site.
 //   `description` (string): Current description of the site.
router.get("/", (req, res, next) => {
    const settingsQuery = "SELECT name, description FROM settings LIMIT 1";

    global.db.get(settingsQuery, (err, row) => {
        if (err) {
            next(err);
        } else {
            res.render("site-settings", {
                siteName: row?.name || "Default Site Name", //to give the site a deault name
                description: row?.description || "Default Site Description", // to give the site a default description
            });
        }
    });
});

 // Update Site Settings
 // Endpoint: POST /settings/update
 // Purpose: Updates the site name and description in the database based on form input.
 // Inputs:
 //  `siteName` (string): New name for the site
 //  `description` (string): New description for the site 
 // Outputs: Redirects to the organiser home page 
router.post("/update", (req, res, next) => {
    const { siteName, description } = req.body;
    // validate inputs
    if (!siteName || !description) {
        return res.status(400).send("All fields are required.");
    }

    const updateQuery = "UPDATE settings SET name = ?, description = ? WHERE id = 1";

    global.db.run(updateQuery, [siteName, description], (err) => {
        if (err) {
            return next(err); // pass error to golbal error handler
        }

        res.redirect("/organiser/home"); // Redirect back to organiser home page
    });
});
module.exports = router;