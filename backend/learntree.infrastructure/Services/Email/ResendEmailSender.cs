using Resend;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Options;
using Microsoft.Extensions.Configuration;
using learntree.domain;

namespace learntree.infrastructure.Services.Email;

public class ResolvedResendClientOptions : IOptionsSnapshot<ResendClientOptions>
{
    private readonly IConfiguration configuration;

    public ResolvedResendClientOptions(IConfiguration configuration)
    {
        this.configuration = configuration;
    }
    public ResendClientOptions Value => new ResendClientOptions
    {
        ApiToken = configuration["EmailSettings:ResendApiKey"] ?? throw new InvalidOperationException("Resend API key is not configured.")
    };

    public ResendClientOptions Get(string? name)
    {
        throw new NotImplementedException();
    }
}

public class ResendEmailSender : IEmailSender<ApplicationUser>
{
    private ResendClient resend;

    private IOptionsSnapshot<ResendClientOptions> options = null!;

    public ResendEmailSender(IConfiguration configuration, IHttpClientFactory httpClientFactory)
    {
        options = new ResolvedResendClientOptions(configuration);
        resend = new ResendClient(options, httpClientFactory.CreateClient(typeof(ResendClient).Name));
    }

    public async Task SendConfirmationLinkAsync(ApplicationUser user, string email, string confirmationLink)
    {
        var emailMessage = new EmailMessage
        {
            To = new EmailAddressList { new EmailAddress { Email = email, DisplayName = user.UserName } },
            From = new EmailAddress { Email = "noreply@learntree.ai", DisplayName = "LearnTree AI" },
            Subject = "Confirm your email",
            HtmlBody = $@"
                <h1>Welcome to LearnTree AI!</h1>
                <p>Thank you for registering. Please confirm your email by clicking the link below:</p>
                <a href='{confirmationLink}'>Confirm Email</a>
                <p>If you did not create an account, please ignore this email.</p>
                <p>Best regards,<br/>The LearnTree AI Team</p>
            "
        };

        await resend.EmailSendAsync(emailMessage);
    }

    public Task SendPasswordResetCodeAsync(ApplicationUser user, string email, string resetCode)
    {
        var message = new EmailMessage
        {
            To = new EmailAddressList { new EmailAddress { Email = email, DisplayName = user.UserName } },
            From = new EmailAddress { Email = "noreply@learntree.ai", DisplayName = "LearnTree AI" },
            Subject = "Reset your password",
            HtmlBody = $@"
                <h1>Password reset requested</h1>
                <p>Use the code below to reset your password:</p>
                <p style='font-size:20px;font-weight:bold'>{resetCode}</p>
                <p>If you didn't request this, you can ignore this email.</p>
                <p>Best regards,<br/>The LearnTree AI Team</p>
            "
        };

        return resend.EmailSendAsync(message);
    }

    public Task SendPasswordResetLinkAsync(ApplicationUser user, string email, string resetLink)
    {
        var message = new EmailMessage
        {
            To = new EmailAddressList { new EmailAddress { Email = email, DisplayName = user.UserName } },
            From = new EmailAddress { Email = "noreply@learntree.ai", DisplayName = "LearnTree AI" },
            Subject = "Reset your password",
            HtmlBody = $@"
                <h1>Password reset requested</h1>
                <p>Click the link below to reset your password:</p>
                <a href='{resetLink}'>Reset Password</a>
                <p>If you didn't request this, you can ignore this email.</p>
                <p>Best regards,<br/>The LearnTree AI Team</p>
            "
        };

        return resend.EmailSendAsync(message);
    }
}
