// editEvent.js
const express = require("express");
const router = express.Router();


 // Edit Event Page
 // Endpoint: GET /organiser/editEvent/:id?
 // Purpose: Renders the edit event page, to edit an existing event or create a new one
 // Inputs:
 //  - `id` (integer): The ID of the event to edit 
 // Outputs:
 //  If `id` is provided: Fetches the event details from the database 
 //  If `id` is not provided: Renders the page with empty fields
router.get("/:id?", (req, res, next) => {
    const eventId = req.params.id;

    if (eventId) {
        // Fetch existing event data
        const query = "SELECT * FROM events WHERE id = ?";
        global.db.get(query, [eventId], (err, row) => {
            if (err) {
                next(err);// pass error to global error handler
            } else {
                res.render("editEvent", { event: row || {} });
            }
        });
    } else {
        // Render with empty data for a new event
        res.render("editEvent", { event: {} });
    }
});

/////
 // @desc Handle Form Submission for Creating or Updating Event
 // Endpoint: POST /organiser/editEvent/:id?
 // Purpose: Handles form submissions for creating a new event or updating an existing one
 // Inputs:
 //  `id` (integer): The ID of the event to update (optional)
 //  Form inputs:
 //     `title` (string): Title of the event
 //     `description` (string): Description of the event
 //     `full_price_tickets` (integer): Number of full-price tickets available
 //     `full_price_ticket_price` (decimal): Price of a full-price ticket
 //     `concession_tickets` (integer): Number of concession tickets available
 //     `concession_ticket_price` (decimal): Price of a concession ticket
 //     `date` (string): Event date
 //     `state` (string): Event state 
 // Outputs:
 //  - Redirects to the organiser home page after successfully creating or updating the event
 ///
router.post("/:id?", (req, res, next) => {
    const eventId = req.params.id;
    const { title, description, full_price_tickets, full_price_ticket_price, concession_tickets, concession_ticket_price, date, state } = req.body;

    const now = new Date().toISOString();

    if (eventId) {
        // Update existing event
        const updateQuery = `
            UPDATE events
            SET title = ?, description = ?, full_price_tickets = ?, full_price_ticket_price = ?, 
                concession_tickets = ?, concession_ticket_price = ?, date = ?, state = ?, last_modified = ?
            WHERE id = ?
        `;
        global.db.run(updateQuery, [title, description, full_price_tickets, full_price_ticket_price, concession_tickets, concession_ticket_price, date, state, now, eventId], (err) => {
            if (err) {
                next(err);  //pass error to global error handler
            } else {
                res.redirect("/organiser/home");// redirect to home page after updating
            }
        });
    } else {
        // Create a new event
        const insertQuery = `
            INSERT INTO events (title, description, full_price_tickets, full_price_ticket_price, 
                                concession_tickets, concession_ticket_price, date, state, created_at, last_modified)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;
        global.db.run(insertQuery, [
            title, 
            description, 
            full_price_tickets, 
            full_price_ticket_price, 
            concession_tickets, 
            concession_ticket_price, 
            date, 
            state || 'draft', // default to draft 
            now, 
            now], (err) => {
            if (err) {
                next(err); //pass error to global error handler
            } else {
                res.redirect("/organiser/home");// redirect to organiser home after editing
            }
        });
    }
});

module.exports = router;
