using CommonTestUtilities.Commands;
using CommonTestUtilities.Dtos;
using CommonTestUtilities.Entities;
using CommonTestUtilities.Repositories;
using CommonTestUtilities.Repositories.Person;
using CommonTestUtilities.Repositories.Transaction;
using CommonTestUtilities.Services.CurrentUser;
using Gafel.Application.Exceptions;
using Gafel.Application.UseCases.Transaction.BatchDelete;
using Gafel.Domain.Dtos;
using Gafel.Domain.Resources;
using Shouldly;
using System.Net;

namespace UseCases.Test.Transaction.BatchDelete;

public class BatchDeleteTransactionUseCaseTest
{
    [Fact]
    public async Task Success()
    {
        // Arrange 
        var user = UserDtoBuilder.Build();
        var person = PersonBuilder.Build(user);
        var transactions = TransactionBuilder.Collection(person);
        var request = BatchDeleteCommandBuilder.Build();

        var useCase = CreateUseCase(user, person, transactions);

        //Act 
        async Task act() => await useCase.Execute(request);

        // Assert
        await Should.NotThrowAsync(act);
    }

    [Fact]
    public async Task Error_Person_NotFound()
    {
        var user = UserDtoBuilder.Build();
        var request = BatchDeleteCommandBuilder.Build();
        var useCase = CreateUseCase(user);

        var exception = await Should.ThrowAsync<PersonNotFoundException>(useCase.Execute(request));

        exception.GetErrorTitle().ShouldBe(ResourceMessagesException.EXCEPTION_PERSON_NOT_FOUND_TITLE);
        exception.GetErrorDetail().ShouldBe(ResourceMessagesException.EXCEPTION_PERSON_NOT_FOUND_DETAIL);
        exception.GetStatusCode().ShouldBe(HttpStatusCode.NotFound);
    }

    private static BatchDeleteTransactionUseCase CreateUseCase(
        UserDto user,
        Gafel.Domain.Entities.Person? person = null,
        IList<Gafel.Domain.Entities.Transaction>? transactions = null
        )
    {
        var unitOfWork = UnitOfWorkBuilder.Build();
        var currentUser = CurrentUserBuilder.Build(user);

        var transactionUpdateOnlyRepository = new TransactionUpdateOnlyRepositoryBuilder();
        var transactionWriteOnlyRepository = TransactionWriteOnlyRepositoryBuilder.Build();

        var personReadOnlyRepository = new PersonReadOnlyRepositoryBuilder();
        if (person is not null)
        {
            personReadOnlyRepository.GetByUserId(person);

            if (transactions is not null)
                transactionUpdateOnlyRepository.GetByIds(person, transactions);
        }

        return new(
            currentUser,
            personReadOnlyRepository.Build(),
            transactionUpdateOnlyRepository.Build(),
            transactionWriteOnlyRepository,
            unitOfWork
        );
    }
}
