using CommonTestUtilities.Commands;
using FluentValidation.TestHelper;
using Gafel.Application.UseCases.Shared.Validators;
using Gafel.Application.UseCases.Shared.Commands;
using Gafel.Domain.Resources;
using Shouldly;

namespace Validators.Test.Shared.BatchDelete;

public class BatchDeleteValidatorTest
{
    [Fact]
    public void Success()
    {
        // Arrange
        var request = BatchDeleteCommandBuilder.Build();
        var validator = new BatchDeleteValidator();

        // Act
        var result = validator.TestValidate(request);

        // Assert
        result.ShouldNotHaveAnyValidationErrors();
    }

    [Fact]
    public void Error_List_Empty()
    {
        var request = BatchDeleteCommandBuilder.Build(count: 0);
        var validator = new BatchDeleteValidator();

        var result = validator.TestValidate(request);

        result.Errors.ShouldHaveSingleItem();
        result.ShouldHaveValidationErrorFor(x => x.Ids)
            .WithErrorMessage(ResourceMessagesException.IDS_REQUIRED);
    }

    [Fact]
    public void Error_Ids_AboveMaximum()
    {
        var request = BatchDeleteCommandBuilder.Build(count: 101);
        var validator = new BatchDeleteValidator();

        var result = validator.TestValidate(request);

        result.Errors.ShouldHaveSingleItem();
        result.ShouldHaveValidationErrorFor(x => x.Ids)
            .WithErrorMessage(ResourceMessagesException.IDS_MAX_ITEMS);
    }


    [Theory]
    [InlineData(0)]
    [InlineData(1)]
    [InlineData(2)]
    public void Error_Ids_GuidEmpty(int index)
    {
        var request = BatchDeleteCommandBuilder.Build(count: 3);
        request.Ids[index] = Guid.Empty;
        var validator = new BatchDeleteValidator();

        var result = validator.TestValidate(request);

        result.ShouldHaveValidationErrorFor($"{nameof(BatchDeleteCommand.Ids)}[{index}]")
            .WithErrorMessage(ResourceMessagesException.GUID_EMPTY);

        result.Errors.ShouldHaveSingleItem();
    }
}
