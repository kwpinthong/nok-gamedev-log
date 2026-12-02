---
id: R1_01
title: Damage formula
round: 1
stars: 1
hints:
  - "คูณ ATK ด้วย multiplier ก่อน แล้วค่อยลบ DEF"
  - "ปัดเศษลง (Math.Floor) ก่อนลบ DEF"
  - "ดาเมจขั้นต่ำคือ 1 ใช้ Math.Max"
cases:
  - "Given ATK 100, mult 1.5, DEF 30 When Calc Then 120"
  - "Given ATK 10, mult 1.0, DEF 50 When Calc Then 1 (ขั้นต่ำ 1)"
  - "Given ATK 33, mult 1.5, DEF 0 When Calc Then 49 (49.5 ปัดลง)"
  - "Given ATK 0, mult 2.0, DEF 0 When Calc Then 1"
---

เขียน `R1_01.Damage.Calc(int atk, double mult, int def)` ใน `Starter.cs`
ให้คืนดาเมจที่ปัดลงก่อนลบ DEF และไม่ต่ำกว่า 1
