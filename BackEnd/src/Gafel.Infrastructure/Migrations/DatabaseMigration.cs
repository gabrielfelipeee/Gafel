using Dapper;
using FluentMigrator.Runner;
using Microsoft.Data.SqlClient;
using Microsoft.Extensions.DependencyInjection;
using Npgsql;

namespace Gafel.Infrastructure.Migrations;

public static class DatabaseMigration
{
    public static void Migrate(IServiceProvider serviceProvider, string connectionString)
    {
        // EnsureDatabaseCreatedSqlServer(connectionString);
        EnsureDatabaseCreatedPostgres(connectionString);
        MigrationDatabase(serviceProvider);
    }

    // Método para garantir que o banco de dados seja criado no SqlServer, caso não exista.
    private static void EnsureDatabaseCreatedSqlServer(string connectionString)
    {
        // Cria um objeto que interpreta a connection string.
        // facilita o acesso a partes da string, como o nome do banco (Database), usuário, servidor etc.
        var connectionStringBuilder = new SqlConnectionStringBuilder(connectionString);

        // Obtém o nome do banco de dados a partir da string de conexão.
        var databaseName = connectionStringBuilder.InitialCatalog;

        // Removendo o nome do db para não dá erro caso ele não exista
        connectionStringBuilder.Remove("Initial Catalog");

        // Abre uma nova conexão com o banco de dados MySQL usando a string de conexão fornecida.
        // O using var garante que a conexão será fechada automaticamente ao final do bloco
        using var dbConnection = new SqlConnection(connectionStringBuilder.ConnectionString);

        // Cria um objeto de parâmetros para passar valores com segurança em uma query (usando o Dapper).
        var parameters = new DynamicParameters();

        // Adiciona o nome do banco ao objeto de parâmetros
        parameters.Add("dbName", databaseName);


        // Executa uma consulta SQL para verificar se o banco de dados já existe, consultando o esquema do banco de dados.
        var records = dbConnection.Query("SELECT * FROM sys.databases WHERE name = @dbName", parameters);
        if (!records.Any())
            dbConnection.Execute($"CREATE DATABASE [{databaseName}]"); // Cria o banco de dados com o nome especificado na string de conexão.
    }


    // PostgreSQL
    private static void EnsureDatabaseCreatedPostgres(string connectionString)
    {
        var builder = new NpgsqlConnectionStringBuilder(connectionString);
        var databaseName = builder.Database;

        if (string.IsNullOrWhiteSpace(databaseName))
            throw new InvalidOperationException("A connection string não informa o nome do banco (Database).");

        // Conecta no banco de manutenção, que já existe no servidor
        builder.Database = "postgres";

        using var connection = new NpgsqlConnection(builder.ConnectionString);

        var exists = connection.ExecuteScalar<bool>("SELECT EXISTS (SELECT 1 FROM pg_database WHERE datname = @databaseName)", new { databaseName });

        if (!exists)
        {
            // CREATE DATABASE não aceita parâmetro: o servidor escapa o identificador com %I
            var createCommand = connection.ExecuteScalar<string>("SELECT format('CREATE DATABASE %I', @databaseName::text)", new { databaseName });

            connection.Execute(createCommand!);
        }
    }

    private static void MigrationDatabase(IServiceProvider serviceProvider)
    {
        // Esse é o objeto que sabe como executar as migrations
        var runner = serviceProvider.GetRequiredService<IMigrationRunner>();

        // Lista todas as migrations encontradas
        runner.ListMigrations();

        // Executa as migrations pendentes (que ainda não foram aplicadas no banco)
        runner.MigrateUp();
    }
}
