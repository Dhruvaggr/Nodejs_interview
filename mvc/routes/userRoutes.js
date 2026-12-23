const express = require('express');
const router = express.Router();
const userController = require("../controllers/userController");

console.log(userController);
console.log(typeof userController.getUsers);
router.get("/",userController.getUsers);
// router.post("/")
router.post("/",userController.createUser);


module.exports = router;