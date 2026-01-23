// Load environment variables
require('dotenv').config();

const express = require('express');
const session = require('express-session');
const app = express();
const path = require('path');

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

// Session configuration
app.use(session({
    secret: 'buku-tamu-secret-key-2024',
    resave: true, // Save session even if not modified
    saveUninitialized: true, // Save uninitialized sessions
    cookie: {
        secure: false, // Set to true if using HTTPS
        httpOnly: true,
        maxAge: 24 * 60 * 60 * 1000 // 24 hours
    }
}));

app.use('/', require('./routes/router'));

app.listen(3000, () => {
    console.log('Server running http://localhost:3000');
});