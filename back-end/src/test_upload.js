const FormData = require('form-data');
const fetch = require('node-fetch'); // we might not have node-fetch, let's use standard http or just require axios.

// A better way is just to write an express test directly.
const axios = require('axios'); // if installed

async function run() {
  try {
    // We need a token for user 5.
    const pool = require('./db');
    const [users] = await pool.query('SELECT email FROM nhan_vien WHERE id = 5');
    if (!users.length) return console.log('no user 5');
    
    const jwt = require('jsonwebtoken');
    const token = jwt.sign({ id: 5, email: users[0].email, vai_tro: 'CUSTOMER' }, 'change_this_secret', { expiresIn: '1d' });
    
    // Test FormData
    const form = new FormData();
    form.append('reason', 'Test submit from script');
    // no file
    
    // send using native Node or axios
    const http = require('http');
    const options = {
      hostname: 'localhost',
      port: 4000,
      path: '/api/public/orders/30/return',
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        ...form.getHeaders()
      }
    };
    
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => console.log('Response:', res.statusCode, data));
    });
    
    req.on('error', e => console.error(e));
    form.pipe(req);
    
  } catch(e) {
    console.error(e);
  }
}
run();
