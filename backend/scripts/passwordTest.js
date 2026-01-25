const bcrypt = require('bcryptjs');
const password = 'rampassword123';

async function test() {
  const hash = await bcrypt.hash(password, 10);
  console.log('Generated hash:', hash);
  console.log('Match check:', await bcrypt.compare(password, hash));
}

test();