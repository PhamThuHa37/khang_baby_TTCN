require('dotenv').config();
const pool = require('./db');

async function migrate() {
  try {
    console.log("Adding new columns...");
    await pool.query(`ALTER TABLE don_hang_online ADD COLUMN IF NOT EXISTS ngay_khach_nhan TIMESTAMP;`);
    await pool.query(`ALTER TABLE don_hang_online ADD COLUMN IF NOT EXISTS hinh_anh_minh_chung VARCHAR(255);`);
    
    console.log("Updating CHECK constraint...");
    await pool.query(`ALTER TABLE don_hang_online DROP CONSTRAINT IF EXISTS don_hang_online_trang_thai_check;`);
    await pool.query(`ALTER TABLE don_hang_online ADD CONSTRAINT don_hang_online_trang_thai_check CHECK (trang_thai IN ('CHO_XU_LY', 'DA_XAC_NHAN', 'DANG_DONG_GOI', 'DANG_GIAO', 'DA_HOAN_THANH', 'DA_HUY', 'KHACH_DA_NHAN', 'KHIEU_NAI', 'YEU_CAU_TRA_HANG', 'HOAN_TAT'));`);
    
    console.log("Migration successful.");
    process.exit(0);
  } catch (err) {
    console.error("Migration failed:", err);
    process.exit(1);
  }
}
migrate();
