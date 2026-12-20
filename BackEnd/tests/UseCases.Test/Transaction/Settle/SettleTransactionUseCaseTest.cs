using CommonTestUtilities.Commands;
using CommonTestUtilities.Dtos;
using CommonTestUtilities.Entities;
using CommonTestUtilities.Repositories;
using CommonTestUtilities.Repositories.Person;
using CommonTestUtilities.Repositories.Transaction;
using CommonTestUtilities.Services.CurrentUser;
using Gafel.Application.Exceptions;
using Gafel.Application.UseCases.Transaction.Settle;
using Gafel.Domain.Dtos;
using Gafel.Domain.Resources;
using Shouldly;
using System.Net;

namespace UseCases.Test.Transaction.Settle;

public class SettleTransactionUseCaseTest
{
    [Fact]
    public async Task Success()
    {
        // Arrange 
        var user = UserDtoBuilder.Build();
        var person = PersonBuilder.Build(user);
        var transaction = TransactionBuilder.Build(person);
        var request = SettleTransactionCommandBuilder.Build();

        var useCase = CreateUseCase(user, person, transaction);

        //Act 
        async Task act() => await useCase.Execute(transactionId: transaction.Id, request);

        // Assert
        await Should.NotThrowAsync(act);
    }

    [Fact]
    public async Task Error_Person_NotFound()
    {
        var user = UserDtoBuilder.Build();
        var request = SettleTransactionCommandBuilder.Build();
        var useCase = CreateUseCase(user);

        var exception = await Should.ThrowAsync<PersonNotFoundException>(useCase.Execute(transactionId: Guid.CreateVersion7(), request: request));

        exception.GetErrorTitle().ShouldBe(ResourceMessagesException.EXCEPTION_PERSON_NOT_FOUND_TITLE);
        exception.GetErrorDetail().ShouldBe(ResourceMessagesException.EXCEPTION_PERSON_NOT_FOUND_DETAIL);
        exception.GetStatusCode().ShouldBe(HttpStatusCode.NotFound);
    }

    private static SettleTransactionUseCase CreateUseCase(
        UserDto user,
        Gafel.Domain.Entities.Person? person = null,
        Gafel.Domain.Entities.Transaction? transaction = null
        )
    {
        var unitOfWork = UnitOfWorkBuilder.Build();
        var currentUser = CurrentUserBuilder.Build(user);

        var transactionUpdateOnlyRepository = new TransactionUpdateOnlyRepositoryBuilder();

        var personReadOnlyRepository = new PersonReadOnlyRepositoryBuilder();
        if (person is not null)
        {
            personReadOnlyRepository.GetByUserId(person);

            if (transaction is not null)
                transactionUpdateOnlyRepository.GetById(person, transaction);
        }

        return new SettleTransactionUseCase(
            currentUser,
            personReadOnlyRepository.Build(),
            transactionUpdateOnlyRepository.Build(),
            unitOfWork
        );
    }
}
