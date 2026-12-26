using Gafel.Domain.Dtos.QueryParams;
using Gafel.Domain.Entities;
using Gafel.Domain.Enums;
using Gafel.Domain.Repositories.Transaction;
using Microsoft.EntityFrameworkCore;

namespace Gafel.Infrastructure.DataAccess.Repositories;

public class TransactionRepository(GafelDbContext context) : ITransactionReadOnlyRepository, ITransactionWriteOnlyRepository, ITransactionUpdateOnlyRepository
{
    private readonly GafelDbContext _context = context;

    // Read
    async Task<Transaction?> ITransactionReadOnlyRepository.GetById(Person person, Guid transactionId)
        => await _context.Transactions
            .AsNoTracking()
            .Include(x => x.BankAccount)
            .Include(x => x.Category)
            .FirstOrDefaultAsync(transaction => transaction.DeletedAt == null && transaction.PersonId == person.Id && transaction.Id == transactionId);

    public async Task<(IList<Transaction> transactions, int total)> Filter(Person person, FilterTransactionQueryParams filters)
    {
        IQueryable<Transaction> query = _context.Transactions
            .AsNoTracking()
            .Where(transaction =>
                transaction.DeletedAt == null &&
                transaction.PersonId == person.Id &&
                transaction.Date >= filters.StartDate &&
                transaction.Date <= filters.EndDate
            )
            .Include(x => x.BankAccount)
            .Include(x => x.Category);

        if (!string.IsNullOrWhiteSpace(filters.Search))
            query = query.Where(transaction =>
                (transaction.Description != null && transaction.Description.Contains(filters.Search)) ||
                transaction.Category.Name.Contains(filters.Search) ||
                transaction.BankAccount.Name.Contains(filters.Search)
            );

        switch (filters.Sort)
        {
            case TransactionFilterSort.DateAscending:
                query = query.OrderBy(transaction => transaction.Date).ThenBy(transaction => transaction.Id);
                break;
            case TransactionFilterSort.DateDescending:
                query = query.OrderByDescending(transaction => transaction.Date).ThenByDescending(transaction => transaction.Id);
                break;
            case TransactionFilterSort.AmountAscending:
                query = query.OrderBy(transaction => transaction.Amount).ThenBy(transaction => transaction.Id);
                break;
            case TransactionFilterSort.AmountDescending:
                query = query.OrderByDescending(transaction => transaction.Amount).ThenByDescending(transaction => transaction.Id);
                break;
        }

        if (filters.Type.HasValue)
            query = query.Where(transaction => transaction.Category.Type == filters.Type.Value);

        if (filters.IsSettled.HasValue)
            query = query.Where(transaction => transaction.IsSettled == filters.IsSettled.Value);

        if (filters.MinimumAmount.HasValue)
            query = query.Where(transaction => transaction.Amount >= filters.MinimumAmount.Value);

        if (filters.MaximumAmount.HasValue)
            query = query.Where(transaction => transaction.Amount <= filters.MaximumAmount.Value);

        if (filters.BankAccountId.HasValue)
            query = query.Where(transaction => transaction.BankAccountId == filters.BankAccountId.Value);

        if (filters.CategoryId.HasValue)
            query = query.Where(transaction => transaction.CategoryId == filters.CategoryId.Value);

        int total = await query.CountAsync();

        query = query.Skip(filters.Offset).Take(filters.Limit);

        return (await query.ToListAsync(), total);
    }

    public async Task<(IList<Transaction> transactions, int total)> FilterDeleted(Person person, FilterDeletedTransactionQueryParams filters)
    {
        IQueryable<Transaction> query = _context.Transactions
            .AsNoTracking()
            .Where(transaction => transaction.DeletedAt.HasValue && transaction.PersonId == person.Id)
            .Include(x => x.BankAccount)
            .Include(x => x.Category)
            .OrderByDescending(transaction => transaction.DeletedAt)
            .ThenByDescending(transaction => transaction.Id);

        if (!string.IsNullOrWhiteSpace(filters.Search))
            query = query.Where(transaction =>
                (transaction.Description != null && transaction.Description.Contains(filters.Search)) ||
                transaction.Category.Name.Contains(filters.Search) ||
                transaction.BankAccount.Name.Contains(filters.Search)
            );

        if (filters.Type.HasValue)
            query = query.Where(transaction => transaction.Category.Type == filters.Type.Value);

        if (filters.StartDate.HasValue)
            query = query.Where(transaction => transaction.DeletedAt >= filters.StartDate.Value);

        if (filters.EndDate.HasValue)
            query = query.Where(transaction => transaction.DeletedAt < filters.EndDate.Value);

        int total = await query.CountAsync();

        query = query.Skip(filters.Offset).Take(filters.Limit);

        return (await query.ToListAsync(), total);
    }


    // Write
    public async Task Add(Transaction transaction) => await _context.Transactions.AddAsync(transaction);

    public void Delete(Transaction transaction) => _context.Transactions.Remove(transaction);

    public void DeleteRange(IList<Transaction> transactions) => _context.Transactions.RemoveRange(transactions);

    public async Task PurgeDeleted(Person person)
        => await _context.Transactions
            .Where(transaction => transaction.DeletedAt.HasValue && transaction.PersonId == person.Id)
            .ExecuteDeleteAsync();

    public async Task<int> PurgeDeletedOlderThan(DateTimeOffset cutoffDate, CancellationToken cancellationToken) 
        => await _context.Transactions
            .Where(transaction => transaction.DeletedAt.HasValue && transaction.DeletedAt <= cutoffDate)
            .ExecuteDeleteAsync(cancellationToken);

    // Update
    async Task<Transaction?> ITransactionUpdateOnlyRepository.GetById(Person person, Guid transactionId)
       => await _context.Transactions.FirstOrDefaultAsync(transaction => transaction.DeletedAt == null && transaction.PersonId == person.Id && transaction.Id == transactionId);

    public async Task<Transaction?> GetByIdDeleted(Person person, Guid transactionId)
       => await _context.Transactions.FirstOrDefaultAsync(transaction => transaction.DeletedAt.HasValue && transaction.PersonId == person.Id && transaction.Id == transactionId);

    public async Task<IList<Transaction>> GetByIds(Person person, IList<Guid> transactionIds)
        => await _context.Transactions
            .Where(transaction => transaction.DeletedAt == null && transaction.PersonId == person.Id && transactionIds.Contains(transaction.Id))
            .ToListAsync();

    public void Update(Transaction transaction) => _context.Transactions.Update(transaction);
    public void UpdateRange(IList<Transaction> transactions) => _context.Transactions.UpdateRange(transactions);
}
