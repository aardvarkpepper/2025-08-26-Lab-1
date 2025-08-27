/**
 * Define a plain-text password.
Use bcrypt to hash the password asynchronously with 10 salt rounds.
Log the resulting hash to the console.
Use bcrypt’s compare method to check if the original password matches the hash. Log the result (which should be true).
Use the compare method again, but this time with an incorrect password. Log the result (which should be false).
 */

const bcrypt = require('bcrypt');

const encrypt = async () => {
  try {
    password = await bcrypt.hash('hamstermania', 10);
    console.log(password);
  } catch (error) {
    console.error(`doh ${error}`);
  }
}

encrypt();

const compare = async() => {
  try {
    const comparison = await bcrypt.compare('hamstermania', '1$2b$10$Dayv1cVcxy/bUTe49/Bjk.iLb96QVhHbCJ3wyGIAa6DM.pJXOCHLy')
    console.log(`Output: ${comparison}`);

  } catch (error) {
    console.error(`doh ${error}`);
  }
}

compare();

// userSchema.methods.isCorrectPassword = async function (password) {
//   return bcrypt.compare(password, this.password);
// };

//$2b$10$Dayv1cVcxy/bUTe49/Bjk.iLb96QVhHbCJ3wyGIAa6DM.pJXOCHLy