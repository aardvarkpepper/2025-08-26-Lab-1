const User = require('../models/User');

const createUser = async (req, res) => {
  User.create(req.body)
    .then(createdUser => {
      console.log('User created successfully:', createdUser);
      res.status(201).json({ message: 'User created', user: createdUser });
    })
    .catch(err => {
      console.error('Error creating user:', err);
      res.status(400).json({ message: `Unspecified error when creating user.  ${err}` });
    })
};

const getAllUsers = async (req, res) => {
  const category = req.query.category;
  const minPrice = req.query.minPrice;
  const maxPrice = req.query.maxPrice;
  const sortBy = req.query.sortBy ? req.query.sortBy.split("_")[0] : null;
  const sortAscOrDesc = req.query.sortBy ? (req.query.sortBy.split("_")[1] === "desc" ? -1 : 1) : null;
  // any nonsense will result in ascending order.  Could also just use 'asc' or 'desc' as those are accepted raw, but eh.
  // Remember, the query parameters are 'limit' and 'page', not pageIn or limitIn.
  const pageIn = req.query.page ? Math.round(Number(req.query.page)) : 0;
  const limitIn = req.query.limit ? Math.round(Number(req.query.limit)) : 0;
  const page = pageIn ? pageIn : 1;
  const limit = limitIn ? limitIn : 10;

  const customFilter = () => {
    const returnObject = {};
    const priceFilterObject = {};
    if (category) {
      returnObject.category = category;
      nullReturn = false;
    };
    if (minPrice || maxPrice) {
      returnObject.price = priceFilterObject;
    }
    if (minPrice) {
      priceFilterObject.$gte = minPrice;
    }
    if (maxPrice) {
      priceFilterObject.$lte = maxPrice;
    }
    return returnObject; // If none of the 'if' are true, then returns {} which is 'all' fields.
  };

  User.find(customFilter())
    .sort(sortBy ? { [sortBy]: sortAscOrDesc } : {})
    .skip((page - 1) * limit)
    .limit(limit)
    .then(allUsers => {
      console.log('All users in collection:', allUsers); // array or null (?)
      res.status(200).json({ message: 'All users', users: allUsers });
    })
    .catch(err => {
      console.error('Error retrieving all users:', err);
      res.status(500).json({ message: 'Unspecified error when retrieving all users.' });
    })
}; // getAllUsers

const getUser = async (req, res) => {
  const userId = req.params.id;
  // presumably we have to ID to work with because front end input is working off a list that includes IDs.  It is presumed the user is not directly manipulating the database.
  User.findById(userId)
    .then(user => {
      console.log('Found user:', user); // array or null (?)
      res.status(200).json({ message: `Found user`, user: user });
    })
    .catch(err => {
      console.error('Error retrieving user:', err);
      res.status(404).json({ message: `Unspecified error when retrieving user with ID ${userId}` });
    })
};

const updateUser = async (req, res) => {
  const userId = req.params.id;
  const options = { new: true };
  User.findByIdAndUpdate(userId, req.body, options)
    .then(updatedUser => {
      console.log('User updated:', updatedUser); // always an array, I assume.  Could be null, I assume.
      res.status(200).json({ message: `Updated user`, user: updatedUser });
    })
    .catch(err => {
      console.error('Error updating user:', err);
      res.status(404).json({ message: `Unspecified error when updating user with ID ${userId}` });
    })
};

const deleteUser = async (req, res) => {
  const userId = req.params.id;
  User.findByIdAndDelete(userId)
    .then(deletedUser => { // if the user is not found, we get a null return.
      if (deletedUser) {
        console.log('Successfully deleted user:', deletedUser);
        res.status(200).json({ message: `Successfully deleted user:`, user: deletedUser });
      } else {
        console.log('Could not find user to delete.')
        res.status(404).json({ message: `User with ${userId} could not be found to be deleted.` });
      }
    })
    .catch(err => {
      console.error('Error deleting user:', err);
      res.status(500).json({ message: `Unspecified error when deleting user with ID ${userId}` });
    })
}; // deleteUser

