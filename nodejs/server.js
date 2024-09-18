require("dotenv").config();
const express = require("express");
const path = require("path");
const cors = require('cors')
const app = express();

//Build
app.use(express.static(path.resolve(__dirname, "../frontend/build")));
app.get("/*", function (req, res) {
  res.sendFile(path.resolve(__dirname, "../frontend/build", "index.html"));
});
// var whitelist = ['http://localhost:8080', 'http://127.0.0.1:8080']
// var corsOptions = {
//   origin: function (origin, callback) {
//     if (whitelist.indexOf(origin) !== -1) {
//       callback(null, true)
//     } else {
//       callback(new Error('Not allowed by CORS'))
//     }
//   }
// }


app.use(cors());



// 404 Error
app.use((req, res, next) => {
  res.status(404).send("Error 404!");
});

app.use(function (err, req, res, next) {
  console.error(err.message);
  if (!err.statusCode) err.statusCode = 500;
  res.status(err.statusCode).send(err.message);
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));


