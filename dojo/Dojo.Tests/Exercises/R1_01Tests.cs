using Xunit;

namespace Dojo.Tests.Exercises;

[Trait("Category", "Exercise")]
public class R1_01Tests
{
    [Theory]
    [InlineData(100, 1.5, 30, 120)]
    [InlineData(10, 1.0, 50, 1)]
    [InlineData(33, 1.5, 0, 49)]
    [InlineData(0, 2.0, 0, 1)]
    public void Calc_ตรงตามสูตร(int atk, double mult, int def, int expected)
    {
        Assert.Equal(expected, R1_01.Damage.Calc(atk, mult, def));
    }
}