const registerUser = async (req, res) => {
  const { username, email, password } = req.body;
  let isThereAnotherUserWithSameEmail;
  try {
    isThereAnotherUserWithSameEmail = await User.findOne({ email: email }); // null if none, right?
  } catch (error) {
    res.json({ error: `An unspecified error has occured:  ${error}` });
    return;
    // this ends the process right here.  Technically 'return' is undefined; could set to null.  But really what's happening is, 'return res.json' is apparently common practice, but what that does is return (to end the process) and invoke res.json in that process - two separate functions.  There is no actual return of res.json, nothing receives it.  So I do an empty return.  Even returning a string could be confusing.
  }
  if (isThereAnotherUserWithSameEmail) {
    res.status(400).json({ error: `400 Bad Request:  Another user with email ${email} already exists.` });
    return;
    // ends the process.
  }
  // if we get this far then isThereAnotherUserWithSameEmail returned null (presumably, may have to deconstruct), and no errors.  So we can just go ahead and create a new user.  Note User.js contains middleware that encrypts the password.
  // could pop this in a try/catch but . . . eh.  It's self-contained.
  User.create(req.body)
    .then(createdUser => {
      console.log('User created successfully:', createdUser);
      // Not going to use .find https://ps-lms.vercel.app/curriculum/se/319/lesson-5 ; just exclude the data.
      res.status(201).json({ message: `User created`, user: { username, email } });
      // Simply putting in ${{username, email}} resulted in Postman object with "message": "User created, [Object object]".
    })
    .catch(err => {
      console.error('Error creating user:', err);
      res.status(400).json({ message: `Unspecified error when creating user.  ${err}` });
    })
} // registerUser

const login = async (req, res) => {
  let isThereAUserWithThisEmail;
  const { email, password } = req.body;
  try {
    isThereAUserWithThisEmail = await User.findOne({ email: email }); // null if none, right?
  } catch (error) {
    res.json({error: `An unspecified error has occured`, error: error});
    return;
    // ending the process if this occurs
  }
  if (!isThereAUserWithThisEmail) {
    res.status(400).json({ message: `No user with this email exists.  Noted that vague error messages may be desired by some for security.` });
    return;
    // ends
  } else {
    //res.status(200).json({ message: `There is a user with the email, so we proceed.` })
  }

  //So there IS a user with this email if we've gotten this far, now we just want to check password.
  // 'userSchema' included below for reference only.
  // userSchema.methods.isCorrectPassword = async function (password) {
  //   return bcrypt.compare(password, this.password);
  // };

  //const user = await User.findOne({ email: req.body.email });

  // if (!isThereAUserWithThisEmail) {
  //   return res.status(400).json({ message: "Incorrect email or password" });
  // }

  //=========
  const correctPw = await isThereAUserWithThisEmail.isCorrectPassword(password);

  if (!correctPw) {
    res.status(400).json({ message: "Incorrect password.  Noted vague error messages may be desirable for security purposes" });
    return;
  }

  else {
    res.status(200).json({message: 'Activity complete'});
    return;
  }

  //=========

  // middleware that returns . . . 


  /**Create a POST route (e.g., /api/users/login).
In this route, take the email and password from the req.body.
Find a user in the database with the matching email. If no user is found, return a 400 status with a generic error message (e.g., “Incorrect email or password.”).
If a user is found, use the isCorrectPassword instance method (or bcrypt.compare) to compare the incoming password with the user’s stored hashed password.
If the passwords do not match, return a 400 status with the same generic error message.
If the passwords match, create a JWT for the user using the jsonwebtoken library. The payload should contain non-sensitive user data like their _id and username.
Respond with a JSON object containing the signed token and the user’s data. */
}

module.exports = {
  createUser,
  getAllUsers,
  getUser,
  updateUser,
  deleteUser,
  registerUser,
  login
};