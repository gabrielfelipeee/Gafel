using CommonTestUtilities.Dtos;
using CommonTestUtilities.Entities;
using CommonTestUtilities.Repositories.Person;
using CommonTestUtilities.Repositories.Transaction;
using CommonTestUtilities.Services.CurrentUser;
using Gafel.Application.Exceptions;
using Gafel.Application.UseCases.Transaction.PermanentlyDeleteAll;
using Gafel.Domain.Dtos;
using Gafel.Domain.Entities;
using Gafel.Domain.Resources;
using Shouldly;
using System.Net;

namespace UseCases.Test.Transaction.PermanentlyDeleteAll;

public class PermanentlyDeleteAllTransactionUseCaseTest
{
    [Fact]
    public async Task Success()
    {
        // Arrange 
        var user = UserDtoBuilder.Build();
        var person = PersonBuilder.Build(user);
        var transaction = TransactionBuilder.Build(person);

        var useCase = await CreateUseCase(user: user, person: person);

        //Act 
        async Task act() => await useCase.Execute();

        // Assert
        await Should.NotThrowAsync(act);
    }

    [Fact]
    public async Task Error_Person_NotFound()
    {
        var user = UserDtoBuilder.Build();
        var useCase = await CreateUseCase(user: user);

        var exception = await Should.ThrowAsync<PersonNotFoundException>(useCase.Execute());

        exception.GetErrorTitle().ShouldBe(ResourceMessagesException.EXCEPTION_PERSON_NOT_FOUND_TITLE);
        exception.GetErrorDetail().ShouldBe(ResourceMessagesException.EXCEPTION_PERSON_NOT_FOUND_DETAIL);
        exception.GetStatusCode().ShouldBe(HttpStatusCode.NotFound);
    }

    private static async Task<PermanentlyDeleteAllTransactionUseCase> CreateUseCase(UserDto user, Person? person = null)
    {
        var currentUser = CurrentUserBuilder.Build(user);
        var transactionWriteOnlyRepository = TransactionWriteOnlyRepositoryBuilder.Build();

        var personReadOnlyRepository = new PersonReadOnlyRepositoryBuilder();
        if (person is not null)
        {
            personReadOnlyRepository.GetByUserId(person);
            await transactionWriteOnlyRepository.PurgeDeleted(person);
        }

        return new(
            currentUser,
            personReadOnlyRepository.Build(),
            transactionWriteOnlyRepository
        );
    }
}
