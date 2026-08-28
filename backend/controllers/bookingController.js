const db = require("../config/db");
const { sendBookingApprovedEmail } = require("../utils/emailSender");
const { recordAuditLog } = require("../utils/auditLogger");
const { generateUniqueCode } = require("../utils/bookingLifecycle");

function normalizeValue(value) {
    return String(value || "").trim().toLowerCase();
}

function isAdminUser(req) {
    return normalizeValue(req.user?.role) === "admin";
}

function getUserEmail(req) {
    return normalizeValue(req.user?.email);
}

const MAX_BOOKINGS_PER_DAY = 5;

async function assertBookingSlotAvailable({ date, startTime, endTime, excludeId = null }) {
    let sql = `
        SELECT id, event_time, event_end_time
        FROM bookings
        WHERE DATE(event_date) = DATE(?)
          AND LOWER(COALESCE(booking_status, '')) NOT IN
              ('cancelled', 'canceled', 'rejected')
    `;
    const values = [date];

    if (excludeId) {
        sql += ` AND id <> ?`;
        values.push(excludeId);
    }

    const [rows] = await db.promise().query(sql, values);

    if (rows.length >= MAX_BOOKINGS_PER_DAY) {
        const error = new Error("This event date is fully booked.");
        error.statusCode = 409;
        throw error;
    }

    const overlaps = rows.some((booking) => {
        if (!startTime || !booking.event_time) return false;
        if (startTime === booking.event_time) return true;
        if (!endTime || !booking.event_end_time) return false;
        return startTime < booking.event_end_time && endTime > booking.event_time;
    });

    if (overlaps) {
        const error = new Error("Another active booking overlaps this event time.");
        error.statusCode = 409;
        throw error;
    }
}

function createBookingApprovedNotification(booking) {
    return new Promise((resolve, reject) => {
        const message = `Your booking for ${booking.event_type || "your event"
            } on ${booking.event_date || "your selected date"
            } has been approved.`;

        const query = `
            INSERT INTO notifications
            (
                user_email,
                message,
                type,
                is_read,
                created_at
            )
            VALUES (?, ?, ?, FALSE, NOW())
        `;

        const values = [booking.client_email, message, "booking_approved"];

        db.query(query, values, (err, result) => {
            if (err) return reject(err);
            resolve(result);
        });
    });
}

exports.checkAvailability = (req, res) => {
    const { date } = req.query;

    if (!date) {
        return res.status(400).json({
            available: false,
            message: "Event date is required.",
        });
    }

    const query = `
        SELECT COUNT(*) AS bookingCount
        FROM bookings
        WHERE DATE(event_date) = DATE(?)
          AND booking_status NOT IN ('cancelled', 'canceled', 'rejected')
    `;

    db.query(query, [date], (err, results) => {
        if (err) {
            console.error("Check availability error:", err);
            return res.status(500).json({
                available: false,
                message: "Failed to check availability.",
                error: err.message,
            });
        }

        const bookingCount = Number(results?.[0]?.bookingCount || 0);
        const available = bookingCount < MAX_BOOKINGS_PER_DAY;

        return res.status(200).json({
            available,
            date,
            bookingsCount: bookingCount,
            maxBookings: MAX_BOOKINGS_PER_DAY,
            remainingSlots: MAX_BOOKINGS_PER_DAY - bookingCount,
            message: available
                ? `This date is available (${MAX_BOOKINGS_PER_DAY - bookingCount} slots remaining).`
                : "This date is already fully booked.",
        });
    });
};

exports.getBookings = (req, res) => {
    const admin = isAdminUser(req);
    const userEmail = getUserEmail(req);

    let query = `SELECT * FROM bookings`;
    const values = [];

    if (!admin) {
        if (!userEmail) {
            return res.status(401).json({ message: "Unauthorized user" });
        }

        query += ` WHERE LOWER(COALESCE(client_email, '')) = ?`;
        values.push(userEmail);
    }

    query += ` ORDER BY id DESC`;

    db.query(query, values, (err, results) => {
        if (err) {
            console.error("Get bookings error:", err);
            return res.status(500).json({
                message: "Failed to fetch bookings",
                error: err.message,
            });
        }

        return res.status(200).json(results || []);
    });
};

