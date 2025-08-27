const mongoose = require('mongoose');
const { Schema, model } = mongoose;

// import { Schema, model } from "mongoose";
//import bcrypt from "bcrypt";

const bcrypt = require('bcrypt');

const hamster = {
  "username": "Hammy",
  "email": "Hammy@gmail.com",
  "password": "abcdefgh"
}
 
const userSchema = new Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    match: [/.+@.+\..+/, "Must match an email address!"],
  },
  password: {
    type: String,
    required: true,
    minlength: 8,
  },
});

// will it blow up?  Or will I have to use https://www.npmjs.com/package/bcrypt docs?  Maybe it works...
// So what happens is, we get the password, but before we give it to the database, this function pokes the password and turns it into a magical mystery.
userSchema.pre("save", async function (next) {
  if (this.isNew || this.isModified("password")) {
    const saltRounds = 10;
    this.password = await bcrypt.hash(this.password, saltRounds);
  }
  next();
});

userSchema.methods.isCorrectPassword = async function (password) {
  return bcrypt.compare(password, this.password);
};

const User = mongoose.model('User', userSchema);
module.exports = User;
// https://ps-lms.vercel.app/curriculum/se/418/lesson-1 uses 'export default User' instead of module.exports.  Eh.