using Gafel.Application.UseCases.Account.GetProfile;
using Gafel.Application.UseCases.Transaction.FilterDeleted;
using Gafel.Domain.Entities;
using Mapster;

namespace Gafel.Application.Services.Mapster;

public static class MapsterConfigurations
{
    public static void Configure()
    {
        DomainToResponse();
    }

    private static void DomainToResponse()
    {
        TypeAdapterConfig.GlobalSettings.NewConfig<Person, GetProfileResponse>()
            .Map(dest => dest.Cpf, src => src.Cpf == null ? null : src.Cpf.Value)
            .Map(dest => dest.DateOfBirth, src => src.DateOfBirth == null ? (DateOnly?)null : src.DateOfBirth.Value)
            .Map(dest => dest.Uf, src => src.Uf == null ? null : src.Uf.ToString())
            .Ignore(dest => dest.Email);

        TypeAdapterConfig.GlobalSettings.NewConfig<Transaction, DeletedTransactionResponse>()
            .Map(dest => dest.PurgeEligibleAt, src => src.DeletedAt!.Value.AddDays(30));
    }
}
