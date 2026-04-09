// editattendee.js
const express = require("express");
const router = express.Router();

 // Event Details for Attendees
 // Endpoint: GET /attendee/event/:id
 // Purpose: Fetches and displays details of event for attendees to view and book tickets.
 // Inputs:
 //     `id` (integer): The ID of the event (from URL parameters).
 // Outputs:
 //    `event`: The event's details including title, description, date, ticket counts, and prices.

router.get("/:id", (req, res, next) => {
    const eventId = req.params.id;
    // Query to fetch event details by ID
    const eventQuery = `
        SELECT id, title, description, date, full_price_tickets, full_price_ticket_price, 
               concession_tickets, concession_ticket_price
        FROM events
        WHERE id = ?
    `;
    global.db.get(eventQuery, [eventId], (err, event) => {
        if (err) {
            return next(err); // Pass error to global error handler
        }
        if (!event) {
            return res.status(404).send("Event not found.");
        }
        // Render the event details
        res.render("attendee-edit", { event });
    });
});

 // Handle Ticket Booking
 // Endpoint: POST /attendee/event/book/:id
 // Purpose: Processes a booking for event, updates ticket availability, and stores the booking information
 // Inputs:
 // `id` (integer): The ID of the event to book tickets (from URL parameters)
 // Form inputs:
 //     `attendeeName`(string): Name of the attendee
 //     `fullPriceTickets`(integer): Number of full-price tickets
 //     `concessionTickets` (integer): Number of concession tickets
 // Outputs:
 // Updates the `events` table
 // Inserts a booking record into the `bookings` table
 // Renders the confirmed-booking.ejs page with:
 //     `attendeeName`: attendee's name
 //     `eventId`: id of the booked event
router.post("/book/:id", (req, res, next) => {
    const eventId = req.params.id;
    const { attendeeName, fullPriceTickets, concessionTickets } = req.body;
    // Ensure ticket numbers are integers
    const fullPriceRequested = parseInt(fullPriceTickets, 10) || 0;
    const concessionRequested = parseInt(concessionTickets, 10) || 0;
    const now = new Date().toISOString();
    // Fetch the event to validate ticket availability
    const fetchEventQuery = `
        SELECT full_price_tickets, concession_tickets 
        FROM events 
        WHERE id = ?
    `;
    global.db.get(fetchEventQuery, [eventId], (err, event) => {
        if (err) {
            return next(err); // Pass error to error handler
        }
        if (!event) {
            return res.status(404).send("Event not found.");
        }
        // Check ticket availability
        if (fullPriceRequested > event.full_price_tickets || concessionRequested > event.concession_tickets) {
            return res.status(400).send("Not enough tickets available."); // when there is not enough tickets
        }
        // Update ticket counts
        const updateTicketsQuery = `
            UPDATE events
            SET full_price_tickets = full_price_tickets - ?, 
                concession_tickets = concession_tickets - ?
            WHERE id = ?`;
        global.db.run(updateTicketsQuery, [fullPriceRequested, concessionRequested, eventId], (err) => {
            if (err) {
                return next(err); // Pass error to error handler
            }
            // update booking database
            const insertBookingQuery = `
                INSERT INTO bookings (event_id, attendee_name, full_price_tickets, concession_tickets, booked_at)
                VALUES (?, ?, ?, ?, ?)`;

                global.db.run(insertBookingQuery, [eventId, attendeeName, fullPriceRequested, concessionRequested, now], (err) => {
                    if (err) {
                        return next(err);
                    }              
            // Render confirm booking page
            res.render("confirmed-booking", {
                attendeeName: attendeeName,
                eventId: eventId
            });
        });
        });
    });
});
module.exports = router;
