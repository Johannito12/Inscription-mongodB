require('dotenv').config()

const express = require('express')
const mongoose = require('mongoose')
const path = require('path')
const bcrypt = require('bcrypt')



const app = express()
const port = process.env.PORT || 3000
let connectionPromise

// Middleware
// Retirer express.static pour éviter le conflit avec la route GET /
app.use(express.urlencoded({ extended: true }))
app.use(express.static(path.join(__dirname, 'public'))) // styles, images, etc.

const userSchema = new mongoose.Schema({
    First_name: String,
    Last_name:  String,
    Email:      String,
    Password:   String
})

const User = mongoose.model('User', userSchema)

async function connectToDatabase() {
    if (mongoose.connection.readyState === 1) {
        return
    }

    if (!process.env.MONGO_URI) {
        throw new Error('La variable d’environnement MONGO_URI est manquante.')
    }

    if (!connectionPromise) {
        connectionPromise = mongoose.connect(process.env.MONGO_URI).catch((err) => {
            connectionPromise = undefined
            throw err
        })
    }

    await connectionPromise
}

mongoose.connection.on('disconnected', () => {
    connectionPromise = undefined
})

function logMongoConnectionError(err) {
    if (err.syscall === 'querySrv') {
        console.error("Le DNS refuse la requête SRV MongoDB. Vérifiez le résolveur DNS ou essayez un autre réseau.")
    }
    console.error("Impossible de se connecter à MongoDB.", err)
}

// Route GET sert le formulaire
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'Logine.html'))
})

// Route POST  reçoit les données du formulaire
app.post('/post', async (req, res) => {
    try {
        await connectToDatabase()
    } catch (err) {
        logMongoConnectionError(err)
        return res.status(503).send("Base de données temporairement indisponible.")
    }

    try {
        const { First_name, Last_name, Email, Password } = req.body

        const hashedPassword = await bcrypt.hash(Password, 10)

        const user = new User({ First_name, Last_name, Email, Password: hashedPassword })
        await user.save()

        console.log("Utilisateur enregistré :", user)
        res.send("Inscription réussie !")
    } catch (err) {
        console.error(err)
        res.status(500).send("Erreur lors de l'enregistrement.")
    }
})

async function start() {
    await connectToDatabase()
    console.log("Connecté à la base de données")
    app.listen(port, () => console.log(`Serveur lancé sur http://localhost:${port}`))
}

if (require.main === module) {
    start().catch((err) => {
        logMongoConnectionError(err)
        process.exit(1)
    })
}

module.exports = app
