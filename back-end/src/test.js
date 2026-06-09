require('dotenv').config();
const pool = require('./db');
async function test() {
  const [rows] = await pool.query("SELECT id, ma_don, trang_thai, id_nhan_vien FROM don_hang_online ORDER BY id DESC LIMIT 10");
  console.log(rows);
  process.exit();
}
test();
