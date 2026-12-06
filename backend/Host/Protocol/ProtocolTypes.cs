using System.Text.Json;
using System.Text.Json.Serialization;

namespace LearnTree.Host.Protocol;

/// <summary>
/// Versioned NDJSON request line, e.g.
/// {"id":"req-1","version":1,"method":"system.welcome","params":{}}
/// </summary>
public sealed record ProtocolRequest(
    [property: JsonPropertyName("id")] string Id,
    [property: JsonPropertyName("version")] int Version,
    [property: JsonPropertyName("method")] string Method,
    [property: JsonPropertyName("params")] JsonElement? Params);

/// <summary>
/// Versioned NDJSON response line. Exactly one of result/error is set.
/// </summary>
public sealed record ProtocolResponse(
    [property: JsonPropertyName("id")] string Id,
    [property: JsonPropertyName("version")] int Version,
    [property: JsonPropertyName("result")] JsonElement? Result,
    [property: JsonPropertyName("error")] ProtocolError? Error);

public sealed record ProtocolError(
    [property: JsonPropertyName("code")] string Code,
    [property: JsonPropertyName("message")] string Message);

public sealed record WelcomeResult(
    [property: JsonPropertyName("message")] string Message);

[JsonSourceGenerationOptions(
    PropertyNamingPolicy = JsonKnownNamingPolicy.CamelCase,
    DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingNull)]
[JsonSerializable(typeof(ProtocolRequest))]
[JsonSerializable(typeof(ProtocolResponse))]
[JsonSerializable(typeof(WelcomeResult))]
public sealed partial class ProtocolJsonContext : JsonSerializerContext;
