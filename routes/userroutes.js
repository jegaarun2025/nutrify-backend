// const express = require('express');
// const router = express.Router()


// const {login,register}=require('../controllers/usercontrollers');
// const rateLimit=require('../middlewares/ratelimiter')

// router.post("/login",rateLimit,login)
// router.post("/register",rateLimit,register)


// module.exports=router;


const express = require('express');
const router = express.Router();

const {
    login,
    register,
    getUsers
} = require('../controllers/usercontrollers');

const rateLimit = require('../middlewares/ratelimiter');

const {
    middlewares,
    adminmiddleware
} = require('../middlewares/authmiddleware');

// Login
router.post("/login", rateLimit, login);

// Register
router.post("/register", rateLimit, register);

// Get all users (Admin only)
router.get("/", middlewares, adminmiddleware, getUsers);

module.exports = router;
