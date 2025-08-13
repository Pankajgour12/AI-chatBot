const express = require('express');

const app= express();



app.get('/', (req, res) => {
  res.send('Hello World! this is a simple Express server');
});

module.exports = app;