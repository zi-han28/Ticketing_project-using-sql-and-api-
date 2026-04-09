// organiser.js
const express = require("express");
const router = express.Router();

 // Organiser Home Page
 // Endpoint: GET /organiser/home
 // Purpose: Displays the organiser's home page with a list of published or draft events
 // Inputs: None
 // Outputs: Renders the organiser-home.ejs with:
 //  `events`: All events from the database
 //  `publishedEvents`: Events with the state 'published'
 //  `draftEvents`: Events with the state 'draft'
 //  `eventManagerName`: Static string for the organiser's name
 //  `description`: Static string describing the organiser's page
router.get("/home", (req, res, next) => {
    const eventsQuery = "SELECT * FROM events";
    global.db.all(eventsQuery, (err, rows) => {
        if (err) {
            next(err);
        } else {
            const publishedEvents = rows.filter(event => event.state === 'published');
            const draftEvents = rows.filter(event => event.state === 'draft');
            res.render("organiser-home", {
                events: rows,
                publishedEvents,
                draftEvents,
                eventManagerName: "Xu Zihan",
                description: "This is my organiser page for event management",
            });
        }
    });
});

 // Create a New Draft Event
 // Endpoint: POST /organiser/create
 // Purpose: Inserts a new event with the 'draft' state into the database and redirects to the event edit page
 // Inputs:
 //  `title` (string): Title of the new event
 //  `date` (string): Date of the new event
 // Outputs: Redirects to the edit page for the newly created event data
router.post("/create", (req, res, next) => {
    const createQuery = "INSERT INTO events (title, date, state, created_at) VALUES (?, ?, 'draft', ?)";
    const { title, date } = req.body;

    global.db.run(createQuery, [title, date], function(err) {
        if (err) {
            next(err);
        } else {
            res.redirect(`/organiser/edit/${this.lastID}`);
        }
    });
});

 // Publish Event
 // Endpoint: POST /organiser/publish/:id
 // Purpose: Updates the state of a event to 'published' and sets the published timestamp
 // Inputs:
 //  `id` (integer): ID of the event (from URL parameters)
 // Outputs: Redirects back to the organiser home page
router.post("/publish/:id", (req, res, next) => {
    const publishQuery = "UPDATE events SET state = 'published', published_at = datetime('now') WHERE id = ?";
    global.db.run(publishQuery, [req.params.id], (err) => {
        if (err) {
            next(err);
        } else {
            res.redirect("/organiser/home");
        }
    });
});

 // Delete Event
 // Endpoint: POST /organiser/delete/:id
 // Purpose: Deletes a specific event from the database.
 // Inputs:
 //  `id` (integer): ID of the event to be deleted (from URL parameters).
 // Outputs: Redirects back to the organiser home page.
router.post("/delete/:id", (req, res, next) => {
    const deleteQuery = "DELETE FROM events WHERE id = ?";
    global.db.run(deleteQuery, [req.params.id], (err) => {
        if (err) {
            next(err);
        } else {
            res.redirect("/organiser/home");
        }
    });
});

// EXTENSION

 // View Bookings for an Event
 // Endpoint: GET /organiser/bookings/:id
 // Purpose: Displays all bookings for a specific event
 // Inputs:
 //  `id` (integer): ID of the event to view bookings(from URL parameters).
 // Outputs: Renders the 'view-bookings.ejs' template with:
 // `event`: Details of the selected event.
 // `bookings`: A list of bookings associated with the event.
router.get("/bookings/:id", (req, res, next) => {
    const eventId = req.params.id;
    // Query to fetch bookings for the event
    const bookingsQuery = `
        SELECT attendee_name, full_price_tickets, concession_tickets, booked_at
        FROM bookings 
        WHERE event_id = ?
    `;
    // Query to fetch event details
    const eventQuery = `
        SELECT title, date 
        FROM events 
        WHERE id = ?
    `;
    global.db.get(eventQuery, [eventId], (err, event) => {
        if (err) {
            return next(err);
        }
        if (!event) {
            return res.status(404).send("Event not found.");
        }
        global.db.all(bookingsQuery, [eventId], (err, bookings) => {
            if (err) {
                return next(err);
            }

            res.render("view-bookings", {
                event: event,
                bookings: bookings || []
            });
        });
    });
});
module.exports = router;
