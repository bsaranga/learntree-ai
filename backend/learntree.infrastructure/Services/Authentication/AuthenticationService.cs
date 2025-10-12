using learntree.application.DTOs.Authentication;
using learntree.application.Interfaces;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Identity;

namespace learntree.infrastructure.Services.Authentication;

public class AuthenticationService : learntree.application.Interfaces.IAuthenticationService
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

    public async Task<string> InitiateExternalLoginAsync(ExternalLoginRequest request, CancellationToken cancellationToken = default)
    {
        var redirectUrl = request.ReturnUrl ?? "/";
        var properties = _signInManager.ConfigureExternalAuthenticationProperties(request.Provider, redirectUrl);

        // Store the return URL in properties so we can access it in the callback
        properties.Items["ReturnUrl"] = redirectUrl;

        // Return the challenge URL that will redirect to the external provider
        return $"/api/Authentication/external-login-challenge?provider={request.Provider}&returnUrl={redirectUrl}";
    }

    public async Task<ExternalLoginResponse> HandleExternalLoginCallbackAsync(ExternalLoginCallbackRequest request, CancellationToken cancellationToken = default)
    {
        if (request.RemoteError != null)
        {
            throw new InvalidOperationException($"Error from external provider: {request.RemoteError}");
        }

        var info = await _signInManager.GetExternalLoginInfoAsync();
        if (info == null)
        {
            throw new InvalidOperationException("Error loading external login information");
        }

        // Try to sign in with external login
        var result = await _signInManager.ExternalLoginSignInAsync(
            info.LoginProvider,
            info.ProviderKey,
            isPersistent: false,
            bypassTwoFactor: true);

        if (result.Succeeded)
        {
            // User already has this external login linked, sign them in
            return new ExternalLoginResponse
            {
                Message = "Logged in successfully with " + info.LoginProvider,
                RequiresAccountLinking = false
            };
        }

        // External login not found, check if user exists with this email
        var email = info.Principal.FindFirst(System.Security.Claims.ClaimTypes.Email)?.Value;

        if (string.IsNullOrEmpty(email))
        {
            throw new InvalidOperationException("Email claim not received from external provider");
        }

        var user = await _userManager.FindByEmailAsync(email);

        if (user != null)
        {
            // User exists with this email but doesn't have this external login linked
            // Return response indicating account linking is required
            return new ExternalLoginResponse
            {
                Message = "Account linking required",
                RequiresAccountLinking = true,
                Email = email,
                Provider = info.LoginProvider
            };
        }

        // User doesn't exist, create new user with external login
        user = new ApplicationUser
        {
            UserName = email,
            Email = email,
            EmailConfirmed = true // External logins are considered verified
        };

        var createResult = await _userManager.CreateAsync(user);
        if (!createResult.Succeeded)
        {
            var errors = string.Join(", ", createResult.Errors.Select(e => e.Description));
            throw new InvalidOperationException($"Failed to create user: {errors}");
        }

        var addLoginResult = await _userManager.AddLoginAsync(user, info);
        if (!addLoginResult.Succeeded)
        {
            var errors = string.Join(", ", addLoginResult.Errors.Select(e => e.Description));
            throw new InvalidOperationException($"Failed to add external login: {errors}");
        }

        // Sign in the new user
        await _signInManager.SignInAsync(user, isPersistent: false);

        return new ExternalLoginResponse
        {
            Message = "Account created and logged in successfully with " + info.LoginProvider,
            RequiresAccountLinking = false
        };
    }

    public async Task<bool> LinkExternalLoginAsync(LinkExternalLoginRequest request, CancellationToken cancellationToken = default)
    {
        // Find user by email
        var user = await _userManager.FindByEmailAsync(request.Email);
        if (user == null)
        {
            throw new UnauthorizedAccessException("Invalid email or password");
        }

        // Verify password
        var passwordValid = await _userManager.CheckPasswordAsync(user, request.Password);
        if (!passwordValid)
        {
            throw new UnauthorizedAccessException("Invalid email or password");
        }

        // Get external login info from the current sign-in attempt
        var info = await _signInManager.GetExternalLoginInfoAsync();
        if (info == null || info.LoginProvider != request.Provider)
        {
            throw new InvalidOperationException("External login information not found. Please try logging in with " + request.Provider + " again.");
        }

        // Link the external login to the user
        var result = await _userManager.AddLoginAsync(user, info);
        if (!result.Succeeded)
        {
            var errors = string.Join(", ", result.Errors.Select(e => e.Description));
            throw new InvalidOperationException($"Failed to link external login: {errors}");
        }

        // Sign in the user
        await _signInManager.SignInAsync(user, isPersistent: false);

        return true;
    }
}
