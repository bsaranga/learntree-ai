using System.Text.Json;
using LearnTree.Application;
using LearnTree.Host.Protocol;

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
        "system.welcome" => Ok(request, new WelcomeResult(welcome.GetMessage())),
        "system.ping" => Ok(request, new WelcomeResult("pong")),
        _ => Fail(request.Id, request.Version, "unknown_method", $"Unknown method '{request.Method}'"),
    };
}

static ProtocolResponse Ok(ProtocolRequest request, WelcomeResult result) =>
    new(
        request.Id,
        request.Version,
        JsonSerializer.SerializeToElement(result, ProtocolJsonContext.Default.WelcomeResult),
        null);

static ProtocolResponse Fail(string id, int version, string code, string message) =>
    new(id, version, null, new ProtocolError(code, message));
