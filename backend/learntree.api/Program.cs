
using Resend;
using learntree.infrastructure;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using learntree.infrastructure.Services.Email;
using learntree.infrastructure.Services.Authentication;
using learntree.application.Interfaces;

namespace learntree.api;

public class Program
{
    public static void Main(string[] args)
    {
        var builder = WebApplication.CreateBuilder(args);

        builder.Services.AddHttpClient<ResendClient>();
        builder.Services.AddTransient<IEmailSender<ApplicationUser>, ResendEmailSender>();
        builder.Services.AddScoped<IAuthenticationService, AuthenticationService>();
        builder.Services.AddHttpContextAccessor();

        builder.Services.AddControllers();

        // Configure CORS for cookie-based authentication
        builder.Services.AddCors(options =>
        {
            options.AddDefaultPolicy(policy =>
            {
                policy.WithOrigins(
                    "https://localhost:3000"
                )
                .AllowCredentials()
                .AllowAnyHeader()
                .AllowAnyMethod();
            });
        });

        // Learn more about configuring Swagger/OpenAPI at https://aka.ms/aspnetcore/swashbuckle
        builder.Services.AddEndpointsApiExplorer();
        builder.Services.AddSwaggerGen();

        // Configure Database
        builder.Services.AddDbContext<ApplicationDbContext>(options =>
        {
            options.UseNpgsql(builder.Configuration.GetConnectionString("LearnTreeDb"), b =>
            {
                b.MigrationsAssembly("learntree.infrastructure");
            });
        });

        // Configure Identity for cookie-based authentication
        builder.Services.AddIdentityCore<ApplicationUser>(options =>
        {
            options.Password.RequireDigit = true;
            options.Password.RequireLowercase = true;
            options.Password.RequireUppercase = true;
            options.Password.RequireNonAlphanumeric = true;
            options.Password.RequiredLength = 8;
            options.User.RequireUniqueEmail = true;
            options.SignIn.RequireConfirmedEmail = true;
        })
        .AddRoles<IdentityRole>()
        .AddEntityFrameworkStores<ApplicationDbContext>()
        .AddSignInManager<SignInManager<ApplicationUser>>()
        .AddDefaultTokenProviders();

        // Configure cookie-based authentication with Google OAuth
        var isDevelopment = builder.Environment.IsDevelopment();
        builder.Services.AddAuthentication(IdentityConstants.ApplicationScheme)
            .AddCookie(IdentityConstants.ApplicationScheme, options =>
            {
                options.Cookie.Name = "LearnTree.Auth";
                options.Cookie.HttpOnly = true;
                options.Cookie.IsEssential = true;
                options.Cookie.SecurePolicy = CookieSecurePolicy.SameAsRequest;
                options.Cookie.SameSite = SameSiteMode.None;
                options.Cookie.Path = "/";
                options.ExpireTimeSpan = TimeSpan.FromHours(1);
                options.SlidingExpiration = true;

                options.Events.OnRedirectToLogin = context =>
                {
                    context.Response.StatusCode = StatusCodes.Status401Unauthorized;
                    return Task.CompletedTask;
                };

                options.Events.OnRedirectToAccessDenied = context =>
                {
                    context.Response.StatusCode = StatusCodes.Status403Forbidden;
                    return Task.CompletedTask;
                };
            })
            .AddCookie(IdentityConstants.ExternalScheme, options =>
            {
                options.Cookie.Name = "LearnTree.External";
                options.Cookie.HttpOnly = true;
                options.Cookie.IsEssential = true;
                options.Cookie.SecurePolicy = CookieSecurePolicy.SameAsRequest;
                options.Cookie.SameSite = SameSiteMode.Lax;
                options.Cookie.Path = "/";
                // External cookie expires after 15 minutes - just long enough for the OAuth callback
                options.ExpireTimeSpan = TimeSpan.FromMinutes(15);
            })
            .AddGoogle(options =>
            {
                options.ClientId = builder.Configuration["Authentication:Google:ClientId"] ?? throw new InvalidOperationException("Google ClientId not configured");
                options.ClientSecret = builder.Configuration["Authentication:Google:ClientSecret"] ?? throw new InvalidOperationException("Google ClientSecret not configured");
                options.SaveTokens = true;

                // Specify the sign-in scheme to use for storing external login info
                options.SignInScheme = IdentityConstants.ExternalScheme;

                // Request email and profile scopes
                options.Scope.Add("email");
                options.Scope.Add("profile");

                // Configure correlation cookie for OAuth state validation
                // The correlation cookie stores the OAuth state parameter to prevent CSRF attacks
                options.CorrelationCookie.Name = "LearnTree.Correlation";
                options.CorrelationCookie.HttpOnly = true;
                options.CorrelationCookie.IsEssential = true;
                options.CorrelationCookie.SameSite = SameSiteMode.Lax;
                options.CorrelationCookie.SecurePolicy = CookieSecurePolicy.SameAsRequest;

                // Ensure the cookie path matches where the callback will be handled
                options.CorrelationCookie.Path = "/";
            });

        builder.Services.AddAuthorization();

        var app = builder.Build();

        using (var scope = app.Services.CreateScope())
        {
            try
            {
                var dbContext = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
                dbContext.Database.Migrate();

                app.Logger.LogInformation("Database migration completed successfully.");
            }
            catch (Exception ex)
            {
                app.Logger.LogError(ex, "An error occurred while migrating the database.");
            }
        }

        // Configure the HTTP request pipeline.
        if (app.Environment.IsDevelopment())
        {
            app.UseSwagger();
            app.UseSwaggerUI();
        }

        // Only use HTTPS redirection in production
        if (!app.Environment.IsDevelopment())
        {
            app.UseHttpsRedirection();
        }

        app.UseCors();

        // Add request logging middleware for debugging
        app.Use(async (context, next) =>
        {
            app.Logger.LogInformation("Request: {Method} {Path} from {Origin}",
                context.Request.Method,
                context.Request.Path,
                context.Request.Headers["Origin"].ToString());

            // Log cookies
            if (context.Request.Cookies.Any())
            {
                app.Logger.LogInformation("Cookies: {Cookies}",
                    string.Join(", ", context.Request.Cookies.Select(c => c.Key)));
            }

            await next();

            app.Logger.LogInformation("Response: {StatusCode} for {Path}",
                context.Response.StatusCode,
                context.Request.Path);
        });

        app.UseAuthentication();
        app.UseAuthorization();

        // Map our custom authentication controller
        app.MapControllers();

        app.Run();
    }
}
