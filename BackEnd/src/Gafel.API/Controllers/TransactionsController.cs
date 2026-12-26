using Gafel.Application.UseCases.Shared.Commands;
using Gafel.Application.UseCases.Shared.Responses;
using Gafel.Application.UseCases.Transaction.BatchDelete;
using Gafel.Application.UseCases.Transaction.Create;
using Gafel.Application.UseCases.Transaction.Delete;
using Gafel.Application.UseCases.Transaction.Filter;
using Gafel.Application.UseCases.Transaction.FilterDeleted;
using Gafel.Application.UseCases.Transaction.GetById;
using Gafel.Application.UseCases.Transaction.Settle;
using Gafel.Application.UseCases.Transaction.Shared.Commands;
using Gafel.Application.UseCases.Transaction.Shared.Responses;
using Gafel.Application.UseCases.Transaction.Update;
using Gafel.Application.UseCases.Transaction.Restore;
using Gafel.Application.UseCases.Transaction.PermanentlyDelete;
using Gafel.Domain.Dtos.QueryParams;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Gafel.Application.UseCases.Transaction.PermanentlyDeleteAll;

namespace Gafel.API.Controllers;

[Authorize]
public class TransactionsController : GafelController
{
    [HttpPost]
    [ProducesResponseType(StatusCodes.Status201Created)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Create([FromBody] TransactionCommand request, [FromServices] ICreateTransactionUseCase useCase)
    {
        await useCase.Execute(request);

        return Created();
    }

    [HttpPut("{id}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Update([FromRoute] Guid id, [FromBody] TransactionCommand request, [FromServices] IUpdateTransactionUseCase useCase)
    {
        await useCase.Execute(transactionId: id, request: request);

        return NoContent();
    }

    [HttpGet("{id}")]
    [ProducesResponseType(typeof(TransactionResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetById([FromRoute] Guid id, [FromServices] IGetTransactionByIdUseCase useCase)
    {
        var result = await useCase.Execute(id);

        return Ok(result);
    }

    [HttpGet]
    [ProducesResponseType(typeof(PaginationResponse<TransactionResponse>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> Filter([FromQuery] FilterTransactionQueryParams queryParams, [FromServices] IFilterTransactionUseCase useCase)
    {
        var result = await useCase.Execute(queryParams);

        return Ok(result);
    }

    [HttpDelete("{id}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Delete([FromServices] IDeleteTransactionUseCase useCase, [FromRoute] Guid id, [FromQuery] bool softDelete = true)
    {
        await useCase.Execute(id, softDelete);

        return NoContent();
    }


    [HttpPost("batch-delete")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(typeof(BatchDeleteResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<IActionResult> BatchDelete([FromBody] BatchDeleteCommand request, [FromServices] IBatchDeleteTransactionUseCase useCase)
    {
        var result = await useCase.Execute(request);

        if (result is not null)
            return Ok(result);

        return NoContent();
    }

    [HttpGet("trash")]
    [ProducesResponseType(typeof(PaginationResponse<DeletedTransactionResponse>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> FilterDeleted([FromQuery] Application.UseCases.Transaction.FilterDeleted.FilterDeletedTransactionQueryParams queryParams, [FromServices] IFilterDeletedTransactionUseCase useCase)
    {
        var result = await useCase.Execute(queryParams);

        return Ok(result);
    }

    [HttpPatch("trash/{id}/restore")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Restore([FromRoute] Guid id, [FromServices] IRestoreTransactionUseCase useCase)
    {
        await useCase.Execute(id);

        return NoContent();
    }
    
    [HttpDelete("trash/{id}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<IActionResult> PermanentlyDelete([FromRoute] Guid id, [FromServices] IPermanentlyDeleteTransactionUseCase useCase)
    {
        await useCase.Execute(id);

        return NoContent();
    }

    [HttpDelete("trash")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    public async Task<IActionResult> PermanentlyDeleteAll([FromServices] IPermanentlyDeleteAllTransactionUseCase useCase)
    {
        await useCase.Execute();

        return NoContent();
    }

    [HttpPatch("{id}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Settle([FromRoute] Guid id, [FromBody] SettleTransactionCommand request, [FromServices] ISettleTransactionUseCase useCase)
    {
        await useCase.Execute(transactionId: id, request: request);

        return NoContent();
    }
}
