using Gafel.Domain.Repositories.Transaction;
using System.Globalization;

namespace Gafel.API.BackgroundServices;

public class TransactionCleanupService : BackgroundService
{
    private readonly IServiceScopeFactory _scopeFactory;
    private readonly TimeOnly _executionTimeUtc;
    private readonly uint _retentionDays;

    public TransactionCleanupService(IServiceScopeFactory scopeFactory, IConfiguration configuration)
    {
        _scopeFactory = scopeFactory;

        _executionTimeUtc = TimeOnly.ParseExact(configuration["Settings:TransactionCleanup:ExecutionTimeUTC"]!, "HH:mm", CultureInfo.InvariantCulture);
        _retentionDays = configuration.GetValue<uint>("Settings:TransactionCleanup:RetentionDays");
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
   {
        var lastScheduled = DateTime.MinValue;

        while (!stoppingToken.IsCancellationRequested)
        {
            var now = DateTime.UtcNow;

            var nextExecution = now.Date.Add(_executionTimeUtc.ToTimeSpan());
            if (nextExecution <= now)
                nextExecution = nextExecution.AddDays(1);

            // Evita repetir o mesmo horário caso o Task.Delay termine um pouco antes
            if (nextExecution <= lastScheduled)
                nextExecution = lastScheduled.AddDays(1);

            lastScheduled = nextExecution;

            try
            {
                await Task.Delay(nextExecution - now, stoppingToken);

                await ExecuteCleanupAsync(stoppingToken);
            }
            catch (OperationCanceledException) when (stoppingToken.IsCancellationRequested)
            {
                break;
            }
        }
    }

    private async Task ExecuteCleanupAsync(CancellationToken stoppingToken)
    {
        try
        {
            using var scope = _scopeFactory.CreateScope();
            var repository = scope.ServiceProvider.GetRequiredService<ITransactionWriteOnlyRepository>();

            var cutoffDate = DateTimeOffset.UtcNow.AddDays(-_retentionDays);

            var deletedCount = await repository.PurgeDeletedOlderThan(cutoffDate, stoppingToken);
        }
        catch (OperationCanceledException) when (stoppingToken.IsCancellationRequested)
        {
            throw;
        }
    }
}
