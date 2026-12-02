# Dojo: แบบฝึก .NET

Nok เขียนคำตอบเองใน IDE รัน test ในเครื่อง แล้วผลขึ้นเว็บ (C# รันในเครื่อง ไม่รันในเบราว์เซอร์)

## วิธีทำแบบฝึก

1. อ่านโจทย์ที่ `dojo/Exercises/<Id>/brief.md`
2. เขียนคำตอบใน `dojo/Exercises/<Id>/Starter.cs` (อย่าดู `dojo/Dojo.Tests/Meta/<Id>Reference.cs`)
3. รัน test ของแบบฝึก: `dotnet test dojo --filter Category=Exercise`
   (ตั้งใจให้ fail จนกว่าจะเขียนเสร็จ)
4. ส่งผลเข้าเว็บ: `npm --prefix site run dojo:sync` แล้ว commit `site/src/data/dojo.json`

`dojo:sync` ตัดสินจากไฟล์ TRX ไม่ใช่ exit code ของ dotnet ถ้าไม่มี dotnet หรือ build ไม่ผ่านจะแจ้งเป็นภาษาไทยและไม่แตะ `dojo.json` เดิม

## เพิ่มแบบฝึกใหม่

1. สร้างโฟลเดอร์ `dojo/Exercises/<Id>/` (เช่น `R1_02`) ใส่ `brief.md` และ `Starter.cs`
   - frontmatter ของ `brief.md`: `id`, `title`, `round` (1-4), `stars` (1-3), `hints` (1-3 ข้อ), `cases` (Given/When/Then)
   - `Starter.cs` ใช้ namespace = `<Id>` และคืนค่าที่ทำให้ test แดง
2. เขียน test ที่ `dojo/Dojo.Tests/Exercises/<Id>Tests.cs` คลาส `<Id>Tests` ติด `[Trait("Category", "Exercise")]`
3. เขียนคำตอบอ้างอิงที่ `dojo/Dojo.Tests/Meta/<Id>Reference.cs` พร้อม test `[Trait("Category", "Meta")]` รันกรณีเดียวกัน
   ตรวจด้วย `dotnet test dojo --filter Category=Meta`
4. CI รัน `dotnet test dojo --filter Category!=Exercise` (ไม่รวมแบบฝึก)

โครงสร้างโปรเจกต์: `Dojo.Exercises` (Starter ของ Nok) ถูกอ้างอิงโดย `Dojo.Tests`
