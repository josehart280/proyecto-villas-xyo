const bcrypt = require('bcryptjs');
const password = 'VillasXyo1970!';
const salt = bcrypt.genSaltSync(10);
const hash = bcrypt.hashSync(password, salt);
console.log(hash);
