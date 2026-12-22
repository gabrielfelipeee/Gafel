using CommonTestUtilities.Commands;
using CommonTestUtilities.Tokens;
using Gafel.Domain.Dtos;
using Gafel.Domain.Resources;
using Shouldly;
using System.Net;
using System.Text.Json;
using WebAPI.Test.Assertions;

namespace WebAPI.Test.Transaction.BatchDelete;

public class BatchDeleteTransactionTest : GafelClassFixture
{
    private const string METHOD = "transactions/batch-delete";

    private readonly UserDto _user;
    private readonly Gafel.Domain.Entities.Transaction _transaction;

    public BatchDeleteTransactionTest(CustomWebApplicationFactory factory) : base(factory)
    {
        _user = factory.GetUser();
        _transaction = factory.GetTransaction();
    }


    [Fact]
    public async Task Success()
    {
        // Arrange
        var request = BatchDeleteCommandBuilder.Build(count: 0);
        request.Ids.Add(_transaction.Id);
        var token = JwtTokenGeneratorBuilder.Build().Generate(userId: _user.Id);

        // Act
        var response = await DoPost(method: METHOD, request: request, token: token);

        // Assert
        response.StatusCode.ShouldBe(HttpStatusCode.NoContent);
    }

    /*
    [Fact]
    public async Task Partial_Success()
    {
        // Arrange
        var request = BatchDeleteCommandBuilder.Build();
        request.Ids.Add(_transaction.Id);
        var token = JwtTokenGeneratorBuilder.Build().Generate(userId: _user.Id);

        // Act
        var response = await DoPost(method: METHOD, request: request, token: token);

        // Assert
        response.StatusCode.ShouldBe(HttpStatusCode.OK);
        await using var stream = await response.Content.ReadAsStreamAsync();
        var json = await JsonDocument.ParseAsync(stream);
        var root = json.RootElement;

        root.GetProperty("message").GetString().ShouldBe(ResourceMessagesException.PARTIAL_IDS_NOT_FOUND);

        var items = root.GetProperty("idsNotFound");
        items.GetArrayLength().ShouldBe(1);
        items[0].GetGuid().ShouldBe(expected: request.Ids[0]);
    }
    */

    [Fact]
    public async Task Error_Transactions_NotFound()
    {
        var request = BatchDeleteCommandBuilder.Build();
        var token = JwtTokenGeneratorBuilder.Build().Generate(userId: _user.Id);

        var response = await DoPost(method: METHOD, request: request, token: token);

        response.StatusCode.ShouldBe(HttpStatusCode.NotFound);
        await using var stream = await response.Content.ReadAsStreamAsync();
        var json = await JsonDocument.ParseAsync(stream);
        var root = json.RootElement;

        root.GetProperty("title").GetString().ShouldBe(ResourceMessagesException.EXCEPTION_NOT_FOUND_TITLE);
        root.GetProperty("detail").GetString().ShouldBe(ResourceMessagesException.IDS_NOT_FOUND);
        root.GetProperty("status").GetInt32().ShouldBe((int)HttpStatusCode.NotFound);
    }

    [Fact]
    public async Task Error_List_Empty()
    {
        var request = BatchDeleteCommandBuilder.Build(count: 0);
        var token = JwtTokenGeneratorBuilder.Build().Generate(userId: _user.Id);

        var response = await DoPost(method: METHOD, request: request, token: token);

        await response.ShouldHaveSingleValidationError(field: "ids", expectedMessage: ResourceMessagesException.IDS_REQUIRED);
    }
}
