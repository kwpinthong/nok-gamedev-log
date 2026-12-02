namespace Dojo.Tests.Meta;

// คำตอบอ้างอิงของ R1_01 ใช้พิสูจน์ว่า test ถูกต้อง ห้ามให้ Starter.cs ลอกไป
public static class R1_01Reference
{
    public static int Calc(int atk, double mult, int def) => Math.Max(1, (int)Math.Floor(atk * mult) - def);
}
