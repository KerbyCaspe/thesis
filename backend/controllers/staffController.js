const db = require("../config/db");

exports.getAllStaff = (req, res) => {
    const query = `
        SELECT id, name, role, position, contact_number, email, is_active
        FROM staff
        WHERE is_active = 1
        ORDER BY role, name
    `;

    db.query(query, (err, results) => {
        if (err) {
            console.error("Get staff error:", err);
            return res.status(500).json({
                message: "Failed to fetch staff",
                error: err.message,
            });
        }

        return res.status(200).json(results || []);
    });
};

exports.getStaffByRole = (req, res) => {
    const { role } = req.params;

    if (!role) {
        return res.status(400).json({
            message: "Role is required",
        });
    }

    const query = `
        SELECT id, name, role, position, contact_number, email, is_active
        FROM staff
        WHERE is_active = 1 AND role = ?
        ORDER BY name
    `;

    db.query(query, [role], (err, results) => {
        if (err) {
            console.error("Get staff by role error:", err);
            return res.status(500).json({
                message: "Failed to fetch staff by role",
                error: err.message,
            });
        }

        return res.status(200).json(results || []);
    });
};