exports.getBookingById = (req, res) => {
    const { id } = req.params;
    const admin = isAdminUser(req);
    const userEmail = getUserEmail(req);

    let query = `SELECT * FROM bookings WHERE id = ?`;
    const values = [id];

    if (!admin) {
        query += ` AND LOWER(COALESCE(client_email, '')) = ?`;
        values.push(userEmail);
    }

    query += ` LIMIT 1`;

    db.query(query, values, (err, results) => {
        if (err) {
            console.error("Get booking by id error:", err);
            return res.status(500).json({
                message: "Failed to fetch booking",
                error: err.message,
            });
        }

        if (!results || results.length === 0) {
            return res.status(404).json({ message: "Booking not found" });
        }

        return res.status(200).json(results[0]);
    });
};

exports.createBooking = async (req, res) => {
    const admin = isAdminUser(req);
    const userEmail = getUserEmail(req);

    const {
        client_name,
        client_email,
        contact_number,
        event_type,
        package_name,
        event_date,
        event_time,
        event_end_time,
        venue,
        guests,
        total_price,
        payment_status,
        booking_status,
        notes,
    } = req.body;

    const normalizedClientEmail = normalizeValue(client_email || userEmail);

    if (!client_name || !normalizedClientEmail || !event_date || !venue) {
        return res.status(400).json({
            message: "client_name, client_email, event_date, and venue are required",
        });
    }

    if (!admin && normalizedClientEmail !== userEmail) {
        return res.status(403).json({
            message: "You can only create bookings for your own account",
        });
    }

    try {
        await assertBookingSlotAvailable({
            date: event_date,
            startTime: event_time || null,
            endTime: event_end_time || null,
        });
    } catch (error) {
        return res.status(error.statusCode || 500).json({ message: error.message });
    }

    let connection;

    try {
        connection = await db.promise().getConnection();
        const bookingCode = await generateUniqueCode(connection, {
            table: "bookings",
            column: "booking_code",
            prefix: "BK",
            digits: 10,
        });
        const query = `
        INSERT INTO bookings
        (
            booking_code,
            client_name,
            client_email,
            contact_number,
            event_type,
            package_name,
            event_date,
            event_time,
            event_end_time,
            venue,
            guests,
            total_price,
            payment_status,
            booking_status,
            notes,
            approved_at,
            completed_at
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

        const normalizedBookingStatus = normalizeValue(booking_status || "pending");
        if (
            normalizedBookingStatus === "completed" &&
            normalizeValue(payment_status) !== "paid"
        ) {
            return res.status(409).json({
                message: "A booking must be fully paid before it can be completed.",
            });
        }
        const approvedAt = ["approved", "confirmed", "paid", "upcoming", "ongoing", "completed"].includes(normalizedBookingStatus)
            ? new Date()
            : null;
        const values = [
        bookingCode,
        client_name,
        normalizedClientEmail,
        contact_number || null,
        event_type || null,
        package_name || null,
        event_date,
        event_time || null,
        event_end_time || null,
        venue,
        Number(guests || 0),
        Number(total_price || 0),
        payment_status || "pending",
        booking_status || "pending",
        notes || null,
        approvedAt,
        normalizedBookingStatus === "completed" ? new Date() : null,
    ];

        const [result] = await connection.query(query, values);

        await recordAuditLog({
            connection,
            req,
            action: "booking.created",
            entityType: "booking",
            entityId: result.insertId,
            after: {
                clientEmail: normalizedClientEmail,
                eventDate: event_date,
                eventTime: event_time || null,
                status: booking_status || "pending",
            },
        });

        return res.status(201).json({
            message: "Booking created successfully",
            id: result.insertId,
            bookingCode,
        });
    } catch (error) {
        console.error("Create booking error:", error);
        return res.status(500).json({
            message: "Failed to create booking",
            error: error.message,
        });
    } finally {
        connection?.release();
    }
};

exports.updateBooking = (req, res) => {
    const { id } = req.params;
    const admin = isAdminUser(req);
    const userEmail = getUserEmail(req);

    const {
        client_name,
        client_email,
        contact_number,
        event_type,
        package_name,
        event_date,
        event_time,
        event_end_time,
        venue,
        guests,
        total_price,
        payment_status,
        booking_status,
        notes,
    } = req.body;

    let getQuery = `SELECT * FROM bookings WHERE id = ?`;
    const getValues = [id];

    if (!admin) {
        getQuery += ` AND LOWER(COALESCE(client_email, '')) = ?`;
        getValues.push(userEmail);
    }

    db.query(getQuery, getValues, async (getErr, oldRows) => {
        if (getErr) {
            console.error("Get old booking error:", getErr);
            return res.status(500).json({
                message: "Failed to check booking",
                error: getErr.message,
            });
        }

        if (!oldRows || oldRows.length === 0) {
            return res.status(404).json({ message: "Booking not found" });
        }

        const oldBooking = oldRows[0];

        const nextClientName = client_name ?? oldBooking.client_name;
        const nextClientEmail = normalizeValue(
            client_email || oldBooking.client_email || userEmail
        );
        const nextContactNumber = contact_number ?? oldBooking.contact_number;
        const nextEventType = event_type ?? oldBooking.event_type;
        const nextPackageName = package_name ?? oldBooking.package_name;
        const nextEventDate = event_date ?? oldBooking.event_date;
        const nextEventTime = event_time ?? oldBooking.event_time;
        const nextEventEndTime = event_end_time ?? oldBooking.event_end_time;
        const nextVenue = venue ?? oldBooking.venue;
        const nextGuests = guests ?? oldBooking.guests;
        const nextTotalPrice = admin
            ? total_price ?? oldBooking.total_price
            : oldBooking.total_price;
        const nextPaymentStatus = admin
            ? payment_status ?? oldBooking.payment_status ?? "pending"
            : oldBooking.payment_status;
        const requestedClientStatus = normalizeValue(booking_status);
        const nextBookingStatus = admin
            ? booking_status ?? oldBooking.booking_status ?? "pending"
            : ["cancelled", "canceled"].includes(requestedClientStatus)
                ? "Cancelled"
                : oldBooking.booking_status;
        const nextNotes = notes ?? oldBooking.notes;

        if (!admin && nextClientEmail !== userEmail) {
            return res.status(403).json({
                message: "You can only update your own booking",
            });
        }

        const oldStatus = normalizeValue(oldBooking.booking_status);
        const newStatus = normalizeValue(nextBookingStatus);

        if (newStatus === "completed" && normalizeValue(nextPaymentStatus) !== "paid") {
            return res.status(409).json({
                message: "A booking must be fully paid before it can be completed.",
            });
        }

        if (!["cancelled", "canceled", "rejected"].includes(newStatus)) {
            try {
                await assertBookingSlotAvailable({
                    date: nextEventDate,
                    startTime: nextEventTime || null,
                    endTime: nextEventEndTime || null,
                    excludeId: id,
                });
            } catch (error) {
                return res
                    .status(error.statusCode || 500)
                    .json({ message: error.message });
            }
        }

        let query = `
            UPDATE bookings
            SET
                client_name = ?,
                client_email = ?,
                contact_number = ?,
                event_type = ?,
                package_name = ?,
                event_date = ?,
                event_time = ?,
                event_end_time = ?,
                venue = ?,
                guests = ?,
                total_price = ?,
                payment_status = ?,
                booking_status = ?,
                notes = ?,
                approved_at = CASE
                    WHEN LOWER(?) IN ('approved','confirmed','paid','upcoming','ongoing','completed')
                    THEN COALESCE(approved_at, NOW()) ELSE approved_at END,
                payment_completed_at = CASE
                    WHEN LOWER(?) = 'paid' THEN COALESCE(payment_completed_at, NOW())
                    ELSE NULL END,
                completed_at = CASE
                    WHEN LOWER(?) = 'completed' THEN COALESCE(completed_at, NOW())
                    ELSE completed_at END
            WHERE id = ?
        `;

        const values = [
            nextClientName,
            nextClientEmail,
            nextContactNumber || null,
            nextEventType || null,
            nextPackageName || null,
            nextEventDate,
            nextEventTime || null,
            nextEventEndTime || null,
            nextVenue,
            Number(nextGuests || 0),
            Number(nextTotalPrice || 0),
            nextPaymentStatus || "pending",
            nextBookingStatus || "pending",
            nextNotes || null,
            nextBookingStatus || "pending",
            nextPaymentStatus || "pending",
            nextBookingStatus || "pending",
            id,
        ];

        if (!admin) {
            query += ` AND LOWER(COALESCE(client_email, '')) = ?`;
            values.push(userEmail);
        }

        db.query(query, values, async (err, result) => {
            if (err) {
                console.error("Update booking error:", err);
                return res.status(500).json({
                    message: "Failed to update booking",
                    error: err.message,
                });
            }

            if (!result || result.affectedRows === 0) {
                return res.status(404).json({ message: "Booking not found" });
            }

            await recordAuditLog({
                req,
                action: "booking.updated",
                entityType: "booking",
                entityId: id,
                before: {
                    eventDate: oldBooking.event_date,
                    eventTime: oldBooking.event_time,
                    status: oldBooking.booking_status,
                    paymentStatus: oldBooking.payment_status,
                    totalPrice: oldBooking.total_price,
                },
                after: {
                    eventDate: nextEventDate,
                    eventTime: nextEventTime,
                    status: nextBookingStatus,
                    paymentStatus: nextPaymentStatus,
                    totalPrice: nextTotalPrice,
                },
            });

            const shouldNotify =
                admin && oldStatus !== "approved" && newStatus === "approved";

            if (shouldNotify) {
                const approvedBooking = {
                    id,
                    client_name: nextClientName,
                    client_email: nextClientEmail,
                    contact_number: nextContactNumber,
                    event_type: nextEventType,
                    package_name: nextPackageName,
                    event_date: nextEventDate,
                    event_time: nextEventTime,
                    venue: nextVenue,
                    guests: nextGuests,
                    total_price: nextTotalPrice,
                };

                try {
                    await createBookingApprovedNotification(approvedBooking);
                } catch (notifErr) {
                    console.error(
                        "Booking approved notification error:",
                        notifErr
                    );
                }

                try {
                    await sendBookingApprovedEmail(approvedBooking);
                } catch (emailErr) {
                    console.error("Booking approved email error:", emailErr);
                }
            }

            return res.status(200).json({
                message: shouldNotify
                    ? "Booking updated successfully, notification created, and approval email sent"
                    : "Booking updated successfully",
            });
        });
    });
};

exports.deleteBooking = (req, res) => {
    const { id } = req.params;
    const admin = isAdminUser(req);
    const userEmail = getUserEmail(req);

    if (!id) {
        return res.status(400).json({
            message: "Booking ID is required",
        });
    }

    let checkQuery = `
        SELECT * FROM bookings
        WHERE id = ?
    `;

    const checkValues = [id];

    if (!admin) {
        if (!userEmail) {
            return res.status(401).json({
                message: "Unauthorized user",
            });
        }

        checkQuery += `
            AND LOWER(COALESCE(client_email, '')) = ?
        `;
        checkValues.push(userEmail);
    }

    db.query(checkQuery, checkValues, (checkErr, rows) => {
        if (checkErr) {
            console.error("Check booking before delete error:", checkErr);
            return res.status(500).json({
                message: "Failed to check booking",
                error: checkErr.message,
            });
        }

        if (!rows || rows.length === 0) {
            return res.status(404).json({
                message: "Booking not found or you are not allowed to delete it",
            });
        }

        let deleteQuery = `
            DELETE FROM bookings
            WHERE id = ?
        `;

        const deleteValues = [id];

        if (!admin) {
            deleteQuery += `
                AND LOWER(COALESCE(client_email, '')) = ?
            `;
            deleteValues.push(userEmail);
        }

        db.query(deleteQuery, deleteValues, (deleteErr, result) => {
            if (deleteErr) {
                console.error("Delete booking error:", deleteErr);
                return res.status(500).json({
                    message: "Failed to delete booking",
                    error: deleteErr.message,
                });
            }

            if (!result || result.affectedRows === 0) {
                return res.status(404).json({
                    message: "Booking not found",
                });
            }

            return res.status(200).json({
                message: "Booking deleted successfully",
                deletedId: Number(id),
            });
        });
    });
};
