using System.Text.Json;
using System.Text.Json.Serialization.Metadata;
using LearnTree.Application;
using LearnTree.Host.Protocol;
using LearnTree.Host.Settings;

var welcome = new WelcomeService();

// NDJSON loop: one request line in, one response line out. Never write
// anything except response lines to stdout — logs go to stderr.
string? line;
while ((line = Console.ReadLine()) is not null)
{
    if (string.IsNullOrWhiteSpace(line))
    {
        continue;
    }

    ProtocolResponse response;
    try
    {
        var request = JsonSerializer.Deserialize(line, ProtocolJsonContext.Default.ProtocolRequest);
        response = request is null
            ? Fail("", 1, "bad_request", "Line was not a protocol request")
            : Dispatch(request);
    }
    catch (Exception ex)
    {
        response = Fail("", 1, "bad_request", ex.Message);
    }

    Console.WriteLine(JsonSerializer.Serialize(response, ProtocolJsonContext.Default.ProtocolResponse));
    Console.Out.Flush();
}

ProtocolResponse Dispatch(ProtocolRequest request)
{
    if (request.Version != 1)
    {
        return Fail(request.Id, request.Version, "unsupported_version", $"Version {request.Version} is not supported");
    }

    return request.Method switch
    {
        "system.welcome" => Ok(request, new WelcomeResult(welcome.GetMessage()), ProtocolJsonContext.Default.WelcomeResult),
        "system.ping" => Ok(request, new WelcomeResult("pong"), ProtocolJsonContext.Default.WelcomeResult),
        "vaults.list" => VaultsList(request),
        _ => Fail(request.Id, request.Version, "unknown_method", $"Unknown method '{request.Method}'"),
    };
}

ProtocolResponse VaultsList(ProtocolRequest request)
{
    try
    {
        var settings = SettingsFile.Load();
        var result = new VaultListResult(SettingsFile.GetVaults(settings));
        return Ok(request, result, SettingsJsonContext.Default.VaultListResult);
    }
    catch (SettingsValidationException ex)
    {
        return Fail(request.Id, request.Version, "bad_request", ex.Message);
    }
    catch (Exception ex)
    {
        return Fail(request.Id, request.Version, "io_error", ex.Message);
    }
}

static ProtocolResponse Ok<T>(ProtocolRequest request, T result, JsonTypeInfo<T> typeInfo) =>
    new(
        request.Id,
        request.Version,
        JsonSerializer.SerializeToElement(result, typeInfo),
        null);

static ProtocolResponse Fail(string id, int version, string code, string message) =>
    new(id, version, null, new ProtocolError(code, message));
