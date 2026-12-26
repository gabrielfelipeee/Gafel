namespace Gafel.Application.Extensions;

public static class BrazilTimeZone
{
    public static readonly TimeZoneInfo BrazilStandardTime = TimeZoneInfo.FindSystemTimeZoneById("America/Sao_Paulo");

    public static DateTimeOffset ConvertToUtc(DateOnly date)
    {
        var brazilDateTime = DateTime.SpecifyKind(date.ToDateTime(TimeOnly.MinValue), DateTimeKind.Unspecified);

        var utcDateTime = TimeZoneInfo.ConvertTimeToUtc(brazilDateTime, BrazilStandardTime);

        return new DateTimeOffset(utcDateTime, TimeSpan.Zero);
    }
}
