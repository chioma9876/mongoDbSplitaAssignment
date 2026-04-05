const express = require('express');
require('dotenv').config();
const PORT = process.env.PORT || 7000;
require('./database/database');
const userRouter = require('./routes/userRouter');
const groupRouter = require('./routes/groupRouter');

const app = express();
app.use(express.json())
app.use(groupRouter);
app.use(userRouter);

app.listen(PORT, ()=> {
    console.log(`Server is listening to PORT: ${PORT}`)
})


