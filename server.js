if(process.env.NODE_ENV !== 'production'){
    require('dotenv').config()
}
    

const express = require('express');
const app = express();
const bcrypt = require('bcrypt') // Import bcrypt to hash passwords
const passport = require('passport') // Import passport for authentication
const session = require('express-session') // Import express-session for session management
const flash = require('express-flash') // Import express-flash for flash messages
const methodOverride = require('method-override') // Import method-override to override the method of the request
const initPassport = require('./passport-config') // Import the passport configuration file
// initPassport(passport, email => users.find(user => user.email === email))
initPassport(passport, email => {
    // console.log(users, email)
    return users.find(user => user.email === email)
}, id => users.find(user => user.id === id))

const users = [] // Not advisable to keep user (or other related) data in memory. Always keep them in a database

app.set('view engine', 'ejs') // Set the view engine to ejs the package we installed
app.use(express.urlencoded({ extended: false })) // Middleware to parse the body of the request. Helps to access the form data
app.use(flash())
app.use(session({ secret: process.env.SESSION_SECRET, resave: false, saveUninitialized: false }))
app.use(passport.initialize())
app.use(passport.session())
app.use(methodOverride('_method'))

app.get('/', checkAuthenticated, (req, res) => {
    res.render('index.ejs', { name: req.user.name })
})

app.get('/login', checkNotAuthenticated, (req, res) => {
    res.render('login.ejs')
})

app.post('/login', checkNotAuthenticated, passport.authenticate('local', { successRedirect: '/', failureRedirect: '/login', failureFlash: true }))

app.get('/register', checkNotAuthenticated, (req, res) => {
    res.render('register.ejs')
})

app.post('/register', checkNotAuthenticated, async (req, res) => {
    try{
        const hashedPassword = await bcrypt.hash(req.body.password, 10)
        users.push({
            id: Date.now().toString(),
            name: req.body.name,
            email: req.body.email,
            password: hashedPassword
        })

        res.redirect('/login')
    }catch{
        res.redirect('/register')
    }
})

app.delete('/logout', (req, res) => {
    req.logOut(() => res.redirect('/login'))
})


function checkAuthenticated(req, res, next){
    if(req.isAuthenticated()) return next()
    
    res.redirect('/login')
}

function checkNotAuthenticated(req, res, next){
    if(req.isAuthenticated()) return res.redirect('/')
    
    next()
}

app.listen(3000)