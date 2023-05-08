using learntree_ai_server.Hubs;
using learntree_ai_server.Services.CorrelationService;
using learntree_ai_server.Services.QueryService;
using StackExchange.Redis;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();
builder.Services.AddSignalR();

builder.Services.AddTransient<QueryService>();
builder.Services.AddSingleton<HubCorrelation>();

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

//app.UseHttpsRedirection();
app.UseCors(cors => {
    cors.WithOrigins("http://127.0.0.1:5173")
    .AllowAnyHeader()
    .AllowAnyMethod()
    .AllowCredentials();
});

app.UseAuthorization();
app.MapControllers();
app.MapHub<QueryHub>("/hub");
app.Run();

ConnectionMultiplexer redis = ConnectionMultiplexer.Connect("127.0.0.1:6379", cfg =>
{
    cfg.Password = "Complexnumbers&123";
});

IDatabase db = redis.GetDatabase(0);
db.StringSet("FOO", "BAR");