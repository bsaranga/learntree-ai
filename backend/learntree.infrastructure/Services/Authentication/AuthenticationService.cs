using learntree.application.DTOs.Authentication;
using learntree.application.Interfaces;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Identity;

namespace learntree.infrastructure.Services.Authentication;

public class AuthenticationService : IAuthenticationService
{
    private readonly UserManager<ApplicationUser> _userManager;
    private readonly SignInManager<ApplicationUser> _signInManager;
    private readonly IEmailSender<ApplicationUser> _emailSender;
    private readonly IHttpContextAccessor _httpContextAccessor;

    public AuthenticationService(
        UserManager<ApplicationUser> userManager,
        SignInManager<ApplicationUser> signInManager,
        IEmailSender<ApplicationUser> emailSender,
        IHttpContextAccessor httpContextAccessor)
    {
        _userManager = userManager;
        _signInManager = signInManager;
        _emailSender = emailSender;
        _httpContextAccessor = httpContextAccessor;
    }

    public async Task<bool> RegisterAsync(RegisterRequest request, CancellationToken cancellationToken = default)
    {
        var user = new ApplicationUser
        {
            UserName = request.Email,
            Email = request.Email
        };

        var result = await _userManager.CreateAsync(user, request.Password);

        if (!result.Succeeded)
        {
            return false;
        }

        // Send confirmation email
        var code = await _userManager.GenerateEmailConfirmationTokenAsync(user);
        await _emailSender.SendConfirmationLinkAsync(user, request.Email, code);

        return true;
    }

    public async Task<LoginResponse> LoginAsync(LoginRequest request, CancellationToken cancellationToken = default)
    {
        var user = await _userManager.FindByEmailAsync(request.Email);

        if (user == null)
        {
            throw new UnauthorizedAccessException("Invalid email or password");
        }

        var result = await _signInManager.PasswordSignInAsync(
            user,
            request.Password,
            isPersistent: false,
            lockoutOnFailure: false);

        if (!result.Succeeded)
        {
            if (result.RequiresTwoFactor)
            {
                throw new InvalidOperationException("Two-factor authentication required");
            }

            throw new UnauthorizedAccessException("Invalid email or password");
        }

        return new LoginResponse
        {
            Message = "Logged in successfully"
        };
    }

    public async Task LogoutAsync(CancellationToken cancellationToken = default)
    {
        await _signInManager.SignOutAsync();
    }

    public async Task<bool> ConfirmEmailAsync(ConfirmEmailRequest request, CancellationToken cancellationToken = default)
    {
        var user = await _userManager.FindByIdAsync(request.UserId);

        if (user == null)
        {
            return false;
        }

        var result = await _userManager.ConfirmEmailAsync(user, request.Code);

        return result.Succeeded;
    }

    public async Task<bool> ResendConfirmationEmailAsync(ResendConfirmationEmailRequest request, CancellationToken cancellationToken = default)
    {
        var user = await _userManager.FindByEmailAsync(request.Email);

        if (user == null)
        {
            // Don't reveal that the user doesn't exist
            return true;
        }

        if (user.EmailConfirmed)
        {
            // Email already confirmed
            return true;
        }

        var code = await _userManager.GenerateEmailConfirmationTokenAsync(user);
        await _emailSender.SendConfirmationLinkAsync(user, request.Email, code);

        return true;
    }

    public async Task<bool> ForgotPasswordAsync(ForgotPasswordRequest request, CancellationToken cancellationToken = default)
    {
        var user = await _userManager.FindByEmailAsync(request.Email);

        if (user == null || !user.EmailConfirmed)
        {
            // Don't reveal that the user doesn't exist or is not confirmed
            return true;
        }

        var code = await _userManager.GeneratePasswordResetTokenAsync(user);
        await _emailSender.SendPasswordResetCodeAsync(user, request.Email, code);

        return true;
    }

    public async Task<bool> ResetPasswordAsync(ResetPasswordRequest request, CancellationToken cancellationToken = default)
    {
        var user = await _userManager.FindByEmailAsync(request.Email);

        if (user == null)
        {
            return false;
        }

        var result = await _userManager.ResetPasswordAsync(user, request.ResetCode, request.NewPassword);

        return result.Succeeded;
    }

    public async Task<UserInfoResponse?> GetUserInfoAsync(CancellationToken cancellationToken = default)
    {
        var httpContext = _httpContextAccessor.HttpContext;

        if (httpContext?.User?.Identity?.IsAuthenticated != true)
        {
            return null;
        }

        var user = await _userManager.GetUserAsync(httpContext.User);

        if (user == null)
        {
            return null;
        }

        return new UserInfoResponse
        {
            Email = user.Email ?? string.Empty,
            IsEmailConfirmed = user.EmailConfirmed
        };
    }
}
