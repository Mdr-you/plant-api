const express = require("express");
const mysql = require("mysql2");

const app = express();
app.use(express.json());

// Connexion à MySQL
const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "",
    database: "plant_db"
});

db.connect((err) => {
    if (err) {
        console.log("Erreur de connexion :", err);
        return;
    }
    console.log("Connecté à MySQL !");
});
// DELETE /plants/:id : supprimer une plante
app.delete("/plants/:id", (req, res) => {
    const id = req.params.id;

    db.query("DELETE FROM plants WHERE id = ?", [id], (err, result) => {
        if (err) {
            return res.status(500).json(err);
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Plante non trouvée"
            });
        }

        res.json({
            message: "Plante supprimée avec succès"
        });
    });
});

// GET /plants : récupérer toutes les plantes avec leur catégorie
app.get("/plants", (req, res) => {
    const sql = `
        SELECT
            plants.*,
            categories.label AS category
        FROM plants
        LEFT JOIN categories
        ON plants.category_id = categories.id
    `;

    db.query(sql, (err, results) => {
        if (err) {
            return res.status(500).json(err);
        }

        res.json(results);
    });
});

// GET /categories/:id/plants : récupérer les plantes d'une catégorie
app.get("/categories/:id/plants", (req, res) => {
    const id = req.params.id;

    // Vérifier si la catégorie existe
    db.query("SELECT * FROM categories WHERE id = ?", [id], (err, categories) => {
        if (err) {
            return res.status(500).json(err);
        }

        if (categories.length === 0) {
            return res.status(404).json({
                message: "Catégorie non trouvée"
            });
        }

        // Récupérer les plantes de cette catégorie
        db.query("SELECT * FROM plants WHERE category_id = ?", [id], (err, plants) => {
            if (err) {
                return res.status(500).json(err);
            }

            res.json(plants);
        });
    });
});

// GET /plants/:id : récupérer une plante par son ID
app.get("/plants/:id", (req, res) => {
    const id = req.params.id;

    db.query("SELECT * FROM plants WHERE id = ?", [id], (err, results) => {
        if (err) {
            return res.status(500).json(err);
        }

        if (results.length === 0) {
            return res.status(404).json({ message: "Plante non trouvée" });
        }

        res.json(results[0]);
    });
});

// POST /plants : ajouter une nouvelle plante
app.post("/plants", (req, res) => {
    const {
        name,
        species,
        sunlight,
        watering,
        pet_friendly,
        height_cm,
        category_id
    } = req.body;

    const sql = `
        INSERT INTO plants
        (name, species, sunlight, watering, pet_friendly, height_cm, category_id)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    `;

    db.query(
        sql,
        [name, species, sunlight, watering, pet_friendly, height_cm, category_id],
        (err, result) => {
            if (err) {
                return res.status(500).json(err);
            }

            res.status(201).json({
                message: "Plante ajoutée avec succès",
                id: result.insertId
            });
        }
    );
});

// GET /categories : récupérer toutes les catégories
app.get("/categories", (req, res) => {
    db.query("SELECT * FROM categories", (err, results) => {
        if (err) {
            return res.status(500).json(err);
        }

        res.json(results);
    });
});


const PORT = 3000;

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});