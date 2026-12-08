using System.Text.Json;
using System.Text.Json.Serialization;

namespace LearnTree.Host.Settings;

public sealed record AppSettings(
    [property: JsonPropertyName("vaults")] IReadOnlyList<VaultEntry> Vaults);

public sealed record VaultEntry(
    [property: JsonPropertyName("name")] string Name,
    [property: JsonPropertyName("path")] string Path);

public sealed record VaultInfo(
    [property: JsonPropertyName("name")] string Name,
    [property: JsonPropertyName("path")] string Path,
    [property: JsonPropertyName("exists")] bool Exists);

public sealed record VaultListResult(
    [property: JsonPropertyName("vaults")] IReadOnlyList<VaultInfo> Vaults);

/// <summary>Strict settings JSON — unknown fields are rejected (matches settings.schema.json).</summary>
[JsonSourceGenerationOptions(
    PropertyNamingPolicy = JsonKnownNamingPolicy.CamelCase,
    UnmappedMemberHandling = JsonUnmappedMemberHandling.Disallow)]
[JsonSerializable(typeof(AppSettings))]
[JsonSerializable(typeof(VaultEntry))]
[JsonSerializable(typeof(VaultListResult))]
public sealed partial class SettingsJsonContext : JsonSerializerContext;

public sealed class SettingsValidationException(string message) : Exception(message);

public static class SettingsFile
{
    public static string GetDefaultPath()
    {
        var home = Environment.GetFolderPath(Environment.SpecialFolder.UserProfile);
        return Path.Combine(home, "Library", "Application Support", "LearnTree", "settings.json");
    }

    /// <summary>Load settings, creating the default file if missing. Never overwrites a corrupt file.</summary>
    public static AppSettings Load(string? path = null)
    {
        path ??= GetDefaultPath();
        if (!File.Exists(path))
        {
            var created = new AppSettings([]);
            Save(created, path);
            return created;
        }

        string json;
        try
        {
            json = File.ReadAllText(path);
        }
        catch (Exception ex)
        {
            throw new SettingsValidationException($"Cannot read settings: {ex.Message}");
        }

        return Parse(json);
    }

    public static AppSettings Parse(string json)
    {
        AppSettings? settings;
        try
        {
            settings = JsonSerializer.Deserialize(json, SettingsJsonContext.Default.AppSettings);
        }
        catch (Exception ex)
        {
            throw new SettingsValidationException($"Invalid settings JSON: {ex.Message}");
        }

        if (settings?.Vaults is null)
        {
            throw new SettingsValidationException("settings.vaults is required");
        }

        Validate(settings);
        return settings;
    }

    public static void Validate(AppSettings settings)
    {
        var seen = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        foreach (var vault in settings.Vaults)
        {
            var name = vault.Name?.Trim() ?? "";
            if (name.Length == 0)
            {
                throw new SettingsValidationException("vault.name must be non-empty");
            }

            var path = ExpandHome(vault.Path?.Trim() ?? "");
            if (path.Length == 0)
            {
                throw new SettingsValidationException("vault.path must be non-empty");
            }
            if (!Path.IsPathRooted(path) || path.Contains("/../") || path.EndsWith("/.."))
            {
                throw new SettingsValidationException($"vault.path must be absolute without '..': {vault.Path}");
            }
            if (!seen.Add(path))
            {
                throw new SettingsValidationException($"Duplicate vault path: {vault.Path}");
            }
        }
    }

    public static IReadOnlyList<VaultInfo> GetVaults(AppSettings settings) =>
        settings.Vaults
            .Select(v =>
            {
                var path = ExpandHome(v.Path.Trim());
                return new VaultInfo(v.Name.Trim(), path, Directory.Exists(path));
            })
            .ToList();

    public static void Save(AppSettings settings, string? path = null)
    {
        path ??= GetDefaultPath();
        var dir = Path.GetDirectoryName(path);
        if (!string.IsNullOrEmpty(dir))
        {
            Directory.CreateDirectory(dir);
        }

        var json = JsonSerializer.Serialize(settings, SettingsJsonContext.Default.AppSettings);
        var tmp = path + ".tmp";
        File.WriteAllText(tmp, json);
        File.Move(tmp, path, overwrite: true);
    }

    private static string ExpandHome(string path) =>
        path == "~" || path.StartsWith("~/")
            ? Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.UserProfile), path[2..])
            : path;
}
