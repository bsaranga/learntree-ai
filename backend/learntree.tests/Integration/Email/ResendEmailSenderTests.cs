using Resend;
using learntree.infrastructure;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Configuration;
using learntree.infrastructure.Services.Email;
using Microsoft.Extensions.DependencyInjection;

namespace learntree.tests.Integration.Email;

public class ResendEmailSenderTests : IAsyncLifetime
{
    private IServiceProvider _serviceProvider = null!;
    private IConfiguration _configuration = null!;

    public Task InitializeAsync()
    {
        // Build configuration from API's appsettings
        var apiProjectPath = Path.Combine(Directory.GetCurrentDirectory(), "..", "..", "..", "..", "learntree.api");
        
        _configuration = new ConfigurationBuilder()
            .SetBasePath(apiProjectPath)
            .AddJsonFile("appsettings.Development.json", optional: false)
            .AddEnvironmentVariables()
            .Build();

        // Setup DI container
        var services = new ServiceCollection();

        services.AddSingleton(_configuration);

        // Register Resend client
        services.AddHttpClient<ResendClient>();

        // Register email sender
        services.AddScoped<IEmailSender<ApplicationUser>, ResendEmailSender>();

        _serviceProvider = services.BuildServiceProvider();

        return Task.CompletedTask;
    }

    public Task DisposeAsync()
    {
        if (_serviceProvider is IDisposable disposable)
        {
            disposable.Dispose();
        }
        return Task.CompletedTask;
    }

    [Fact]
    public async Task SendConfirmationLinkAsync_ShouldSendEmailSuccessfully()
    {
        // Arrange
        var emailSender = _serviceProvider.GetRequiredService<IEmailSender<ApplicationUser>>();
        var testEmail = "bsaranga@gmail.com"; // Resend's test email address
        var testUser = new ApplicationUser
        {
            UserName = "testuser",
            Email = testEmail
        };
        var confirmationLink = "https://learntree.ai/confirm?token=abc123";

        // Act
        var exception = await Record.ExceptionAsync(async () =>
            await emailSender.SendConfirmationLinkAsync(testUser, testEmail, confirmationLink)
        );

        // Assert
        Assert.Null(exception);
    }

    [Fact]
    public async Task SendPasswordResetCodeAsync_ShouldSendEmailSuccessfully()
    {
        // Arrange
        var emailSender = _serviceProvider.GetRequiredService<IEmailSender<ApplicationUser>>();
        var testEmail = "bsaranga@gmail.com"; // Resend's test email address
        var testUser = new ApplicationUser
        {
            UserName = "testuser",
            Email = testEmail
        };
        var resetCode = "123456";

        // Act
        var exception = await Record.ExceptionAsync(async () =>
            await emailSender.SendPasswordResetCodeAsync(testUser, testEmail, resetCode)
        );

        // Assert
        Assert.Null(exception);
    }

    [Fact]
    public async Task SendPasswordResetLinkAsync_ShouldSendEmailSuccessfully()
    {
        // Arrange
        var emailSender = _serviceProvider.GetRequiredService<IEmailSender<ApplicationUser>>();
        var testEmail = "bsaranga@gmail.com"; // Resend's test email address
        var testUser = new ApplicationUser
        {
            UserName = "testuser",
            Email = testEmail
        };
        var resetLink = "https://learntree.ai/reset-password?token=xyz789";

        // Act
        var exception = await Record.ExceptionAsync(async () =>
            await emailSender.SendPasswordResetLinkAsync(testUser, testEmail, resetLink)
        );

        // Assert
        Assert.Null(exception);
    }
}
