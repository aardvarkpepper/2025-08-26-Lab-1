const express = require('express');
const app = express();
const userRoutes = require('./routes/userRoutes');

const connectMongoose = require('./config/connection');
// const User = require('./models/User');

const PORT = process.env.PORT;

app.use(express.json());
app.use('/api/users', userRoutes);

const runTime = async () => {
  await connectMongoose();
}

runTime();

app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));