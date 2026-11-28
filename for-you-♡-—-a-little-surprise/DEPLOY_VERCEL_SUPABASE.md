# คู่มือ Deploy ขึ้น GitHub + Vercel + Supabase

โปรเจกต์นี้รองรับการทำงานทั้งบนเครื่อง (Local File) และบน **Vercel + Supabase** โดยอัตโนมัติ

## 1. นำโค้ดขึ้น GitHub
1. ดาวน์โหลดโค้ดทั้งหมดจาก AI Studio (เมนู Download / Export) หรือ Push โฟลเดอร์นี้ขึ้น Repository ใหม่บน GitHub ของคุณ
   - ไฟล์ที่เก็บความลับ (`.env`) และไฟล์ฐานข้อมูลจำลอง (`data/`) ถูกตั้งค่าไว้ใน `.gitignore` แล้ว จึงไม่หลุดขึ้น GitHub

## 2. ตั้งค่าฐานข้อมูล Supabase
1. สร้างโปรเจกต์ใหม่บน [supabase.com](https://supabase.com)
2. ไปที่ **SQL Editor** แล้วคัดลอกคำสั่งทั้งหมดจากไฟล์ `supabase/schema.sql` ไปกด **Run** เพื่อสร้างตาราง `surprise_configs`, `admin_auth` และ Storage Bucket ชื่อ `surprise-uploads`
3. ไปที่ **Project Settings → API** แล้วเก็บค่า 2 ตัวนี้ไว้ (ห้ามเปิดเผยต่อสาธารณะ):
   - `Project URL` → ใช้เป็น `SUPABASE_URL`
   - `service_role` key → ใช้เป็น `SUPABASE_SERVICE_ROLE_KEY`

## 3. Deploy บน Vercel
1. เข้า [vercel.com](https://vercel.com) กด **Add New → Project** แล้วเลือก GitHub Repository ของคุณ
2. ระบบจะอ่านค่าจาก `vercel.json` ให้โดยอัตโนมัติ (Build: `npm run build`, Output: `dist`)
3. ในหัวข้อ **Environment Variables** ให้เพิ่มตัวแปร:
   - `SUPABASE_URL` = Project URL จาก Supabase
   - `SUPABASE_SERVICE_ROLE_KEY` = service_role key จาก Supabase
   - `ADMIN_PASSCODE` = รหัสผ่านสำหรับเข้าหน้าหลังบ้าน (`?admin=1` หรือกดไอคอนฟันเฟือง)
4. กด **Deploy** ก็พร้อมส่งลิงก์ให้คนพิเศษได้เลยค่ะ ♡

## หากขึ้น `404 NOT_FOUND` บน Vercel ให้เช็ก 3 จุดนี้
1. **โครงสร้างไฟล์บน GitHub**: ไฟล์ `package.json`, `index.html` และ `vercel.json` ต้องอยู่ชั้นนอกสุด (Root) ของ Repository — หากเผลออัปโหลดเป็นโฟลเดอร์ซ้อนโฟลเดอร์ ให้ไปที่ **Vercel → Project Settings → Build and Deployment → Root Directory** แล้วเลือกโฟลเดอร์ที่มี `package.json` อยู่ด้านใน จากนั้นกด **Redeploy**
2. **Framework Preset**: ใน Project Settings ตรวจสอบให้เป็น **Vite** และ Output Directory เป็น `dist`
3. **เปิดผ่าน Domain หลักของโปรเจกต์**: ใช้ Production Domain จากหน้า Deployments (เช่น `https://your-app.vercel.app`) แทนลิงก์ที่ยัง Deploy ไม่เสร็จค่ะ

